'use client';

import React, { useState } from 'react';
import { X, Copy, Check, Share2, Link as LinkIcon, ShieldAlert } from 'lucide-react';
import { Meeting } from '@/types/meeting';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: Meeting | null;
}

export default function InviteModal({ isOpen, onClose, meeting }: InviteModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !meeting) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(meeting.invite_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <Share2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">Invite Participants</h2>
            <p className="text-xs text-zoom-textMuted">Share meeting details or URL</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-zoom-darkBg border border-zoom-border space-y-3">
            <div>
              <span className="text-xs text-zoom-textMuted block mb-0.5">Meeting Topic</span>
              <p className="font-semibold text-gray-100 text-sm">{meeting.title}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zoom-border/60">
              <div>
                <span className="text-xs text-zoom-textMuted block mb-0.5">Meeting ID</span>
                <span className="font-mono font-bold text-zoom-blue text-base tracking-wide">
                  {meeting.meeting_id}
                </span>
              </div>
              <div>
                <span className="text-xs text-zoom-textMuted block mb-0.5">Duration</span>
                <span className="text-xs font-medium text-gray-300">
                  {meeting.duration_minutes} mins
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-zoom-blue" />
              <span>Shareable Invitation Link</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={meeting.invite_url}
                className="w-full px-3.5 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-200 text-xs font-mono focus:outline-none select-all"
              />
              <button
                onClick={handleCopy}
                className="zoom-btn-primary px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-300" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-zoom-border flex justify-end">
          <button
            onClick={onClose}
            className="zoom-btn-secondary px-5 py-2 text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
