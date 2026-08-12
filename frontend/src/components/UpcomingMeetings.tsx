'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Copy, Play, Check, ChevronRight } from 'lucide-react';
import { Meeting } from '@/types/meeting';

interface UpcomingMeetingsProps {
  meetings: Meeting[];
  isLoading: boolean;
  onRefresh: () => void;
}

export default function UpcomingMeetings({ meetings, isLoading, onRefresh }: UpcomingMeetingsProps) {
  const router = useRouter();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = (meeting: Meeting, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(meeting.invite_url);
    setCopiedId(meeting.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleStartMeeting = (meeting: Meeting) => {
    router.push(`/meeting/${meeting.meeting_id}`);
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return 'TBD';
    const dt = new Date(dateStr);
    return dt.toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="zoom-card p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zoom-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-100">Upcoming Meetings</h2>
            <p className="text-xs text-zoom-textMuted">Chronological future schedule</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          {meetings.length} scheduled
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3 py-4">
          {[1, 2].map((n) => (
            <div key={n} className="animate-pulse p-4 rounded-xl bg-zoom-darkBg/60 border border-zoom-border space-y-2">
              <div className="h-4 bg-gray-700/50 rounded w-2/3"></div>
              <div className="h-3 bg-gray-700/30 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-zoom-border rounded-xl bg-zoom-darkBg/30 my-2">
          <Calendar className="w-10 h-10 text-zoom-textMuted mb-2 opacity-50" />
          <p className="text-sm font-medium text-gray-300">No upcoming meetings</p>
          <p className="text-xs text-zoom-textMuted mt-1">Schedule a meeting to see it listed here.</p>
        </div>
      ) : (
        <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-4 rounded-xl bg-zoom-darkBg/60 border border-zoom-border hover:border-zoom-blue transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1">
                <h3 className="font-semibold text-gray-100 text-sm group-hover:text-zoom-blue transition-colors">
                  {meeting.title}
                </h3>
                {meeting.description && (
                  <p className="text-xs text-zoom-textMuted line-clamp-1">{meeting.description}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-gray-400 pt-1">
                  <span className="flex items-center gap-1 text-indigo-400 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(meeting.scheduled_at)}
                  </span>
                  <span>•</span>
                  <span>{meeting.duration_minutes} mins</span>
                  <span>•</span>
                  <span className="font-mono bg-zoom-cardBg px-2 py-0.5 rounded text-gray-300 border border-zoom-border">
                    {meeting.meeting_id}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-zoom-border">
                <button
                  onClick={(e) => handleCopyLink(meeting, e)}
                  className="zoom-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5"
                  title="Copy Invite Link"
                >
                  {copiedId === meeting.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-green-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zoom-textMuted" />
                      <span>Invite</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleStartMeeting(meeting)}
                  className="zoom-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
