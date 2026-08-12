export interface Meeting {
  id: string;
  meeting_id: string;
  title: string;
  description?: string | null;
  scheduled_at?: string | null;
  duration_minutes: number;
  invite_token: string;
  invite_url: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
  host_id: string;
  created_at: string;
  active_participants_count?: number;
}

export interface Participant {
  id: string;
  meeting_id: string;
  user_id?: string | null;
  display_name: string;
  joined_at: string;
  left_at?: string | null;
  role: 'host' | 'participant';
  status: 'active' | 'left' | 'removed';
  is_muted: boolean;
}

export interface InstantMeetingPayload {
  title?: string;
  description?: string;
  host_name?: string;
}

export interface ScheduleMeetingPayload {
  title: string;
  description?: string;
  scheduled_at: string;
  duration_minutes: number;
  host_name?: string;
}

export interface JoinMeetingPayload {
  display_name: string;
}

export interface JoinMeetingResponse {
  meeting: Meeting;
  participant: Participant;
}

export interface ApiError {
  detail: string;
  code: string;
}
