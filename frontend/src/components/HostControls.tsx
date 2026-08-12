'use client';

import React, { useState } from 'react';
import { ShieldAlert, MicOff, UserX, Crown, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Participant } from '@/types/meeting';
import { api } from '@/lib/api';

interface HostControlsProps {
  meetingId: string;
  participants: Participant[];
  onRefreshParticipants: () => void;
}

export default function HostControls({
  meetingId,
  participants,
  onRefreshParticipants,
}: HostControlsProps) {
  const [isMutingAll, setIsMutingAll] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ msg: string; isError?: boolean } | null>(null);

  const handleMuteAll = async () => {
    try {
      setIsMutingAll(true);
      setFeedback(null);
      await api.muteAll(meetingId);
      setFeedback({ msg: 'All participants muted successfully' });
      onRefreshParticipants();
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ msg: err.detail || 'Failed to mute all participants', isError: true });
    } finally {
      setIsMutingAll(false);
    }
  };

  const handleRemoveParticipant = async (participantId: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from this meeting?`)) return;

    try {
      setRemovingId(participantId);
      setFeedback(null);
      await api.removeParticipant(meetingId, participantId);
      setFeedback({ msg: `Removed ${name} from meeting` });
      onRefreshParticipants();
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ msg: err.detail || 'Failed to remove participant', isError: true });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zoom-cardBg border-l border-zoom-border w-80 p-4 select-none">
      <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-zoom-border">
        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-gray-100 text-base">Host Controls</h3>
          <p className="text-xs text-zoom-textMuted">Participant moderation panel</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
            feedback.isError
              ? 'bg-red-500/10 border border-red-500/30 text-red-400'
              : 'bg-green-500/10 border border-green-500/30 text-green-400'
          }`}
        >
          {feedback.isError ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Global Actions */}
      <div className="mb-6 space-y-2">
        <button
          onClick={handleMuteAll}
          disabled={isMutingAll}
          className="w-full zoom-btn-secondary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
        >
          {isMutingAll ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MicOff className="w-4 h-4 text-amber-400" />
          )}
          <span>Mute All Participants</span>
        </button>
      </div>

      {/* Participant List with Host Moderation */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        <span className="text-[11px] font-semibold uppercase text-zoom-textMuted tracking-wider block mb-2">
          Manage Joined Participants ({participants.length})
        </span>

        {participants.map((p) => (
          <div
            key={p.id}
            className="p-3 rounded-xl bg-zoom-darkBg/70 border border-zoom-border flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-7 h-7 rounded-full bg-zoom-blue/20 text-zoom-blue font-bold text-xs flex items-center justify-center shrink-0">
                {p.display_name.slice(0, 2).toUpperCase()}
              </div>
              <div className="truncate">
                <span className="font-semibold text-xs text-gray-200 block truncate">
                  {p.display_name}
                </span>
                <span className="text-[10px] text-zoom-textMuted block">
                  {p.role === 'host' ? (
                    <span className="text-amber-400 flex items-center gap-1 font-semibold">
                      <Crown className="w-3 h-3" /> Host
                    </span>
                  ) : (
                    'Participant'
                  )}
                </span>
              </div>
            </div>

            {p.role !== 'host' && (
              <button
                onClick={() => handleRemoveParticipant(p.id, p.display_name)}
                disabled={removingId === p.id}
                className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors text-xs flex items-center gap-1 shrink-0"
                title="Remove Participant"
              >
                {removingId === p.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <UserX className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
