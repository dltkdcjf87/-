from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from datetime import datetime

class AgentBase(BaseModel):
    name: str
    department: str
    status: str = "offline"
    last_active: Optional[str] = None
    avatar_color: str = "bg-accent"

class AgentCreate(AgentBase):
    pass

class Agent(AgentBase):
    id: int
    class Config:
        from_attributes = True

class AlertBase(BaseModel):
    type: str
    title: str
    content: str
    time: str
    severity: str
    agent_id: int
    transcript: List[Dict[str, str]]

class Alert(AlertBase):
    id: int
    agent: Agent
    class Config:
        from_attributes = True

class SessionBase(BaseModel):
    id: str
    agent_id: int
    customer_name: str
    date: str
    duration: str
    score: int
    status: str
    sentiment: str
    summary: str
    transcript: List[Dict[str, str]]
    xai_data: List[Dict[str, Any]]
    audio_url: Optional[str] = None

class Session(SessionBase):
    agent: Agent
    class Config:
        from_attributes = True

class CoachingSuggestionBase(BaseModel):
    agent_id: int
    category: str
    priority: str
    tip: str
    original_text: str
    improved_text: str
    reason: str
    status: str = "pending"

class CoachingSuggestion(CoachingSuggestionBase):
    id: int
    agent: Agent
    class Config:
        from_attributes = True

class LibraryCaseBase(BaseModel):
    id: str
    title: str
    agent_name: str
    score: int
    tags: List[str]
    summary: str
    script: List[Dict[str, str]]

class LibraryCase(LibraryCaseBase):
    class Config:
        from_attributes = True

class AppSettingBase(BaseModel):
    key: str
    value: Any

class AppSetting(AppSettingBase):
    id: int
    class Config:
        from_attributes = True
