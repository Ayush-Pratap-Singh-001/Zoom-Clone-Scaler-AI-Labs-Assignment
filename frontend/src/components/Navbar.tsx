'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Video, Calendar, Clock, User, Settings, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          ' • ' +
          now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-zoom-navBg border-b border-zoom-border px-6 py-3.5 flex items-center justify-between sticky top-0 z-40">
      {/* Brand / Logo */}
      <Link href="/" className="flex items-center gap-3 group">
        <div className="bg-zoom-blue p-2 rounded-xl text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
          <Video className="w-5 h-5 fill-current" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
            zoom <span className="text-zoom-blue text-xs font-semibold px-2 py-0.5 rounded-full bg-zoom-blue/10 border border-zoom-blue/30">PRO</span>
          </span>
        </div>
      </Link>

      {/* Date & Time display */}
      <div className="hidden md:flex items-center gap-2 text-sm text-zoom-textMuted font-medium bg-zoom-cardBg/60 px-4 py-1.5 rounded-full border border-zoom-border">
        <Clock className="w-4 h-4 text-zoom-blue" />
        <span>{time || 'Loading time...'}</span>
      </div>

      {/* Profile / Default User Placeholder */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Default User Active</span>
        </div>
        <div className="flex items-center gap-3 pl-2 border-l border-zoom-border">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-zoom-blue to-cyan-500 flex items-center justify-center text-white font-semibold text-sm shadow-md">
            AJ
          </div>
          <div className="hidden lg:flex flex-col text-xs">
            <span className="font-semibold text-gray-200">Alex Johnson</span>
            <span className="text-zoom-textMuted">Host Account</span>
          </div>
        </div>
      </div>
    </header>
  );
}
