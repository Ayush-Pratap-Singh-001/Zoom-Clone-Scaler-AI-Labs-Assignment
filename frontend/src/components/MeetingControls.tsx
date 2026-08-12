'use client';

import React from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  Users,
  MessageSquare,
  UserPlus,
  PhoneOff,
  ShieldAlert,
  ChevronUp
} from 'lucide-react';

interface MeetingControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  activeDrawer: 'participants' | 'chat' | 'host' | null;
  participantCount: number;
  isHost: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleDrawer: (drawer: 'participants' | 'chat' | 'host') => void;
  onOpenInvite: () => void;
  onLeaveMeeting: () => void;
  onEndMeeting: () => void;
}

export default function MeetingControls({
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  activeDrawer,
  participantCount,
  isHost,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  onToggleDrawer,
  onOpenInvite,
  onLeaveMeeting,
  onEndMeeting,
}: MeetingControlsProps) {
  return (
    <footer className="bg-zoom-navBg border-t border-zoom-border px-4 py-3 flex items-center justify-between z-30 select-none">
      {/* Left Group: Mute & Video */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleAudio}
          className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
            isAudioEnabled
              ? 'hover:bg-zoom-hoverBg text-gray-200'
              : 'bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30'
          }`}
          title={isAudioEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {isAudioEnabled ? <Mic className="w-5 h-5 mb-0.5" /> : <MicOff className="w-5 h-5 mb-0.5" />}
          <span className="text-[10px] font-medium">{isAudioEnabled ? 'Mute' : 'Unmute'}</span>
        </button>

        <button
          onClick={onToggleVideo}
          className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
            isVideoEnabled
              ? 'hover:bg-zoom-hoverBg text-gray-200'
              : 'bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30'
          }`}
          title={isVideoEnabled ? 'Stop Video' : 'Start Video'}
        >
          {isVideoEnabled ? <Video className="w-5 h-5 mb-0.5" /> : <VideoOff className="w-5 h-5 mb-0.5" />}
          <span className="text-[10px] font-medium">{isVideoEnabled ? 'Stop Video' : 'Start Video'}</span>
        </button>
      </div>

      {/* Center Group: Primary Collaboration Features */}
      <div className="flex items-center gap-2">
        {/* Share Screen */}
        <button
          onClick={onToggleScreenShare}
          className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all ${
            isScreenSharing
              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
              : 'hover:bg-zoom-hoverBg text-gray-200'
          }`}
          title="Share Screen"
        >
          <MonitorUp className="w-5 h-5 mb-0.5 text-emerald-400" />
          <span className="text-[10px] font-medium text-emerald-400">Share Screen</span>
        </button>

        {/* Invite Participants */}
        <button
          onClick={onOpenInvite}
          className="flex flex-col items-center justify-center w-14 h-12 rounded-xl hover:bg-zoom-hoverBg text-gray-200 transition-all"
          title="Invite Participants"
        >
          <UserPlus className="w-5 h-5 mb-0.5 text-zoom-blue" />
          <span className="text-[10px] font-medium">Invite</span>
        </button>

        {/* Participants Drawer */}
        <button
          onClick={() => onToggleDrawer('participants')}
          className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all relative ${
            activeDrawer === 'participants'
              ? 'bg-zoom-blue/20 border border-zoom-blue/40 text-zoom-blue'
              : 'hover:bg-zoom-hoverBg text-gray-200'
          }`}
          title="View Participants"
        >
          <div className="relative">
            <Users className="w-5 h-5 mb-0.5" />
            <span className="absolute -top-1.5 -right-2 bg-zoom-blue text-white font-bold text-[9px] px-1.5 py-0.2 rounded-full border border-zoom-navBg">
              {participantCount}
            </span>
          </div>
          <span className="text-[10px] font-medium">Participants</span>
        </button>

        {/* Chat Drawer */}
        <button
          onClick={() => onToggleDrawer('chat')}
          className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
            activeDrawer === 'chat'
              ? 'bg-zoom-blue/20 border border-zoom-blue/40 text-zoom-blue'
              : 'hover:bg-zoom-hoverBg text-gray-200'
          }`}
          title="In-meeting Chat"
        >
          <MessageSquare className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-medium">Chat</span>
        </button>

        {/* Host Controls Drawer (Host only) */}
        {isHost && (
          <button
            onClick={() => onToggleDrawer('host')}
            className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all ${
              activeDrawer === 'host'
                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                : 'hover:bg-zoom-hoverBg text-amber-400'
            }`}
            title="Host Controls"
          >
            <ShieldAlert className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium">Host Panel</span>
          </button>
        )}
      </div>

      {/* Right Group: Leave / End Meeting Action (Red) */}
      <div className="flex items-center gap-2">
        {isHost ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onLeaveMeeting}
              className="zoom-btn-secondary px-3 py-2 text-xs font-semibold"
              title="Leave meeting as host"
            >
              Leave
            </button>
            <button
              onClick={onEndMeeting}
              className="zoom-btn-danger px-4 py-2 text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-red-500/20"
              title="End Meeting for All"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End for All</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onLeaveMeeting}
            className="zoom-btn-danger px-4 py-2 text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-red-500/20"
            title="Leave Meeting"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Leave</span>
          </button>
        )}
      </div>
    </footer>
  );
}
