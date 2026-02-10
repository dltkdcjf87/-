from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, JSON, DateTime
from sqlalchemy.orm import relationship
from .database import Base
import datetime

class Agent(Base):
    __tablename__ = "agents"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    department = Column(String)
    status = Column(String, default="offline") # online, offline, busy
    last_active = Column(String)
    avatar_color = Column(String, default="bg-accent")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String) # warning, critical
    title = Column(String)
    content = Column(String)
    time = Column(String)
    severity = Column(String) # 높음, 치명적, 보통
    agent_id = Column(Integer, ForeignKey("agents.id"))
    transcript = Column(JSON) # List of {role, text}

    agent = relationship("Agent")

class Session(Base):
    __tablename__ = "sessions"
    id = Column(String, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"))
    customer_name = Column(String)
    date = Column(String)
    duration = Column(String)
    score = Column(Integer)
    status = Column(String)
    sentiment = Column(String)
    summary = Column(String)
    transcript = Column(JSON) # List of {role, text, time}
    xai_data = Column(JSON) # Evaluation details
    audio_url = Column(String, nullable=True) # Path to the audio file

    agent = relationship("Agent")

class CoachingSuggestion(Base):
    __tablename__ = "coaching_suggestions"
    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"))
    category = Column(String)
    priority = Column(String)
    tip = Column(String)
    original_text = Column(String)
    improved_text = Column(String)
    reason = Column(String)
    status = Column(String, default="pending") # pending, sent, ignored

    agent = relationship("Agent")

class LibraryCase(Base):
    __tablename__ = "library_cases"
    id = Column(String, primary_key=True, index=True)
    title = Column(String)
    agent_name = Column(String)
    score = Column(Integer)
    tags = Column(JSON) # List of tags
    summary = Column(String)
    script = Column(JSON) # List of {role, text, time}

class AppSetting(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    value = Column(JSON) # Can store list of strings (prohibited words), dict of toggles, or float weights
