from fastapi import APIRouter, Depends, Query, status, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.schemas.meeting import (
    InstantMeetingCreate,
    ScheduleMeetingCreate,
    JoinMeetingRequest,
    MeetingResponse,
    ParticipantResponse,
    JoinMeetingResponse
)
from app.services.meeting_service import MeetingService, MeetingException

router = APIRouter(prefix="/meetings", tags=["meetings"])

@router.post("", response_model=JoinMeetingResponse, status_code=status.HTTP_201_CREATED)
def create_instant_meeting(
    payload: Optional[InstantMeetingCreate] = None,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    payload = payload or InstantMeetingCreate()
    meeting, participant = service.create_instant_meeting(payload)
    return JoinMeetingResponse(meeting=meeting, participant=participant)

@router.get("/upcoming", response_model=List[MeetingResponse])
def get_upcoming_meetings(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    return service.get_upcoming_meetings(limit=limit)

@router.get("/recent", response_model=List[MeetingResponse])
def get_recent_meetings(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    return service.get_recent_meetings(limit=limit)

@router.post("/schedule", response_model=MeetingResponse, status_code=status.HTTP_201_CREATED)
def schedule_meeting(
    payload: ScheduleMeetingCreate,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        return service.schedule_meeting(payload)
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.get("/{meeting_id}", response_model=MeetingResponse)
def get_meeting(
    meeting_id: str,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        return service.get_meeting_details(meeting_id)
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.post("/{meeting_id}/join", response_model=JoinMeetingResponse)
def join_meeting(
    meeting_id: str,
    payload: JoinMeetingRequest,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        meeting, participant = service.join_meeting(meeting_id, payload.display_name)
        return JoinMeetingResponse(meeting=meeting, participant=participant)
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.get("/{meeting_id}/participants", response_model=List[ParticipantResponse])
def get_participants(
    meeting_id: str,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        return service.get_participants(meeting_id)
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.post("/{meeting_id}/leave", status_code=status.HTTP_200_OK)
def leave_meeting(
    meeting_id: str,
    participant_id: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        service.leave_meeting(meeting_id, participant_id)
        return {"status": "success", "message": "Left meeting"}
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.post("/{meeting_id}/end", status_code=status.HTTP_200_OK)
def end_meeting(
    meeting_id: str,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        service.end_meeting(meeting_id)
        return {"status": "success", "message": "Meeting ended"}
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.post("/{meeting_id}/mute-all", status_code=status.HTTP_200_OK)
def mute_all(
    meeting_id: str,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        service.mute_all(meeting_id)
        return {"status": "success", "message": "All participants muted"}
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})

@router.delete("/{meeting_id}/participants/{participant_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_participant(
    meeting_id: str,
    participant_id: str,
    db: Session = Depends(get_db)
):
    service = MeetingService(db)
    try:
        service.remove_participant(meeting_id, participant_id)
        return None
    except MeetingException as e:
        raise HTTPException(status_code=e.status_code, detail={"detail": e.message, "code": e.code})
