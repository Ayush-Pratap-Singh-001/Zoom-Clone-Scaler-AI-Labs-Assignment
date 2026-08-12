# Video Conferencing Platform (Zoom Clone)

A fullstack video conferencing application inspired by the interaction model and visual design of modern Zoom meetings. Built with a **Next.js SPA frontend**, **Python FastAPI backend**, and **SQLite database persistence**.

---

## 🌟 Features

- **Zoom-Style Dashboard**: Immediate access to *New Meeting*, *Join Meeting*, *Schedule Meeting*, and *Share Screen* action tiles without scrolling on desktop.
- **Instant Meeting Creation**: One-click instant call setup generating cryptographically unique 9-digit Meeting IDs (`XXX-XXX-XXX`) and shareable invitation URLs.
- **Meeting Joining**: Join via Meeting ID or direct invite URL with display name validation before entering room.
- **Scheduled Meetings**: Persistence of future scheduled meetings ordered chronologically under *Upcoming Meetings*.
- **Recent Activity History**: View and reopen recent meeting sessions.
- **Interactive Meeting Room**:
  - Web camera & microphone support (`getUserMedia`) with avatar fallback when offline.
  - Interactive participant gallery grid with speaking & host status indicators.
  - Bottom controls bar for Mute/Unmute, Start/Stop Video, Share Screen simulation, Participants drawer, and Chat drawer.
  - Distinguishable *Leave* & *End Meeting for All* actions.
- **Host Controls (Bonus Feature)**: Host moderation panel allowing the host to *Mute All* participants and *Remove Participants* from active calls.
- **SQLite Data Persistence & Seed Data**: Pre-seeded default host user, 3 upcoming meetings, and 2 recent meetings for evaluation.

---

## 🏗️ Architecture & Tech Stack

```
[ Next.js SPA Frontend ]  <--->  [ REST API (FastAPI) ]  <--->  [ SQLite Database ]
  (Port 3000)                        (Port 8000)                (zoom_clone.db)
```

### Frontend Stack
- **Framework**: Next.js 14 (App Router, SPA mode)
- **Styling**: Tailwind CSS & Lucide React Icons (Zoom dark mode theme with `#0E71EB` accent)
- **State & Routing**: React Hooks & Next.js Dynamic Client Navigation

### Backend Stack
- **Framework**: Python FastAPI (Uvicorn ASGI)
- **ORM / Database**: SQLAlchemy + SQLite (`zoom_clone.db`)
- **Validation**: Pydantic v2 schemas
- **Architecture**: Layered design (`Router` -> `Service` -> `Repository` -> `ORM Models`)

---

## 🚀 Local Setup Instructions

### Prerequisites
- **Node.js**: v18+ & `npm`
- **Python**: 3.9+

### 1. Backend Setup (FastAPI)

```bash
# Navigate to backend directory
cd backend

# Install dependencies
python -m pip install -r requirements.txt

# Run seed script to populate demo meetings
python seed.py

# Start FastAPI server
python -m uvicorn app.main:app --reload --port 8000
```
- API Documentation available at: `http://localhost:8000/docs`

### 2. Frontend Setup (Next.js)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Next.js development server
npm run dev
```
- Open application dashboard at: `http://localhost:3000`

---

## 🔑 Environment Variables

| Variable | Scope | Default Value | Description |
|---|---|---|---|
| `DATABASE_URL` | Backend | `sqlite:///./zoom_clone.db` | SQLite connection string |
| `FRONTEND_URL` | Backend | `http://localhost:3000` | Frontend base URL for invite links |
| `NEXT_PUBLIC_API_URL` | Frontend | `http://localhost:8000/api` | Backend API base URL |

---

## 🗄️ Database Schema & Relationships

The SQLite database (`zoom_clone.db`) is fully normalized:

- **`users`**: `id`, `display_name`, `email`, `created_at`
- **`meetings`**: `id`, `meeting_id` (UNIQUE), `title`, `description`, `scheduled_at`, `duration_minutes`, `invite_token`, `status` (`SCHEDULED`, `ACTIVE`, `ENDED`, `CANCELLED`), `host_id`, `created_at`
- **`meeting_participants`**: `id`, `meeting_id`, `user_id` (nullable), `display_name`, `joined_at`, `left_at`, `role` (`host`/`participant`), `status` (`active`/`left`/`removed`), `is_muted`
- **`meeting_events`**: `id`, `meeting_id`, `event_type`, `actor_name`, `target_name`, `created_at`

---

## 📡 API Reference Endpoint Summary

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/meetings` | Create instant meeting |
| `GET` | `/api/meetings/{meeting_id}` | Get meeting details / validate |
| `POST` | `/api/meetings/{meeting_id}/join` | Join meeting with display name |
| `GET` | `/api/meetings/upcoming` | List upcoming scheduled meetings |
| `GET` | `/api/meetings/recent` | List recent meeting history |
| `POST` | `/api/meetings/schedule` | Schedule future meeting |
| `GET` | `/api/meetings/{meeting_id}/participants` | List active room participants |
| `POST` | `/api/meetings/{meeting_id}/leave` | Leave meeting room |
| `POST` | `/api/meetings/{meeting_id}/end` | End meeting for all (Host) |
| `POST` | `/api/meetings/{meeting_id}/mute-all` | Mute all participants (Host) |
| `DELETE` | `/api/meetings/{meeting_id}/participants/{id}` | Remove participant from meeting (Host) |

---

## 📝 Assumptions & Limitations

- **Authentication**: MVP assumes a default host user (`Alex Johnson`) is active.
- **Media Transport**: Local webcam audio/video streams are captured via browser `getUserMedia`. Peer participants are rendered in gallery tiles with interactive media state controls.
- **Persistence**: SQLite database is stored locally at `backend/zoom_clone.db`.

---

## 📽️ Demo & Verification Checklist

- ✅ Dashboard loads with primary Zoom action tiles visible.
- ✅ *New Meeting* creates a unique Meeting ID and opens the room.
- ✅ *Schedule Meeting* persists data to SQLite and surfaces under *Upcoming Meetings*.
- ✅ *Join Meeting* validates Meeting ID existence and requires display name.
- ✅ Meeting room gallery grid, controls, and Host moderation actions execute smoothly.
