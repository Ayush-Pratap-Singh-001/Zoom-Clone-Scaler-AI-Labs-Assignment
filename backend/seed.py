import sys
import os
from datetime import datetime, timedelta

# Add parent directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, engine, Base
from app.models.meeting import User, Meeting, MeetingParticipant, MeetingEvent
from app.repositories.meeting_repository import MeetingRepository

def run_seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        repo = MeetingRepository(db)

        # 1. Create or get default user
        default_user = repo.get_or_create_default_user("Alex Johnson (Host)")

        # Check if meetings already exist to ensure idempotency
        existing_count = db.query(Meeting).count()
        if existing_count > 0:
            print(f"Seed skipped: Database already contains {existing_count} meetings.")
            return

        now = datetime.utcnow()

        # 2. Upcoming Scheduled Meetings
        meeting_1 = repo.create_meeting(
            meeting_id="382-910-441",
            title="Weekly Sprint Planning & Architecture Review",
            description="Discuss engineering roadmap, sprint deliverables, and system architecture improvements.",
            scheduled_at=now + timedelta(hours=2),
            duration_minutes=45,
            invite_token="sprint-plan-token",
            status="SCHEDULED",
            host_id=default_user.id
        )

        meeting_2 = repo.create_meeting(
            meeting_id="714-209-883",
            title="Product Design Sync & UI Review",
            description="Review latest design components, Figma prototypes, and Zoom-clone user interface feedback.",
            scheduled_at=now + timedelta(days=1, hours=4),
            duration_minutes=30,
            invite_token="design-sync-token",
            status="SCHEDULED",
            host_id=default_user.id
        )

        meeting_3 = repo.create_meeting(
            meeting_id="901-552-134",
            title="Quarterly Engineering All-Hands",
            description="Townhall update with engineering leadership, product vision, and team Q&A session.",
            scheduled_at=now + timedelta(days=3, hours=1),
            duration_minutes=60,
            invite_token="all-hands-token",
            status="SCHEDULED",
            host_id=default_user.id
        )

        # 3. Recent Meetings
        recent_1 = repo.create_meeting(
            meeting_id="123-456-789",
            title="Frontend Standup & Bug Triage",
            description="Daily morning standup for frontend developers working on Next.js components.",
            scheduled_at=now - timedelta(hours=5),
            duration_minutes=30,
            invite_token="recent-standup-token",
            status="ENDED",
            host_id=default_user.id
        )
        repo.add_participant(recent_1.id, "Alex Johnson (Host)", default_user.id, "host")
        repo.add_participant(recent_1.id, "Sarah Connor", None, "participant")
        repo.add_participant(recent_1.id, "Michael Scott", None, "participant")

        recent_2 = repo.create_meeting(
            meeting_id="987-654-321",
            title="Backend API Code Walkthrough",
            description="Deep dive into FastAPI routes, SQLite database schemas, and service layer logic.",
            scheduled_at=now - timedelta(days=1),
            duration_minutes=45,
            invite_token="backend-walkthrough-token",
            status="ENDED",
            host_id=default_user.id
        )
        repo.add_participant(recent_2.id, "Alex Johnson (Host)", default_user.id, "host")
        repo.add_participant(recent_2.id, "Dwight Schrute", None, "participant")

        print("Database seeded successfully with sample meetings and participants!")

    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
