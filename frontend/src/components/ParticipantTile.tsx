'use client';

import React, { useRef, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Crown, User, MoreVertical } from 'lucide-react';
import { Participant } from '@/types/meeting';

interface ParticipantTileProps {
  participant: Participant;
  isLocalUser?: boolean;
  localMediaStream?: MediaStream | null;
  isVideoEnabled?: boolean;
  isAudioEnabled?: boolean;
  isSpeaking?: boolean;
  isHostView?: boolean;
  onRemoveParticipant?: (participantId: string) => void;
}

export default function ParticipantTile({
  participant,
  isLocalUser = false,
  localMediaStream = null,
  isVideoEnabled = true,
  isAudioEnabled = true,
  isSpeaking = false,
  isHostView = false,
  onRemoveParticipant,
}: ParticipantTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isLocalUser && videoRef.current && localMediaStream) {
      videoRef.current.srcObject = localMediaStream;
    }
  }, [isLocalUser, localMediaStream, isVideoEnabled]);

  const showVideo = isLocalUser ? isVideoEnabled && localMediaStream : isVideoEnabled;
  const isMuted = isLocalUser ? !isAudioEnabled : participant.is_muted;

  // Generate deterministic color avatar gradient based on participant display name
  const getAvatarGradient = (name: string) => {
    const gradients = [
      'from-blue-600 to-indigo-700',
      'from-purple-600 to-pink-600',
      'from-emerald-600 to-teal-700',
      'from-amber-600 to-orange-700',
      'from-cyan-600 to-blue-700',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    const index = Math.abs(hash) % gradients.length;
    return gradients[index];
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      className={`video-tile w-full h-full min-h-[220px] rounded-2xl relative group overflow-hidden border border-zoom-border ${
        isSpeaking ? 'speaking' : ''
      }`}
    >
      {/* Video Feed or Avatar Fallback */}
      {isLocalUser && showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover transform -scale-x-100"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-b from-zoom-cardBg/90 to-zoom-darkBg/95">
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-tr ${getAvatarGradient(
              participant.display_name
            )} flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-black/40 ring-4 ring-white/10 mb-2 transform group-hover:scale-105 transition-transform`}
          >
            {getInitials(participant.display_name)}
          </div>
          <span className="text-xs text-zoom-textMuted font-medium flex items-center gap-1">
            {isLocalUser ? 'Local Camera Paused' : 'Camera Off'}
          </span>
        </div>
      )}

      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-1.5">
          {participant.role === 'host' && (
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 backdrop-blur-md">
              <Crown className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>HOST</span>
            </span>
          )}
          {isLocalUser && (
            <span className="bg-zoom-blue/20 text-zoom-blue border border-zoom-blue/40 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md">
              YOU
            </span>
          )}
        </div>

        {/* Host action menu on participant */}
        {isHostView && !isLocalUser && onRemoveParticipant && (
          <button
            onClick={() => onRemoveParticipant(participant.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 bg-red-500/20 hover:bg-red-500/40 border border-red-500/40 rounded-lg text-red-300 text-xs backdrop-blur-md"
            title="Remove Participant"
          >
            Remove
          </button>
        )}
      </div>

      {/* Bottom Name & Mic Overlay Bar */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
        <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 flex items-center gap-2 max-w-[85%] truncate">
          <span className="text-xs font-semibold text-gray-100 truncate">
            {participant.display_name} {isLocalUser ? '(You)' : ''}
          </span>
        </div>

        <div
          className={`p-1.5 rounded-lg backdrop-blur-md border ${
            isMuted
              ? 'bg-red-500/80 border-red-500 text-white'
              : 'bg-black/60 border-white/10 text-green-400'
          }`}
        >
          {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
        </div>
      </div>
    </div>
  );
}
