# pyright: ignore [reportMissingImports]
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class InstantMeetingCreate(BaseModel):
    title: Optional[str] = "Instant Meeting"
    description: Optional[str] = None
    host_name: Optional[str] = "Host"

class ScheduleMeetingCreate(BaseModel):
    title: str = Field(..., min_length=1, description="Meeting title is required")
    description: Optional[str] = None
    scheduled_at: datetime = Field(..., description="Scheduled start date and time")
    duration_minutes: int = Field(..., gt=0, description="Duration in minutes must be greater than 0")
    host_name: Optional[str] = "Host"

class JoinMeetingRequest(BaseModel):
    display_name: str = Field(..., min_length=1, description="Display name is required")

class ParticipantResponse(BaseModel):
    id: str
    meeting_id: str
    user_id: Optional[str] = None
    display_name: str
    joined_at: datetime
    left_at: Optional[datetime] = None
    role: str
    status: str
    is_muted: bool

    class Config:
        from_attributes = True

class MeetingResponse(BaseModel):
    id: str
    meeting_id: str
    title: str
    description: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    duration_minutes: int
    invite_token: str
    invite_url: str
    status: str
    host_id: str
    created_at: datetime
    active_participants_count: Optional[int] = 0

    class Config:
        from_attributes = True

class JoinMeetingResponse(BaseModel):
    meeting: MeetingResponse
    participant: ParticipantResponse

class StandardErrorResponse(BaseModel):
    detail: str
    code: str
