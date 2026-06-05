/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Field } from '../types';
import { isNightSlot, formatIDR } from '../data';
import { 
  User, 
  Phone, 
  Mail, 
  CreditCard, 
  ChevronRight, 
  ShoppingBag,
  Clock,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

interface BookingFormProps {
  selectedField: Field;
  selectedDate: string;
  selectedSlot: string;
  onSubmit: (userInfo: { name: string; phone: string; email: string; paymentMethod: string }) => void;
}

export default function BookingForm({
  selectedField,
  selectedDate,
  selectedSlot,
  onSubmit
}: BookingFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const paymentMethod = 'qris';
  const [errorMsg, setErrorMsg] = useState('');

  // Calculate final price for selected slot
  const isNight = isNightSlot(selectedSlot);
  const finalPrice = isNight ? selectedField.priceNight : selectedField.priceDay;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (phone.length < 9) {
      setErrorMsg('Nomor WhatsApp tidak valid (minimal 9 digit).');
      return;
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setErrorMsg('Format email tidak valid.');
      return;
    }

    const payMethodLabel = 'QRIS (Gopay/OVO/Dana/LinkAja)';
    
    onSubmit({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      paymentMethod: payMethodLabel
    });
  };

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Langkah 3: Detail Pemesanan & Pembayaran
        </h3>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Input Form Column */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4">
          {errorMsg && (
            <div className="rounded-lg bg-rose-50 border border-rose-100 p-3 text-[10px] font-bold uppercase tracking-wide text-rose-700">
              ⚠️ {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Nama Lengkap Pemesan
              </label>
              <div className="relative">
                <User className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="booking-name-input"
                  type="text"
                  placeholder="Masukkan nama Anda"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 bg-white font-sans text-xs text-slate-950 focus:border-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all text-left"
                />
              </div>
            </div>

            {/* Phone Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Nomor WhatsApp Aktif
              </label>
              <div className="relative">
                <Phone className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="booking-phone-input"
                  type="tel"
                  placeholder="Contoh: 08123456789"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 bg-white font-sans text-xs text-slate-950 focus:border-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all text-left"
                />
              </div>
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                Digunakan untuk verifikasi & WhatsApp Link.
              </span>
            </div>
          </div>

          {/* Email Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Alamat Email (E-Billing)
            </label>
            <div className="relative">
              <Mail className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
              <input
                id="booking-email-input"
                type="email"
                placeholder="rekan_tim@domain.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 bg-white font-sans text-xs text-slate-950 focus:border-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all text-left"
              />
            </div>
            <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              Kami akan mengirimkan kuitansi digital ke email Anda.
            </span>
          </div>

          {/* Payment gateway selection */}
          <div className="space-y-4">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Metode Pembayaran Online (Konfirmasi Otomatis)
            </span>
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center space-x-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-mono text-xs font-black tracking-widest shadow-sm">
                QRIS
              </div>
              <div>
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-900">QRIS / E-Wallet / m-Banking</span>
                <span className="block text-[10.5px] text-slate-500 font-medium mt-0.5 leading-relaxed">
                  Mendukung GoPay, OVO, Dana, LinkAja, ShopeePay, serta seluruh aplikasi Mobile Banking Indonesia yang mendukung scan QRIS.
                </span>
              </div>
            </div>
          </div>
        </form>

        {/* Transaction Summary Card */}
        <div className="w-full lg:w-80 rounded-lg border border-slate-200 bg-slate-50 p-5 shrink-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
              <ShoppingBag className="h-4 w-4 text-emerald-600" />
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">Rangkuman Reservasi</h4>
            </div>

            <div className="py-4 space-y-3 text-xs text-slate-600 border-b border-slate-200 font-medium">
              {/* Field */}
              <div className="flex justify-between items-start">
                <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Lapangan:</span>
                <div className="text-right">
                  <span className="font-bold text-slate-800 uppercase text-[11px]">{selectedField.name}</span>
                  <span className="block text-[10px] text-slate-405 font-bold uppercase tracking-wider mt-0.5">{selectedField.type}</span>
                </div>
              </div>

              {/* Date */}
              <div className="flex justify-between">
                <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Tanggal:</span>
                <span className="font-bold text-slate-805 font-mono">{selectedDate}</span>
              </div>

              {/* Time Slot */}
              <div className="flex justify-between">
                <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">Waktu Sesi:</span>
                <span className="font-bold text-slate-805 font-mono bg-slate-100 rounded px-1.5 py-0.5">{selectedSlot}</span>
              </div>

              {/* Extra Lamps Info */}
              {isNight && (
                <div className="flex justify-between text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  <span>Lampu Stadion:</span>
                  <span>Sudah Termasuk</span>
                </div>
              )}
            </div>

            {/* Pricing Total */}
            <div className="py-4 flex justify-between items-center border-b border-slate-200 md:mb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Tagihan:</span>
              <span className="font-mono text-sm sm:text-base font-black text-emerald-700">
                {formatIDR(finalPrice)}
              </span>
            </div>
          </div>

          <div>
            {/* CTA Action button */}
            <button
              id="btn-process-booking"
              type="button"
              onClick={handleSubmit}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3.5 text-center text-xs font-bold uppercase tracking-widest text-white hover:bg-emerald-700 transition-all cursor-pointer shadow-sm"
            >
              <span>Bayar & Amankan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <p className="mt-3.5 text-center text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-relaxed">
              Konfirmasi instan & link WhatsApp langsung via sistem integrasi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
