'use client';

import React, { useState } from 'react';
import { X, Calendar, Clock, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ScheduleModal({ isOpen, onClose, onSuccess }: ScheduleModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validation (FR-04)
    if (!title.trim()) {
      setErrorMsg('Meeting title is required');
      return;
    }
    if (!scheduledAt) {
      setErrorMsg('Start date and time are required');
      return;
    }
    if (durationMinutes <= 0) {
      setErrorMsg('Duration must be greater than 0 minutes');
      return;
    }

    try {
      setIsSubmitting(true);
      const meeting = await api.scheduleMeeting({
        title: title.trim(),
        description: description.trim() || undefined,
        scheduled_at: new Date(scheduledAt).toISOString(),
        duration_minutes: Number(durationMinutes),
        host_name: 'Alex Johnson (Host)',
      });

      setSuccessMsg(`Meeting "${meeting.title}" scheduled successfully!`);
      setTimeout(() => {
        onSuccess();
        onClose();
        setTitle('');
        setDescription('');
        setScheduledAt('');
        setDurationMinutes(30);
        setSuccessMsg(null);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.detail || 'Failed to schedule meeting');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zoom-cardBg border border-zoom-border rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zoom-textMuted hover:text-gray-200 transition-colors p-1.5 rounded-lg hover:bg-zoom-hoverBg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">Schedule a Meeting</h2>
            <p className="text-xs text-zoom-textMuted">Plan future video call details</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Topic / Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Weekly Team Alignment"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Description (Optional)
            </label>
            <textarea
              placeholder="Brief agenda or summary for participants..."
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Date & Start Time <span className="text-red-400">*</span>
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 text-sm focus:outline-none focus:border-zoom-blue transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Duration (Minutes) <span className="text-red-400">*</span>
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 text-sm focus:outline-none focus:border-zoom-blue transition-colors"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </div>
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
              disabled={isSubmitting}
              className="zoom-btn-primary px-5 py-2 text-sm flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scheduling...</span>
                </>
              ) : (
                <span>Schedule Meeting</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
