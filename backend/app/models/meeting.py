import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    display_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    meetings_hosted = relationship("Meeting", back_populates="host")

class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String, unique=True, nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    scheduled_at = Column(DateTime, nullable=True, index=True)
    duration_minutes = Column(Integer, default=30)
    invite_token = Column(String, nullable=False)
    status = Column(String, default="SCHEDULED") # SCHEDULED, ACTIVE, ENDED, CANCELLED
    host_id = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    host = relationship("User", back_populates="meetings_hosted")
    participants = relationship("MeetingParticipant", back_populates="meeting", cascade="all, delete-orphan")
    events = relationship("MeetingEvent", back_populates="meeting", cascade="all, delete-orphan")

class MeetingParticipant(Base):
    __tablename__ = "meeting_participants"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String, ForeignKey("meetings.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    display_name = Column(String, nullable=False)
    joined_at = Column(DateTime, default=datetime.utcnow)
    left_at = Column(DateTime, nullable=True)
    role = Column(String, default="participant") # host, participant
    status = Column(String, default="active") # active, left, removed
    is_muted = Column(Boolean, default=False)

    meeting = relationship("Meeting", back_populates="participants")

class MeetingEvent(Base):
    __tablename__ = "meeting_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id = Column(String, ForeignKey("meetings.id"), nullable=False)
    event_type = Column(String, nullable=False) # JOINED, LEFT, MUTED_ALL, REMOVED_PARTICIPANT, ENDED
    actor_name = Column(String, nullable=False)
    target_name = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    meeting = relationship("Meeting", back_populates="events")
