import os
import json
import whisper
import google.generativeai as genai
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

# [IMPORTANT] Google API Key Setup
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "AIzaSyBlqkuFBgtihzqnz7N_53vrHuhuavxN7IY")
genai.configure(api_key=GOOGLE_API_KEY)

# 1. Structured Data Model for Gemini Evaluation
class CategoryEvaluation(BaseModel):
    category_name: str = Field(description="평가 항목 명칭 (예: 도입부, 지식 정확성, 상담 태도 등)")
    score: int = Field(description="해당 항목 점수 (100점 만점으로 환산)")
    reasoning: str = Field(description="해당 항목에 대한 분석 및 판단 근거")
    evidence: List[str] = Field(description="트랜스크립트에서 발췌한 구체적인 증거 문구 리스트")

class TranscriptSegment(BaseModel):
    role: str = Field(description="발화자 역할 ('상담원' 또는 '고객')")
    text: str = Field(description="발화 내용")
    time: str = Field(description="발화 시점 (MM:SS)")

class QAScorecard(BaseModel):
    opening_score: int = Field(description="도입부 점수 (0-10)")
    knowledge_accuracy_score: int = Field(description="지식 정확성 점수 (0-30)")
    soft_skills_score: int = Field(description="상담 태도 점수 (0-20)")
    is_fatal_error: bool = Field(description="치명적 오류(오안내, 비속어 등) 발생 여부")
    fatal_error_reason: Optional[str] = Field(description="치명적 오류 발생 시 구체적인 사유")
    total_score: int = Field(description="가중치가 적용된 최종 합계 점수")
    summary: str = Field(description="전체 상담에 대한 한 줄 요약")
    sentiment: str = Field(description="전체적인 감정 상태 (긍정적, 중립적, 부정적)")
    coaching_feedback: str = Field(description="상담원을 위한 구체적인 개선 피드백")
    detailed_evaluations: List[CategoryEvaluation] = Field(description="워드 문서의 평가 항목들에 대한 상세 분석 리스트")
    labeled_transcript: List[TranscriptSegment] = Field(description="화자 정보가 포함된 전체 상담 트랜스크립트 리스트")

from docx import Document

# 2. Manual/Knowledge Base
DEFAULT_MANUAL_CONTENT = """
[상담 QA 평가 지침 (기본)]
1. 도입부: 인사말 준수 및 본인 확인 필수.
2. 지식 정확성: 상품 및 정책 오안내 시 '지식 정확성' 감점 및 Fatal Error 검토.
3. 상담 태도: 공감 표현 및 정중한 어조 유지.
4. Fatal Error: 개인정보 유출, 고객 비하, 심각한 오안내 발생 시 전체 0점 처리.
"""

def get_manual_content():
    doc_path = os.path.join("backend", "docs", "상담원 QA 평가 항목 및 지표.docx")
    if os.path.exists(doc_path):
        try:
            doc = Document(doc_path)
            full_text = []
            for para in doc.paragraphs:
                full_text.append(para.text)
            return "\n".join(full_text)
        except Exception as e:
            print(f"Error reading docx: {e}")
            return DEFAULT_MANUAL_CONTENT
    return DEFAULT_MANUAL_CONTENT

# 3. Model Configuration
model = genai.GenerativeModel(
    model_name="models/gemini-2.5-flash", 
    generation_config={
        "response_mime_type": "application/json",
        "response_schema": QAScorecard,
    }
)

# Whisper Model (Load once for efficiency)
print("Loading Whisper model (base)...")
whisper_model = whisper.load_model("base")

def analyze_audio(file_path: str):
    # Step 0: Load Latest Manual content
    current_manual = get_manual_content()
    
    # Step 1: Speech-to-Text (STT)
    print(f"Analyzing audio file: {file_path}")
    stt_result = whisper_model.transcribe(file_path)
    full_text = stt_result["text"]
    segments = stt_result["segments"]
    
    # Format transcript for DB
    db_transcript = []
    for seg in segments:
        db_transcript.append({
            "role": "상담원/고객",
            "text": seg["text"].strip(),
            "time": f"{int(seg['start'] // 60):02}:{int(seg['start'] % 60):02}"
        })
    
    # Step 2: AI Evaluation & Labeling using Gemini
    # Combine original segments for raw context
    raw_transcript_json = json.dumps(db_transcript, ensure_ascii=False)
    
    prompt = f"""
당신은 상담 품질 관리 전문가입니다. 아래 제공된 [상담 매뉴얼]을 바탕으로 [트랜스크립트] 내용을 정밀 평가하고 화자를 식별하여 지정된 JSON 형식으로 출력하세요.

[상담 매뉴얼]
{current_manual}

[분석 지침]
1. 각 평가 항목(도입부, 지식 정확성 등)에 대해 분석(score, reasoning, evidence)을 수행하세요.
2. [트랜스크립트]의 각 발화가 '상담원'의 발화인지 '고객'의 발화인지 대화의 흐름과 문맥(인사말, 질문, 답변 등)을 바탕으로 판단하여 'labeled_transcript'에 할당하세요.
3. 'labeled_transcript'의 각 항목은 반드시 제공된 시간 정보를 유지해야 합니다.
4. 모든 응답은 한국어로 작성하세요.

[분석할 상담 내용 - 트랜스크립트]
{raw_transcript_json}
"""
    
    response = model.generate_content(prompt)
    evaluation = json.loads(response.text)
    
    # Step 3: Calculate Duration
    total_seconds = segments[-1]["end"] if segments else 0
    duration_str = f"{int(total_seconds // 60):02}:{int(total_seconds % 60):02}"
    
    # Use AI labeled transcript if available
    final_transcript = evaluation.get("labeled_transcript", db_transcript)
    
    return {
        "transcript": final_transcript,
        "evaluation": evaluation,
        "duration": duration_str
    }
