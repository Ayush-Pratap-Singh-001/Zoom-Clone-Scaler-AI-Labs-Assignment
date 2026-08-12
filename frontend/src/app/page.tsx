'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import MeetingActions from '@/components/MeetingActions';
import UpcomingMeetings from '@/components/UpcomingMeetings';
import RecentMeetings from '@/components/RecentMeetings';
import JoinModal from '@/components/JoinModal';
import ScheduleModal from '@/components/ScheduleModal';
import { api } from '@/lib/api';
import { Meeting } from '@/types/meeting';

export default function Dashboard() {
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [recentMeetings, setRecentMeetings] = useState<Meeting[]>([]);
  const [isLoadingUpcoming, setIsLoadingUpcoming] = useState(true);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);

  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setIsLoadingUpcoming(true);
      const upcoming = await api.getUpcomingMeetings();
      setUpcomingMeetings(upcoming);
    } catch (err) {
      console.error('Failed to load upcoming meetings', err);
    } finally {
      setIsLoadingUpcoming(false);
    }

    try {
      setIsLoadingRecent(true);
      const recent = await api.getRecentMeetings();
      setRecentMeetings(recent);
    } catch (err) {
      console.error('Failed to load recent meetings', err);
    } finally {
      setIsLoadingRecent(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-zoom-darkBg text-gray-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Top Hero Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Video Conferencing Dashboard
              </h1>
              <p className="text-sm text-zoom-textMuted mt-1">
                Start instant meetings, join via Meeting ID, or schedule upcoming team calls.
              </p>
            </div>
          </div>

          {/* Quick Action Tiles (New Meeting, Join, Schedule, Share Screen) */}
          <MeetingActions
            onOpenJoinModal={() => setIsJoinOpen(true)}
            onOpenScheduleModal={() => setIsScheduleOpen(true)}
          />
        </section>

        {/* Dashboard Meetings Grid: Upcoming Meetings vs Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <UpcomingMeetings
            meetings={upcomingMeetings}
            isLoading={isLoadingUpcoming}
            onRefresh={fetchDashboardData}
          />
          <RecentMeetings
            meetings={recentMeetings}
            isLoading={isLoadingRecent}
          />
        </section>
      </main>

      {/* Modals */}
      <JoinModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
      />
      <ScheduleModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
}
