import secrets
import random
from datetime import datetime
from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from app.repositories.meeting_repository import MeetingRepository
from app.models.meeting import Meeting, MeetingParticipant
from app.schemas.meeting import MeetingResponse, ParticipantResponse, InstantMeetingCreate, ScheduleMeetingCreate
from app.core.config import settings

class MeetingException(Exception):
    def __init__(self, message: str, code: str, status_code: int = 400):
        self.message = message
        self.code = code
        self.status_code = status_code
        super().__init__(message)

class MeetingService:
    def __init__(self, db: Session):
        self.repo = MeetingRepository(db)

    def _generate_meeting_id(self) -> str:
        """Generates a unique 9-digit meeting ID in XXX-XXX-XXX format."""
        for _ in range(10):
            part1 = f"{random.randint(100, 999)}"
            part2 = f"{random.randint(100, 999)}"
            part3 = f"{random.randint(100, 999)}"
            candidate = f"{part1}-{part2}-{part3}"
            if not self.repo.get_meeting_by_meeting_id(candidate):
                return candidate
        # Fallback using secrets hex if collisions occur
        token = secrets.token_hex(4).upper()
        return f"{token[:3]}-{token[3:6]}-{token[6:]}"

    def _generate_invite_token(self) -> str:
        return secrets.token_urlsafe(12)

    def _build_invite_url(self, meeting_id: str, invite_token: str) -> str:
        return f"{settings.FRONTEND_URL}/join?meetingId={meeting_id}&token={invite_token}"

    def _to_meeting_response(self, meeting: Meeting) -> MeetingResponse:
        active_count = len(self.repo.get_active_participants(meeting.id))
        return MeetingResponse(
            id=meeting.id,
            meeting_id=meeting.meeting_id,
            title=meeting.title,
            description=meeting.description,
            scheduled_at=meeting.scheduled_at,
            duration_minutes=meeting.duration_minutes,
            invite_token=meeting.invite_token,
            invite_url=self._build_invite_url(meeting.meeting_id, meeting.invite_token),
            status=meeting.status,
            host_id=meeting.host_id,
            created_at=meeting.created_at,
            active_participants_count=active_count
        )

    def create_instant_meeting(self, payload: InstantMeetingCreate) -> Tuple[MeetingResponse, ParticipantResponse]:
        host_user = self.repo.get_or_create_default_user(payload.host_name or "Host")
        meeting_id = self._generate_meeting_id()
        invite_token = self._generate_invite_token()

        meeting = self.repo.create_meeting(
            meeting_id=meeting_id,
            title=payload.title or "Instant Meeting",
            description=payload.description or "Instant Zoom Meeting",
            scheduled_at=None,
            duration_minutes=60,
            invite_token=invite_token,
            status="ACTIVE",
            host_id=host_user.id
        )

        host_participant = self.repo.add_participant(
            meeting_id=meeting.id,
            display_name=host_user.display_name,
            user_id=host_user.id,
            role="host"
        )

        self.repo.log_event(
            meeting_id=meeting.id,
            event_type="CREATED",
            actor_name=host_user.display_name
        )

        return self._to_meeting_response(meeting), ParticipantResponse.from_orm(host_participant)

    def schedule_meeting(self, payload: ScheduleMeetingCreate) -> MeetingResponse:
        if payload.duration_minutes <= 0:
            raise MeetingException("Duration must be greater than 0", "INVALID_DURATION", 400)
        
        # Strip timezone awareness if provided to compare with utcnow
        scheduled_dt = payload.scheduled_at.replace(tzinfo=None) if payload.scheduled_at.tzinfo else payload.scheduled_at

        host_user = self.repo.get_or_create_default_user(payload.host_name or "Host")
        meeting_id = self._generate_meeting_id()
        invite_token = self._generate_invite_token()

        meeting = self.repo.create_meeting(
            meeting_id=meeting_id,
            title=payload.title,
            description=payload.description,
            scheduled_at=scheduled_dt,
            duration_minutes=payload.duration_minutes,
            invite_token=invite_token,
            status="SCHEDULED",
            host_id=host_user.id
        )

        self.repo.log_event(
            meeting_id=meeting.id,
            event_type="SCHEDULED",
            actor_name=host_user.display_name
        )

        return self._to_meeting_response(meeting)

    def get_meeting_details(self, meeting_id_or_code: str) -> MeetingResponse:
        # Clean formatted ID if given with dashes or without
        clean_id = meeting_id_or_code.strip()
        meeting = self.repo.get_meeting_by_meeting_id(clean_id)
        if not meeting:
            # Try matching by DB primary key ID
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)
        
        return self._to_meeting_response(meeting)

    def join_meeting(self, meeting_id_or_code: str, display_name: str) -> Tuple[MeetingResponse, ParticipantResponse]:
        if not display_name or not display_name.strip():
            raise MeetingException("Display name is required", "BLANK_DISPLAY_NAME", 400)

        clean_id = meeting_id_or_code.strip()
        meeting = self.repo.get_meeting_by_meeting_id(clean_id)
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        if meeting.status == "ENDED" or meeting.status == "CANCELLED":
            raise MeetingException("This meeting has ended and is no longer available", "MEETING_EXPIRED", 400)

        # If meeting was SCHEDULED, mark it ACTIVE when joined
        if meeting.status == "SCHEDULED":
            meeting = self.repo.update_meeting_status(meeting, "ACTIVE")

        # Determine role (if display name matches host user name, or first participant)
        default_user = self.repo.get_or_create_default_user()
        role = "host" if meeting.host_id == default_user.id and len(self.repo.get_active_participants(meeting.id)) == 0 else "participant"

        participant = self.repo.add_participant(
            meeting_id=meeting.id,
            display_name=display_name.strip(),
            user_id=default_user.id if role == "host" else None,
            role=role
        )

        self.repo.log_event(
            meeting_id=meeting.id,
            event_type="JOINED",
            actor_name=display_name.strip()
        )

        return self._to_meeting_response(meeting), ParticipantResponse.from_orm(participant)

    def get_upcoming_meetings(self, limit: int = 10) -> List[MeetingResponse]:
        meetings = self.repo.get_upcoming_meetings(limit=limit)
        return [self._to_meeting_response(m) for m in meetings]

    def get_recent_meetings(self, limit: int = 10) -> List[MeetingResponse]:
        meetings = self.repo.get_recent_meetings(limit=limit)
        return [self._to_meeting_response(m) for m in meetings]

    def get_participants(self, meeting_id_or_code: str) -> List[ParticipantResponse]:
        meeting = self.repo.get_meeting_by_meeting_id(meeting_id_or_code.strip())
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        participants = self.repo.get_active_participants(meeting.id)
        return [ParticipantResponse.from_orm(p) for p in participants]

    def leave_meeting(self, meeting_id_or_code: str, participant_id: Optional[str] = None):
        meeting = self.repo.get_meeting_by_meeting_id(meeting_id_or_code.strip())
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        if participant_id:
            participant = self.repo.get_participant_by_id(participant_id)
            if participant:
                self.repo.update_participant_status(participant, "left")
                self.repo.log_event(meeting.id, "LEFT", participant.display_name)

    def end_meeting(self, meeting_id_or_code: str):
        meeting = self.repo.get_meeting_by_meeting_id(meeting_id_or_code.strip())
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        self.repo.update_meeting_status(meeting, "ENDED")
        active_participants = self.repo.get_active_participants(meeting.id)
        for p in active_participants:
            self.repo.update_participant_status(p, "left")
        
        self.repo.log_event(meeting.id, "ENDED", "Host")

    def mute_all(self, meeting_id_or_code: str):
        meeting = self.repo.get_meeting_by_meeting_id(meeting_id_or_code.strip())
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        self.repo.mute_all_participants(meeting.id)
        self.repo.log_event(meeting.id, "MUTED_ALL", "Host")

    def remove_participant(self, meeting_id_or_code: str, participant_id: str):
        meeting = self.repo.get_meeting_by_meeting_id(meeting_id_or_code.strip())
        if not meeting:
            raise MeetingException("Meeting not found", "MEETING_NOT_FOUND", 404)

        participant = self.repo.get_participant_by_id(participant_id)
        if not participant or participant.meeting_id != meeting.id:
            raise MeetingException("Participant not found", "PARTICIPANT_NOT_FOUND", 404)

        self.repo.update_participant_status(participant, "removed")
        self.repo.log_event(meeting.id, "REMOVED_PARTICIPANT", "Host", participant.display_name)
