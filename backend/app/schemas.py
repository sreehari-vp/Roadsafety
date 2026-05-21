from datetime import datetime
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone_number: Optional[str] = None
    role: str = "user"

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

# Auth Schemas
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user: UserResponse

# Timeline Log Schemas
class TimelineLogBase(BaseModel):
    status: str
    comment: Optional[str] = None
    author_name: str

class TimelineLogResponse(TimelineLogBase):
    id: int
    complaint_id: int
    created_at: datetime

    class Config:
        orm_mode = True

class TimelineLogCreate(BaseModel):
    status: str
    comment: Optional[str] = None

# Complaint Schemas
class ComplaintBase(BaseModel):
    title: str
    road_name: str
    complaint_type: str
    severity: str = "MEDIUM"
    status: str = "RED"
    description: Optional[str] = None
    latitude: float
    longitude: float

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintResponse(ComplaintBase):
    id: int
    user_id: Optional[int] = None
    ai_summary: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    timeline_logs: List[TimelineLogResponse] = []

    class Config:
        orm_mode = True

class ComplaintUpdateStatus(BaseModel):
    status: str
    comment: Optional[str] = None

# Chat Bot Schemas
class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str
    session_id: str
    complaint_registered: bool = False
    complaint: Optional[ComplaintResponse] = None

# Analytics Schemas
class AnalyticsSummary(BaseModel):
    total_complaints: int
    solved_complaints: int
    pending_complaints: int
    dangerous_roads: List[dict]
    by_type: List[dict]
    by_severity: List[dict]
    by_status: List[dict]
    monthly_trend: List[dict]
