'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Video, PlusSquare, ArrowLeft, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { Meeting } from '@/types/meeting';

function JoinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMeetingId = searchParams.get('meetingId') || '';

  const [meetingId, setMeetingId] = useState(initialMeetingId);
  const [displayName, setDisplayName] = useState('');
  const [validatedMeeting, setValidatedMeeting] = useState<Meeting | null>(null);

  const [isValidating, setIsValidating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Validate meeting if meetingId was passed in searchParams
  useEffect(() => {
    if (initialMeetingId) {
      validateMeeting(initialMeetingId);
    }
  }, [initialMeetingId]);

  const validateMeeting = async (id: string) => {
    try {
      setIsValidating(true);
      setErrorMsg(null);
      const meeting = await api.getMeeting(id);
      setValidatedMeeting(meeting);
    } catch (err: any) {
      setValidatedMeeting(null);
      setErrorMsg(err.detail || 'Meeting not found or no longer available');
    } finally {
      setIsValidating(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!meetingId.trim()) {
      setErrorMsg('Please enter a Meeting ID');
      return;
    }
    if (!displayName.trim()) {
      setErrorMsg('Display name is required before joining');
      return;
    }

    try {
      setIsJoining(true);
      const res = await api.joinMeeting(meetingId.trim(), displayName.trim());

      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`participant_${res.meeting.meeting_id}`, JSON.stringify(res.participant));
        sessionStorage.setItem(`display_name`, displayName.trim());
      }

      router.push(`/meeting/${res.meeting.meeting_id}`);
    } catch (err: any) {
      setErrorMsg(err.detail || 'Failed to join meeting');
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zoom-darkBg text-gray-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="zoom-card w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-2xl relative">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-xs text-zoom-textMuted hover:text-gray-200 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex items-center gap-3 border-b border-zoom-border pb-4">
            <div className="p-3 rounded-2xl bg-zoom-blue/20 text-zoom-blue border border-zoom-blue/30 shadow-lg">
              <Video className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Join Meeting</h1>
              <p className="text-xs text-zoom-textMuted mt-0.5">
                Enter details to enter video call room
              </p>
            </div>
          </div>

          {/* Validation or API error message display */}
          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{errorMsg}</p>
                <p className="text-xs text-red-300/80 mt-0.5">
                  Please verify the Meeting ID or return to the dashboard.
                </p>
              </div>
            </div>
          )}

          {/* If validated meeting details exist */}
          {validatedMeeting && (
            <div className="p-4 rounded-xl bg-zoom-blue/10 border border-zoom-blue/30 space-y-2">
              <div className="flex items-center gap-2 text-zoom-blue font-semibold text-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Meeting Details</span>
              </div>
              <p className="text-base font-bold text-gray-100">{validatedMeeting.title}</p>
              <p className="text-xs text-zoom-textMuted">
                Meeting ID: <span className="font-mono text-gray-200">{validatedMeeting.meeting_id}</span>
              </p>
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Meeting ID <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 382-910-441"
                value={meetingId}
                onChange={(e) => {
                  setMeetingId(e.target.value);
                  if (validatedMeeting) setValidatedMeeting(null);
                }}
                className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm font-mono focus:outline-none focus:border-zoom-blue transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Your Display Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Sarah Connor"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors"
                autoFocus
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-zoom-border">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="zoom-btn-secondary px-4 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isJoining || isValidating}
                className="zoom-btn-primary px-6 py-2.5 text-sm flex items-center gap-2"
              >
                {isJoining ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Entering Room...</span>
                  </>
                ) : (
                  <span>Join Meeting</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-zoom-darkBg text-gray-100">
        <Loader2 className="w-8 h-8 animate-spin text-zoom-blue" />
      </div>
    }>
      <JoinContent />
    </Suspense>
  );
}
