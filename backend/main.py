from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from fastapi.middleware.cors import CORSMiddleware
import random
import uuid
from datetime import datetime

from . import models, schemas, database
from .database import engine, get_db
from .ai_engine import analyze_audio
import shutil
import os
import uuid
import random
from datetime import datetime
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="AI QA Connect Backend")

# Ensure uploads directory exists
UPLOAD_DIR = "backend/uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Serve audio files statically
app.mount("/api/audio", StaticFiles(directory=UPLOAD_DIR), name="audio")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, specify the actual origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Alerts
@app.get("/api/alerts", response_model=List[schemas.Alert])
def get_alerts(db: Session = Depends(get_db)):
    return db.query(models.Alert).all()

# Sessions
@app.get("/api/sessions", response_model=List[schemas.Session])
def get_sessions(db: Session = Depends(get_db)):
    return db.query(models.Session).order_by(models.Session.date.desc()).all()

@app.get("/api/sessions/{session_id}", response_model=schemas.Session)
def get_session(session_id: str, db: Session = Depends(get_db)):
    db_session = db.query(models.Session).filter(models.Session.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    return db_session

@app.delete("/api/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db)):
    db_session = db.query(models.Session).filter(models.Session.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    db.delete(db_session)
    db.commit()
    return {"message": "Session deleted successfully"}

# Upload & Real AI Analysis
@app.post("/api/upload")
async def upload_audio(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # 1. 파일 저장 (영구 저장용 uploads 폴더)
    session_id_prefix = uuid.uuid4().hex[:4].upper()
    file_id = f"CS-{session_id_prefix}"
    
    file_ext = os.path.splitext(file.filename)[1]
    save_filename = f"{file_id}{file_ext}"
    save_path = os.path.join(UPLOAD_DIR, save_filename)
    
    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        # 2. 실제 AI 분석 수행 (Whisper STT + Gemini Eval)
        analysis_result = analyze_audio(save_path)
        
        evaluation = analysis_result["evaluation"]
        transcript = analysis_result["transcript"]
        duration = analysis_result.get("duration", "00:00")
        
        # 3. 데이터베이스 저장
        agents = db.query(models.Agent).all()
        if not agents:
            raise HTTPException(status_code=400, detail="No agents found in database")
        agent = random.choice(agents)
        
        now = datetime.now()
        date_str = now.strftime("%Y.%m.%d %H:%M")
        
        # 클라이언트에서 접근 가능한 URL 구조 생성
        audio_url = f"http://localhost:8000/api/audio/{save_filename}"
        
        new_session = models.Session(
            id=file_id,
            agent_id=agent.id,
            customer_name="익명 고객",
            date=date_str,
            duration=duration,
            score=evaluation.get("total_score", 0),
            status="평가 완료",
            sentiment=evaluation.get("sentiment", "중립적"),
            summary=evaluation.get("summary", "분석 완료"),
            transcript=transcript,
            xai_data=evaluation.get("detailed_evaluations", []),
            audio_url=audio_url
        )
        
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        
        return {"message": "Upload and analysis complete", "id": file_id}
        
    except Exception as e:
        print(f"Analysis Error: {e}")
        # 분석 실패 시 파일 삭제 (선택적)
        if os.path.exists(save_path):
            os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"AI 분석 중 오류가 발생했습니다: {str(e)}")

# Coaching
@app.get("/api/coaching", response_model=List[schemas.CoachingSuggestion])
def get_coaching(db: Session = Depends(get_db)):
    return db.query(models.CoachingSuggestion).all()

@app.patch("/api/coaching/{coaching_id}/status")
def update_coaching_status(coaching_id: int, status_update: dict, db: Session = Depends(get_db)):
    db_coaching = db.query(models.CoachingSuggestion).filter(models.CoachingSuggestion.id == coaching_id).first()
    if not db_coaching:
        raise HTTPException(status_code=404, detail="Coaching suggestion not found")
    db_coaching.status = status_update.get("status")
    db.commit()
    return {"message": "Status updated"}

# Library
@app.get("/api/library", response_model=List[schemas.LibraryCase])
def get_library(db: Session = Depends(get_db)):
    return db.query(models.LibraryCase).all()

# Settings
@app.get("/api/settings", response_model=List[schemas.AppSetting])
def get_settings(db: Session = Depends(get_db)):
    return db.query(models.AppSetting).all()

@app.post("/api/settings")
def update_setting(setting: schemas.AppSettingBase, db: Session = Depends(get_db)):
    db_setting = db.query(models.AppSetting).filter(models.AppSetting.key == setting.key).first()
    if db_setting:
        db_setting.value = setting.value
    else:
        db_setting = models.AppSetting(key=setting.key, value=setting.value)
        db.add(db_setting)
    db.commit()
    return {"message": "Setting saved"}

@app.get("/api/agents", response_model=List[schemas.Agent])
def get_agents(db: Session = Depends(get_db)):
    return db.query(models.Agent).all()
