/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Field, Booking } from '../types';
import { timeSlots, isNightSlot, formatIDR } from '../data';
import { Calendar, Clock, Lock, CheckCircle } from 'lucide-react';

interface SlotPickerProps {
  selectedField: Field;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedSlot: string | null;
  setSelectedSlot: (slot: string | null) => void;
  bookings: Booking[];
}

export default function SlotPicker({
  selectedField,
  selectedDate,
  setSelectedDate,
  selectedSlot,
  setSelectedSlot,
  bookings
}: SlotPickerProps) {
  // Today's date YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate maximum booking date (e.g., 30 days in advance)
  const maxDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  };

  // Check if a specific slot is already booked for the selected field and date
  const getSlotBookingInfo = (slot: string): Booking | undefined => {
    return bookings.find(b => 
      b.fieldId === selectedField.id && 
      b.date === selectedDate && 
      b.timeSlot === slot && 
      b.status !== 'cancelled'
    );
  };

  return (
    <div className="space-y-4">
      {/* Date Picker Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Langkah 2: Tentukan Tanggal & Slot Waktu
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tarif otomatis menyesuaikan status operasional siang (sebelum 17:00) / malam (mulai 17:00).
          </p>
        </div>

        {/* Date Selector Input */}
        <div className="relative flex items-center">
          <Calendar className="absolute left-3.5 h-4 w-4 text-emerald-600 pointer-events-none" />
          <input
            id="date-input-field"
            type="date"
            min={todayStr}
            max={maxDate()}
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlot(null); // Reset slot when date changes
            }}
            className="w-full sm:w-auto pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white font-mono text-xs font-bold text-slate-705 hover:border-slate-350 focus:border-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all cursor-pointer"
          />
        </div>
      </div>

      {/* Slots Selection Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {timeSlots.map((slot) => {
          const isNight = isNightSlot(slot);
          const price = isNight ? selectedField.priceNight : selectedField.priceDay;
          const bookingInfo = getSlotBookingInfo(slot);
          const isBooked = !!bookingInfo;
          const isSelected = selectedSlot === slot;

          return (
            <button
              id={`timeslot-${slot.replace(/\s+/g, '')}`}
              key={slot}
              type="button"
              disabled={isBooked}
              onClick={() => setSelectedSlot(slot)}
              className={`group flex flex-col justify-between rounded-lg border p-3.5 text-left transition-all duration-200 focus:outline-none cursor-pointer ${
                isBooked
                  ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                  : isSelected
                  ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 ring-4 ring-emerald-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-355 hover:bg-slate-50/20'
              }`}
            >
              {/* Header inside Slot */}
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <Clock className={`h-3.5 w-3.5 ${isBooked ? 'text-slate-300' : isSelected ? 'text-emerald-700' : 'text-slate-400 group-hover:text-emerald-500'}`} />
                  <span className="font-mono text-xs font-bold tracking-tight">{slot}</span>
                </div>
                
                {isBooked ? (
                  <span className="rounded-md bg-rose-50 border border-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-rose-600">
                    Penuh
                  </span>
                ) : (
                  <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-605 group-hover:bg-emerald-50 group-hover:text-emerald-700'
                  }`}>
                    {isNight ? 'Night' : 'Day'}
                  </span>
                )}
              </div>

              {/* Price Details inside Slot */}
              <div className="mt-4 pt-2.5 border-t border-dashed border-slate-150/80 w-full flex flex-col gap-0.5">
                <span className={`block font-mono text-xs font-bold leading-none ${isBooked ? 'text-slate-350' : isSelected ? 'text-emerald-900' : 'text-slate-700'}`}>
                  {formatIDR(price)}
                </span>
                
                <div className="mt-1 flex items-center justify-between">
                  {isBooked ? (
                    <span className="flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider text-rose-500">
                      <Lock className="h-3 w-3" />
                      <span className="truncate max-w-[80px]">{bookingInfo.name}</span>
                    </span>
                  ) : (
                    <span className={`flex items-center space-x-0.5 text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'text-emerald-700' : 'text-slate-400 group-hover:text-emerald-600'}`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Tersedia</span>
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
