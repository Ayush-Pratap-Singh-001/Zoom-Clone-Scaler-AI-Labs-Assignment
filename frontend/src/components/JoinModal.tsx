'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, PlusSquare, Loader2, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMeetingId?: string;
}

export default function JoinModal({ isOpen, onClose, initialMeetingId = '' }: JoinModalProps) {
  const router = useRouter();
  const [meetingId, setMeetingId] = useState(initialMeetingId);
  const [displayName, setDisplayName] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Client-side validation (FR-03 & FR-08)
    if (!meetingId.trim()) {
      setErrorMsg('Meeting ID or invite link is required');
      return;
    }
    if (!displayName.trim()) {
      setErrorMsg('Display name is required before joining');
      return;
    }

    // Extract meeting ID if user pasted full URL
    let cleanMeetingId = meetingId.trim();
    if (cleanMeetingId.includes('meetingId=')) {
      const match = cleanMeetingId.match(/meetingId=([a-zA-Z0-9-]+)/);
      if (match) cleanMeetingId = match[1];
    } else if (cleanMeetingId.includes('/meeting/')) {
      const parts = cleanMeetingId.split('/meeting/');
      if (parts[1]) cleanMeetingId = parts[1].split('?')[0];
    }

    try {
      setIsJoining(true);
      const res = await api.joinMeeting(cleanMeetingId, displayName.trim());
      
      // Persist session identity
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`participant_${res.meeting.meeting_id}`, JSON.stringify(res.participant));
        sessionStorage.setItem(`display_name`, displayName.trim());
      }

      onClose();
      router.push(`/meeting/${res.meeting.meeting_id}`);
    } catch (err: any) {
      setErrorMsg(err.detail || 'Meeting not found or unavailable');
      setIsJoining(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zoom-cardBg border border-zoom-border rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zoom-textMuted hover:text-gray-200 transition-colors p-1.5 rounded-lg hover:bg-zoom-hoverBg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-zoom-blue/20 text-zoom-blue border border-zoom-blue/30">
            <PlusSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">Join a Meeting</h2>
            <p className="text-xs text-zoom-textMuted">Enter meeting details to enter room</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Meeting ID or Invite Link <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 382-910-441 or https://..."
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
              className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Your Display Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Jane Doe"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zoom-border">
            <button
              type="button"
              onClick={onClose}
              className="zoom-btn-secondary px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isJoining}
              className="zoom-btn-primary px-5 py-2 text-sm flex items-center gap-2"
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Joining...</span>
                </>
              ) : (
                <span>Join Meeting</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
