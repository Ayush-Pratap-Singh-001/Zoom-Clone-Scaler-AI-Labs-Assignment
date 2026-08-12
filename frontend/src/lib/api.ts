import {
  Meeting,
  Participant,
  InstantMeetingPayload,
  ScheduleMeetingPayload,
  JoinMeetingResponse,
  ApiError
} from '@/types/meeting';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorDetail = data?.detail;
        let errorMessage = 'An unexpected error occurred';
        let errorCode = 'UNKNOWN_ERROR';

        if (typeof errorDetail === 'object' && errorDetail !== null) {
          errorMessage = errorDetail.detail || errorMessage;
          errorCode = errorDetail.code || errorCode;
        } else if (typeof errorDetail === 'string') {
          errorMessage = errorDetail;
        }

        const error: ApiError = { detail: errorMessage, code: errorCode };
        throw error;
      }

      return data as T;
    } catch (err: any) {
      if (err.detail && err.code) {
        throw err;
      }
      throw {
        detail: err.message || 'Failed to connect to backend server. Make sure the backend is running.',
        code: 'NETWORK_ERROR'
      } as ApiError;
    }
  }

  async createInstantMeeting(payload: InstantMeetingPayload = {}): Promise<JoinMeetingResponse> {
    return this.request<JoinMeetingResponse>('/meetings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async scheduleMeeting(payload: ScheduleMeetingPayload): Promise<Meeting> {
    return this.request<Meeting>('/meetings/schedule', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getMeeting(meetingId: string): Promise<Meeting> {
    return this.request<Meeting>(`/meetings/${encodeURIComponent(meetingId)}`);
  }

  async joinMeeting(meetingId: string, displayName: string): Promise<JoinMeetingResponse> {
    return this.request<JoinMeetingResponse>(`/meetings/${encodeURIComponent(meetingId)}/join`, {
      method: 'POST',
      body: JSON.stringify({ display_name: displayName }),
    });
  }

  async getUpcomingMeetings(limit: number = 10): Promise<Meeting[]> {
    return this.request<Meeting[]>(`/meetings/upcoming?limit=${limit}`);
  }

  async getRecentMeetings(limit: number = 10): Promise<Meeting[]> {
    return this.request<Meeting[]>(`/meetings/recent?limit=${limit}`);
  }

  async getParticipants(meetingId: string): Promise<Participant[]> {
    return this.request<Participant[]>(`/meetings/${encodeURIComponent(meetingId)}/participants`);
  }

  async leaveMeeting(meetingId: string, participantId?: string): Promise<void> {
    const query = participantId ? `?participant_id=${encodeURIComponent(participantId)}` : '';
    await this.request(`/meetings/${encodeURIComponent(meetingId)}/leave${query}`, {
      method: 'POST',
    });
  }

  async endMeeting(meetingId: string): Promise<void> {
    await this.request(`/meetings/${encodeURIComponent(meetingId)}/end`, {
      method: 'POST',
    });
  }

  async muteAll(meetingId: string): Promise<void> {
    await this.request(`/meetings/${encodeURIComponent(meetingId)}/mute-all`, {
      method: 'POST',
    });
  }

  async removeParticipant(meetingId: string, participantId: string): Promise<void> {
    await this.request(`/meetings/${encodeURIComponent(meetingId)}/participants/${encodeURIComponent(participantId)}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
