'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { History, Clock, ArrowUpRight, Copy, Check } from 'lucide-react';
import { Meeting } from '@/types/meeting';

interface RecentMeetingsProps {
  meetings: Meeting[];
  isLoading: boolean;
}

export default function RecentMeetings({ meetings, isLoading }: RecentMeetingsProps) {
  const router = useRouter();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = (meeting: Meeting, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(meeting.invite_url);
    setCopiedId(meeting.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRejoin = (meeting: Meeting) => {
    router.push(`/meeting/${meeting.meeting_id}`);
  };

  const formatDate = (dateStr: string) => {
    const dt = new Date(dateStr);
    return dt.toLocaleDateString([], {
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
          <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-100">Recent Activity</h2>
            <p className="text-xs text-zoom-textMuted">Past meetings created or joined</p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
          History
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
          <History className="w-10 h-10 text-zoom-textMuted mb-2 opacity-50" />
          <p className="text-sm font-medium text-gray-300">No recent meeting activity</p>
          <p className="text-xs text-zoom-textMuted mt-1">Instant meetings and ended calls will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-4 rounded-xl bg-zoom-darkBg/60 border border-zoom-border hover:border-teal-500/50 transition-all flex items-center justify-between gap-3 group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-100 text-sm group-hover:text-teal-400 transition-colors">
                    {meeting.title}
                  </h3>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                      meeting.status === 'ACTIVE'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30 animate-pulse'
                        : meeting.status === 'SCHEDULED'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                    }`}
                  >
                    {meeting.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="font-mono bg-zoom-cardBg px-2 py-0.5 rounded text-gray-300 border border-zoom-border">
                    ID: {meeting.meeting_id}
                  </span>
                  <span>•</span>
                  <span>{formatDate(meeting.created_at)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleCopyLink(meeting, e)}
                  className="p-2 rounded-lg bg-zoom-cardBg border border-zoom-border hover:bg-zoom-hoverBg text-gray-300 transition-colors"
                  title="Copy Invite Link"
                >
                  {copiedId === meeting.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-zoom-textMuted" />
                  )}
                </button>

                <button
                  onClick={() => handleRejoin(meeting)}
                  className="zoom-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1"
                >
                  <span>Reopen</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
