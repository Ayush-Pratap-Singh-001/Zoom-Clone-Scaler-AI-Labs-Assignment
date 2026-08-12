'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Video,
  Shield,
  Copy,
  Check,
  Users,
  MessageSquare,
  X,
  Send,
  Loader2,
  AlertCircle,
  PhoneOff,
  UserCheck,
  Share2
} from 'lucide-react';
import ParticipantTile from '@/components/ParticipantTile';
import MeetingControls from '@/components/MeetingControls';
import HostControls from '@/components/HostControls';
import InviteModal from '@/components/InviteModal';
import { api } from '@/lib/api';
import { Meeting, Participant } from '@/types/meeting';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isSelf: boolean;
}

export default function MeetingRoomPage() {
  const router = useRouter();
  const params = useParams();
  const meetingIdParam = (params?.meetingId as string) || '';

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Local media stream state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Drawers and Modals
  const [activeDrawer, setActiveDrawer] = useState<'participants' | 'chat' | 'host' | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Chat messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'System Bot',
      text: 'Welcome to the Zoom Meeting Room! You can copy the invite link above to share.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: false,
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Meeting Timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Load meeting & participants
  const loadRoomData = async () => {
    try {
      setErrorMsg(null);
      const meetingData = await api.getMeeting(meetingIdParam);
      setMeeting(meetingData);

      const participantList = await api.getParticipants(meetingIdParam);
      
      // Load current user session participant if stored, or find matching host
      let sessionP: Participant | null = null;
      if (typeof window !== 'undefined') {
        const storedStr = sessionStorage.getItem(`participant_${meetingData.meeting_id}`);
        if (storedStr) {
          sessionP = JSON.parse(storedStr);
        }
      }

      if (!sessionP) {
        // Fallback default participant representation
        sessionP = {
          id: 'local-participant',
          meeting_id: meetingData.id,
          display_name: typeof window !== 'undefined' ? sessionStorage.getItem('display_name') || 'You' : 'You',
          joined_at: new Date().toISOString(),
          role: meetingData.active_participants_count === 0 ? 'host' : 'participant',
          status: 'active',
          is_muted: false,
        };
      }

      setCurrentParticipant(sessionP);

      // Merge current participant into list if not already present
      const exists = participantList.some((p) => p.id === sessionP?.id || p.display_name === sessionP?.display_name);
      if (!exists && sessionP) {
        setParticipants([sessionP, ...participantList]);
      } else {
        setParticipants(participantList.length > 0 ? participantList : [sessionP]);
      }
    } catch (err: any) {
      setErrorMsg(err.detail || 'Meeting not found or unavailable');
    } finally {
      setIsLoading(false);
    }
  };

  // Request webcam stream on entry
  useEffect(() => {
    loadRoomData();

    if (typeof window !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setLocalStream(stream);
        })
        .catch((err) => {
          console.warn('Camera/Microphone access not granted or not available:', err);
        });
    }

    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [meetingIdParam]);

  // Audio / Video toggles
  const handleToggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => (track.enabled = !isAudioEnabled));
    }
    setIsAudioEnabled(!isAudioEnabled);
  };

  const handleToggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => (track.enabled = !isVideoEnabled));
    }
    setIsVideoEnabled(!isVideoEnabled);
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const handleToggleDrawer = (drawer: 'participants' | 'chat' | 'host') => {
    setActiveDrawer((prev) => (prev === drawer ? null : drawer));
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentParticipant) return;

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: currentParticipant.display_name,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setChatInput('');
  };

  const handleCopyInvite = () => {
    if (meeting) {
      navigator.clipboard.writeText(meeting.invite_url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleLeaveMeeting = async () => {
    if (meeting) {
      try {
        await api.leaveMeeting(meeting.meeting_id, currentParticipant?.id);
      } catch (err) {
        console.error(err);
      }
    }
    router.push('/');
  };

  const handleEndMeeting = async () => {
    if (!confirm('Are you sure you want to end the meeting for all participants?')) return;
    if (meeting) {
      try {
        await api.endMeeting(meeting.meeting_id);
      } catch (err) {
        console.error(err);
      }
    }
    router.push('/');
  };

  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zoom-meetingBg flex flex-col items-center justify-center text-gray-200">
        <Loader2 className="w-10 h-10 animate-spin text-zoom-blue mb-3" />
        <p className="text-sm font-semibold">Connecting to Zoom Meeting Room...</p>
        <p className="text-xs text-zoom-textMuted mt-1">Validating Meeting ID {meetingIdParam}</p>
      </div>
    );
  }

  if (errorMsg || !meeting) {
    return (
      <div className="min-h-screen bg-zoom-meetingBg flex flex-col items-center justify-center p-4">
        <div className="zoom-card max-w-md w-full p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/30">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-100">Meeting Unavailable</h2>
          <p className="text-sm text-zoom-textMuted">{errorMsg || 'Meeting not found'}</p>
          <button
            onClick={() => router.push('/')}
            className="zoom-btn-primary px-6 py-2.5 text-sm w-full"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isHost = currentParticipant?.role === 'host' || meeting.host_id === currentParticipant?.user_id;

  return (
    <div className="min-h-screen h-screen flex flex-col bg-zoom-meetingBg text-gray-100 overflow-hidden">
      {/* Top Header info bar */}
      <header className="bg-zoom-navBg/90 border-b border-zoom-border px-5 py-2.5 flex items-center justify-between z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="font-bold text-sm text-gray-100">{meeting.title}</span>
          </div>
          <span className="text-xs text-zoom-textMuted">•</span>
          <span className="font-mono text-xs bg-zoom-cardBg px-2.5 py-0.5 rounded-full border border-zoom-border text-gray-300">
            ID: {meeting.meeting_id}
          </span>
          <span className="hidden sm:inline text-xs text-green-400 font-mono bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
            {formatTimer(secondsElapsed)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyInvite}
            className="zoom-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5"
            title="Copy Invite Link"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Invite Link</span>
              </>
            )}
          </button>

          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zoom-blue/20 text-zoom-blue border border-zoom-blue/30 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            <span>{participants.length} Active</span>
          </span>
        </div>
      </header>

      {/* Main Room View Grid + Side Drawer */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Video Canvas Gallery */}
        <div className="flex-1 p-4 overflow-y-auto flex flex-col justify-center items-center">
          {/* Simulated Screen Share View if enabled */}
          {isScreenSharing && (
            <div className="w-full max-w-4xl h-72 mb-4 bg-gray-900 border-2 border-emerald-500 rounded-2xl flex flex-col items-center justify-center text-center p-6 shadow-2xl relative">
              <div className="p-3 rounded-full bg-emerald-500/20 text-emerald-400 mb-2">
                <Share2 className="w-8 h-8 animate-pulse" />
              </div>
              <p className="font-bold text-gray-100 text-lg">Screen Sharing Active</p>
              <p className="text-xs text-zoom-textMuted mt-1">
                You are currently sharing your presentation / screen canvas to all participants.
              </p>
            </div>
          )}

          {/* Participant Gallery Grid */}
          <div
            className={`w-full max-w-6xl grid gap-4 ${
              participants.length === 1
                ? 'grid-cols-1 max-w-3xl'
                : participants.length === 2
                ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl'
                : participants.length <= 4
                ? 'grid-cols-2 max-w-5xl'
                : 'grid-cols-2 md:grid-cols-3'
            }`}
          >
            {participants.map((p, index) => {
              const isLocal = p.id === currentParticipant?.id || index === 0;
              return (
                <ParticipantTile
                  key={p.id || index}
                  participant={p}
                  isLocalUser={isLocal}
                  localMediaStream={isLocal ? localStream : null}
                  isVideoEnabled={isLocal ? isVideoEnabled : true}
                  isAudioEnabled={isLocal ? isAudioEnabled : !p.is_muted}
                  isSpeaking={index === 0 && isAudioEnabled}
                  isHostView={isHost}
                  onRemoveParticipant={(pid) => api.removeParticipant(meeting.meeting_id, pid).then(loadRoomData)}
                />
              );
            })}
          </div>
        </div>

        {/* Side Drawers */}
        {activeDrawer === 'participants' && (
          <div className="w-80 bg-zoom-cardBg border-l border-zoom-border flex flex-col h-full z-20">
            <div className="p-4 border-b border-zoom-border flex items-center justify-between">
              <h3 className="font-bold text-gray-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-zoom-blue" />
                <span>Participants ({participants.length})</span>
              </h3>
              <button
                onClick={() => setActiveDrawer(null)}
                className="text-zoom-textMuted hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-zoom-darkBg border border-zoom-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-zoom-blue/20 text-zoom-blue font-bold text-xs flex items-center justify-center">
                      {p.display_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-semibold text-xs text-gray-200 block">
                        {p.display_name} {p.id === currentParticipant?.id ? '(Me)' : ''}
                      </span>
                      <span className="text-[10px] text-zoom-textMuted capitalize">
                        {p.role}
                      </span>
                    </div>
                  </div>
                  {p.is_muted && (
                    <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded border border-red-500/30">
                      Muted
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeDrawer === 'chat' && (
          <div className="w-80 bg-zoom-cardBg border-l border-zoom-border flex flex-col h-full z-20">
            <div className="p-4 border-b border-zoom-border flex items-center justify-between">
              <h3 className="font-bold text-gray-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-zoom-blue" />
                <span>In-Meeting Chat</span>
              </h3>
              <button
                onClick={() => setActiveDrawer(null)}
                className="text-zoom-textMuted hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[10px] text-zoom-textMuted mb-1">
                    <span className="font-semibold">{msg.sender}</span>
                    <span>{msg.time}</span>
                  </div>
                  <div
                    className={`p-3 rounded-xl text-xs max-w-[90%] leading-relaxed ${
                      msg.isSelf
                        ? 'bg-zoom-blue text-white rounded-tr-none'
                        : 'bg-zoom-darkBg border border-zoom-border text-gray-200 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChatMessage} className="p-3 border-t border-zoom-border flex items-center gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-zoom-darkBg border border-zoom-border px-3 py-2 rounded-xl text-xs text-gray-100 placeholder-zoom-textMuted focus:outline-none focus:border-zoom-blue"
              />
              <button
                type="submit"
                className="zoom-btn-primary p-2 rounded-xl text-white"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {activeDrawer === 'host' && isHost && (
          <HostControls
            meetingId={meeting.meeting_id}
            participants={participants}
            onRefreshParticipants={loadRoomData}
          />
        )}
      </div>

      {/* Bottom Meeting Controls Bar */}
      <MeetingControls
        isAudioEnabled={isAudioEnabled}
        isVideoEnabled={isVideoEnabled}
        isScreenSharing={isScreenSharing}
        activeDrawer={activeDrawer}
        participantCount={participants.length}
        isHost={isHost}
        onToggleAudio={handleToggleAudio}
        onToggleVideo={handleToggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleDrawer={handleToggleDrawer}
        onOpenInvite={() => setIsInviteOpen(true)}
        onLeaveMeeting={handleLeaveMeeting}
        onEndMeeting={handleEndMeeting}
      />

      {/* Invite Modal */}
      <InviteModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        meeting={meeting}
      />
    </div>
  );
}
