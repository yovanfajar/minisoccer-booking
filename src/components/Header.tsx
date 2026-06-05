/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { 
  Calendar, 
  FileText,
  Home
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  setShowAdminRedirectModal: (show: boolean) => void;
}

export default function Header({ 
  currentTab, 
  setCurrentTab, 
  setShowAdminRedirectModal 
}: HeaderProps) {

  useEffect(() => {
    // Secret keyboard shortcut listener (Ctrl + Shift + A)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setShowAdminRedirectModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setShowAdminRedirectModal]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white flex-shrink-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        
        {/* Logo / Brand */}
        <div 
          className="flex cursor-pointer items-center gap-3 select-none"
          onClick={() => setCurrentTab('booking')}
          onDoubleClick={() => setShowAdminRedirectModal(true)}
          title="Klik 2x / Tekan Ctrl+Shift+A untuk masuk portal admin"
        >
          <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold italic tracking-tighter text-base">
            GT
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight uppercase text-slate-900 leading-none">
              GreenTurf <span className="text-emerald-600 italic">Arena</span>
            </h1>
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-1">
              Booking System
            </p>
          </div>
        </div>

        {/* Geometric Balance Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest h-full">
          <button
            id="nav-booking"
            onClick={() => setCurrentTab('booking')}
            className={`flex items-center gap-2 h-full border-b-2 py-5 transition-all focus:outline-none cursor-pointer ${
              currentTab === 'booking' 
                ? 'border-emerald-600 text-slate-900' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Booking System</span>
          </button>
          
          <button
            id="nav-my-bookings"
            onClick={() => setCurrentTab('my-bookings')}
            className={`flex items-center gap-2 h-full border-b-2 py-5 transition-all focus:outline-none cursor-pointer ${
              currentTab === 'my-bookings' 
                ? 'border-emerald-600 text-slate-900' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Cek Booking</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 h-full">
          {/* Admin Indicator Icon (Optional, clean visual marker toggled via Ctrl+Shift+A) */}
          <div className="hidden sm:block text-[9px] font-mono text-slate-400 font-bold uppercase tracking-widest bg-slate-50 border border-slate-100 rounded-md px-2 py-1 select-none">
            User Platform
          </div>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className="flex md:hidden border-t border-slate-200 bg-slate-50 px-2 py-2 justify-around">
        <button
          id="mob-nav-booking"
          onClick={() => setCurrentTab('booking')}
          className={`flex flex-col items-center py-1 text-[10px] font-semibold transition-all ${
            currentTab === 'booking' ? 'text-emerald-600 scale-105' : 'text-slate-500'
          }`}
        >
          <Home className="h-4.5 w-4.5 mb-0.5" />
          <span>Booking</span>
        </button>
        <button
          id="mob-nav-my-bookings"
          onClick={() => setCurrentTab('my-bookings')}
          className={`flex flex-col items-center py-1 text-[10px] font-semibold transition-all ${
            currentTab === 'my-bookings' ? 'text-emerald-600 scale-105' : 'text-slate-500'
          }`}
        >
          <FileText className="h-4.5 w-4.5 mb-0.5" />
          <span>Cek Pesanan</span>
        </button>
      </div>
    </header>
  );
}
