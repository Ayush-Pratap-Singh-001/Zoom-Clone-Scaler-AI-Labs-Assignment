from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from datetime import datetime
from typing import List, Optional
from app.models.meeting import User, Meeting, MeetingParticipant, MeetingEvent

class MeetingRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_or_create_default_user(self, display_name: str = "Default User") -> User:
        user = self.db.query(User).filter(User.email == "default@zoomclone.local").first()
        if not user:
            user = User(
                display_name=display_name,
                email="default@zoomclone.local"
            )
            self.db.add(user)
            self.db.commit()
            self.db.refresh(user)
        return user

    def get_user_by_id(self, user_id: str) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()

    def create_meeting(
        self,
        meeting_id: str,
        title: str,
        description: Optional[str],
        scheduled_at: Optional[datetime],
        duration_minutes: int,
        invite_token: str,
        status: str,
        host_id: str
    ) -> Meeting:
        meeting = Meeting(
            meeting_id=meeting_id,
            title=title,
            description=description,
            scheduled_at=scheduled_at,
            duration_minutes=duration_minutes,
            invite_token=invite_token,
            status=status,
            host_id=host_id
        )
        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def get_meeting_by_meeting_id(self, meeting_id: str) -> Optional[Meeting]:
        return self.db.query(Meeting).filter(Meeting.meeting_id == meeting_id).first()

    def get_upcoming_meetings(self, limit: int = 10) -> List[Meeting]:
        now = datetime.utcnow()
        return (
            self.db.query(Meeting)
            .filter(
                Meeting.status == "SCHEDULED",
                Meeting.scheduled_at >= now
            )
            .order_by(asc(Meeting.scheduled_at))
            .limit(limit)
            .all()
        )

    def get_recent_meetings(self, limit: int = 10) -> List[Meeting]:
        return (
            self.db.query(Meeting)
            .order_by(desc(Meeting.created_at))
            .limit(limit)
            .all()
        )

    def add_participant(
        self,
        meeting_id: str,
        display_name: str,
        user_id: Optional[str] = None,
        role: str = "participant"
    ) -> MeetingParticipant:
        participant = MeetingParticipant(
            meeting_id=meeting_id,
            user_id=user_id,
            display_name=display_name,
            role=role,
            status="active"
        )
        self.db.add(participant)
        self.db.commit()
        self.db.refresh(participant)
        return participant

    def get_active_participants(self, meeting_id: str) -> List[MeetingParticipant]:
        return (
            self.db.query(MeetingParticipant)
            .filter(
                MeetingParticipant.meeting_id == meeting_id,
                MeetingParticipant.status == "active"
            )
            .all()
        )

    def get_participant_by_id(self, participant_id: str) -> Optional[MeetingParticipant]:
        return self.db.query(MeetingParticipant).filter(MeetingParticipant.id == participant_id).first()

    def update_participant_status(self, participant: MeetingParticipant, status: str) -> MeetingParticipant:
        participant.status = status
        if status in ["left", "removed"]:
            participant.left_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(participant)
        return participant

    def mute_all_participants(self, meeting_id: str):
        self.db.query(MeetingParticipant).filter(
            MeetingParticipant.meeting_id == meeting_id,
            MeetingParticipant.status == "active",
            MeetingParticipant.role != "host"
        ).update({"is_muted": True})
        self.db.commit()

    def update_meeting_status(self, meeting: Meeting, status: str) -> Meeting:
        meeting.status = status
        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def log_event(self, meeting_id: str, event_type: str, actor_name: str, target_name: Optional[str] = None):
        event = MeetingEvent(
            meeting_id=meeting_id,
            event_type=event_type,
            actor_name=actor_name,
            target_name=target_name
        )
        self.db.add(event)
        self.db.commit()
