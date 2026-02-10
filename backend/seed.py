from .database import SessionLocal, engine
from . import models
import json

# Create tables
models.Base.metadata.create_all(bind=engine)

def seed_db():
    db = SessionLocal()
    
    # 1. Agents (Create if not exists, or update)
    if not db.query(models.Agent).first():
        agents = [
            models.Agent(name="김철수", department="고객만족팀", status="online", last_active="1분 전", avatar_color="bg-emerald-500"),
            models.Agent(name="이영희", department="품질관리팀", status="busy", last_active="상담 중", avatar_color="bg-rose-500"),
            models.Agent(name="박지민", department="기술지원팀", status="online", last_active="5분 전", avatar_color="bg-purple-500"),
            models.Agent(name="강하늘", department="운영지원팀", status="offline", last_active="1시간 전", avatar_color="bg-amber-500"),
        ]
        db.add_all(agents)
        db.commit()
    else:
        # Update existing agents with new fields if they are missing/default
        a1 = db.query(models.Agent).filter(models.Agent.name == "김철수").first()
        if a1: 
            a1.status = "online"; a1.last_active = "1분 전"; a1.avatar_color = "bg-emerald-500"
        a2 = db.query(models.Agent).filter(models.Agent.name == "이영희").first()
        if a2: 
            a2.status = "busy"; a2.last_active = "상담 중"; a2.avatar_color = "bg-rose-500"
        db.commit()

    # 2. Alerts
    if not db.query(models.Alert).first():
        alerts = [
            models.Alert(
                type='warning', title='갈등 상황 감지', time='2분 전',
                content='상담원 김철수와 고객 간의 톤 상승 및 공격적 언어 패턴이 감지되었습니다.',
                severity='높음', agent_id=1,
                transcript=[
                    {'role': '고객', 'text': '아니, 벌써 세 번째잖아요! 언제까지 기다리라는 거예요?'},
                    {'role': '상담원', 'text': '죄송합니다 고객님, 제가 바로 확인... (톤 상승 감지)'}
                ]
            ),
            models.Alert(
                type='critical', title='금칙어 노출', time='15분 전',
                content='약관 위반 소지가 있는 금칙어(환불 불가 등)가 감지되었습니다.',
                severity='치명적', agent_id=2,
                transcript=[
                    {'role': '상담원', 'text': '고객님, 이 부분은 정책상 환불 불가 항목이라 어쩔 수 없습니다.'},
                    {'role': '고객', 'text': '지난번 상담원분은 된다고 하셨는데요?'}
                ]
            )
        ]
        db.add_all(alerts)
        db.commit()

    # 3. Sessions
    if not db.query(models.Session).first():
        sessions = [
            models.Session(
                id="CS-7821", agent_id=1, customer_name="이민수", date="2026.02.10 10:30",
                duration="05:24", score=92, status="평가 완료", sentiment="긍정적",
                summary="배송 지연에 대한 신속한 대응 및 보상 안내 완료.",
                transcript=[
                    {"role": "Agent", "text": "안녕하십니까, 김철수입니다.", "time": "0:05"},
                    {"role": "Customer", "text": "물건이 안 와서요.", "time": "0:12"}
                ],
                xai_data=[{"item": "공감", "score": 95, "evidence": "고객의 불편에 즉각 사과함"}]
            ),
            models.Session(
                id="CS-7822", agent_id=2, customer_name="박지성", date="2026.02.10 11:15",
                duration="03:45", score=78, status="이슈 감지", sentiment="중립적",
                summary="상품 반품 절차에 대한 안내 불확실성 노출.",
                transcript=[], xai_data=[]
            ),
        ]
        db.add_all(sessions)
        db.commit()

    # 4. Coaching
    if not db.query(models.CoachingSuggestion).first():
        coaching = [
            models.CoachingSuggestion(
                agent_id=1, category="공감 능력 강화", priority="High",
                tip="고객의 감정적 발화에 대해 즉각적인 '공감 확인' 단계를 추가하세요.",
                original_text="네, 배송이 늦어져서 죄송합니다. 바로 확인해 드릴게요.",
                improved_text="물건을 기다리시며 정말 애가 타셨을 것 같습니다. 늦어진 점 깊이 사과드리며, 제가 지금 바로 최우선으로 확인해 봐도 될까요?",
                reason="단순한 사과를 넘어 고객의 불편함을 구체적으로 언급함으로써 정서적 유대감을 강화할 수 있습니다.",
                status="pending"
            )
        ]
        db.add_all(coaching)
        db.commit()

    # 5. Library
    if not db.query(models.LibraryCase).first():
        library = [
            models.LibraryCase(
                id="BC-001", title="강성 고객 불만 해소 및 재구매 유도", agent_name="박지민", score=98,
                tags=["강성불만", "공감최적화", "선제적안내"],
                summary="차분한 경청과 즉각적인 보상 제시를 통해 고객 만족도를 회복시킨 우수 사례.",
                script=[{"role": "Agent", "text": "불편을 드려 죄송합니다.", "time": "0:05"}]
            )
        ]
        db.add_all(library)
        db.commit()

    # 6. Settings
    if not db.query(models.AppSetting).first():
        settings = [
            models.AppSetting(key="prohibited_words", value=["환불 불가", "욕설", "무능", "고소", "불친절"]),
            models.AppSetting(key="toggles", value={"autoCoaching": True, "realtimeAlert": True, "weeklyReport": False}),
            models.AppSetting(key="weights", value=[
                {"id": "empathy", "name": "공감 및 경청", "weight": 40, "color": "bg-emerald-500"},
                {"id": "professionalism", "name": "전문성 및 정확성", "weight": 30, "color": "bg-blue-500"},
                {"id": "clarity", "name": "전달력 및 발음", "weight": 15, "color": "bg-purple-500"},
                {"id": "compliance", "name": "정책 준수 여부", "weight": 15, "color": "bg-amber-500"},
            ])
        ]
        db.add_all(settings)
        db.commit()

    print("Database seeded/updated successfully!")
    db.close()

if __name__ == "__main__":
    seed_db()
