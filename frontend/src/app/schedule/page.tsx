'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Calendar, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';

export default function SchedulePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Meeting title is required');
      return;
    }
    if (!scheduledAt) {
      setErrorMsg('Start date and time are required');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.scheduleMeeting({
        title: title.trim(),
        description: description.trim() || undefined,
        scheduled_at: new Date(scheduledAt).toISOString(),
        duration_minutes: Number(durationMinutes),
        host_name: 'Alex Johnson (Host)',
      });

      router.push('/');
    } catch (err: any) {
      setErrorMsg(err.detail || 'Failed to schedule meeting');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zoom-darkBg text-gray-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="zoom-card w-full max-w-xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-xs text-zoom-textMuted hover:text-gray-200 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex items-center gap-3 border-b border-zoom-border pb-4">
            <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-lg">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white">Schedule Meeting</h1>
              <p className="text-xs text-zoom-textMuted mt-0.5">
                Set up future video call parameters
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Meeting Topic / Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Q3 Roadmap Review"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                Description (Optional)
              </label>
              <textarea
                placeholder="Brief summary or agenda..."
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 placeholder-zoom-textMuted text-sm focus:outline-none focus:border-zoom-blue transition-colors resize-none"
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
                  className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 text-sm focus:outline-none focus:border-zoom-blue transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Duration <span className="text-red-400">*</span>
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-zoom-darkBg border border-zoom-border rounded-xl text-gray-100 text-sm focus:outline-none focus:border-zoom-blue transition-colors"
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
                disabled={isSubmitting}
                className="zoom-btn-primary px-6 py-2.5 text-sm flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Schedule Meeting</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
