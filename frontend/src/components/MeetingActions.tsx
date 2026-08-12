'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Video, PlusSquare, Calendar, MonitorUp, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface MeetingActionsProps {
  onOpenJoinModal: () => void;
  onOpenScheduleModal: () => void;
}

export default function MeetingActions({
  onOpenJoinModal,
  onOpenScheduleModal,
}: MeetingActionsProps) {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleNewMeeting = async () => {
    try {
      setIsCreating(true);
      setErrorMsg(null);
      const res = await api.createInstantMeeting({
        title: 'Instant Zoom Meeting',
        host_name: 'Alex Johnson (Host)',
      });
      // Store current participant identity in sessionStorage for room entry
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`participant_${res.meeting.meeting_id}`, JSON.stringify(res.participant));
      }
      router.push(`/meeting/${res.meeting.meeting_id}`);
    } catch (err: any) {
      setErrorMsg(err.detail || 'Failed to start instant meeting');
      setIsCreating(false);
    }
  };

  return (
    <div className="w-full">
      {errorMsg && (
        <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-xs hover:underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {/* New Meeting */}
        <button
          onClick={handleNewMeeting}
          disabled={isCreating}
          className="group zoom-card p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:-translate-y-1 transition-all duration-200"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-orange-500/25 group-hover:scale-110 transition-transform mb-3">
            {isCreating ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <Video className="w-8 h-8 fill-current" />
            )}
          </div>
          <span className="font-semibold text-base text-gray-100 mb-0.5">New Meeting</span>
          <span className="text-xs text-zoom-textMuted">Start an instant call</span>
        </button>

        {/* Join Meeting */}
        <button
          onClick={onOpenJoinModal}
          className="group zoom-card p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:-translate-y-1 transition-all duration-200"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-zoom-blue to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform mb-3">
            <PlusSquare className="w-8 h-8" />
          </div>
          <span className="font-semibold text-base text-gray-100 mb-0.5">Join</span>
          <span className="text-xs text-zoom-textMuted">Via Meeting ID or link</span>
        </button>

        {/* Schedule Meeting */}
        <button
          onClick={onOpenScheduleModal}
          className="group zoom-card p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:-translate-y-1 transition-all duration-200"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 group-hover:scale-110 transition-transform mb-3">
            <Calendar className="w-8 h-8" />
          </div>
          <span className="font-semibold text-base text-gray-100 mb-0.5">Schedule</span>
          <span className="text-xs text-zoom-textMuted">Plan future calls</span>
        </button>

        {/* Share Screen */}
        <button
          onClick={onOpenJoinModal}
          className="group zoom-card p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:-translate-y-1 transition-all duration-200"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 group-hover:scale-110 transition-transform mb-3">
            <MonitorUp className="w-8 h-8" />
          </div>
          <span className="font-semibold text-base text-gray-100 mb-0.5">Share Screen</span>
          <span className="text-xs text-zoom-textMuted">Share content directly</span>
        </button>
      </div>
    </div>
  );
}
