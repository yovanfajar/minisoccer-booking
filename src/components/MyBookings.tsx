/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Booking } from '../types';
import { getBookings, generateWhatsAppLink } from '../store';
import { formatIDR } from '../data';
import { 
  FileText, 
  Search, 
  Share2, 
  Trash, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Calendar,
  Layers,
  ArrowRight,
  Lock,
  Shield
} from 'lucide-react';

interface MyBookingsProps {
  onPayNow: (booking: Booking) => void;
  // Trigger external refresh if bookings change
  triggerRefresh: number;
}

export default function MyBookings({ onPayNow, triggerRefresh }: MyBookingsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Load bookings from memory/provider
  const loadData = async () => {
    const list = await getBookings();
    setAllBookings(list);
    // Strict Search Constraint: Initially empty list of results to safeguard and hide customer booking details
    setFilteredBookings([]);
  };

  useEffect(() => {
    loadData();
  }, [triggerRefresh]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      setFilteredBookings([]);
      return;
    }

    // Strict Search: Only allow complete, exact matches on WhatsApp, Email, or Booking ID to prevent data scraping
    const normalizedId = q.startsWith('#') ? q.slice(1) : q;
    const filtered = allBookings.filter(b => 
      b.id.toLowerCase() === normalizedId || 
      b.phone.trim() === q || 
      b.email.toLowerCase().trim() === q
    );
    setFilteredBookings(filtered);
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            <span>Lunas</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-105 border border-slate-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 line-through">
            <span>Batal</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 animate-pulse">
            <Clock className="h-3 w-3" />
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Informational Intro Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-150 pb-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800">
              Verifikasi Status Booking Lapangan
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Cari tiket pesanan Anda secara aman dengan sistem pencarian terlindungi (Strict Search). <br />
              Dapatkan tiket digital dan konfirmasikan langsung ke admin melalui WhatsApp Link.
            </p>
          </div>
          
          <div className="flex items-center space-x-3 rounded-lg bg-emerald-50/50 p-3 border border-emerald-250 self-start sm:self-center shrink-0">
            <Shield className="h-5 w-5 text-emerald-600" />
            <div>
              <span className="block text-[8px] font-bold text-emerald-650 uppercase tracking-widest">Sistem Keamanan</span>
              <span className="font-sans text-[10.5px] font-extrabold text-emerald-800">Strict Privacy Search</span>
            </div>
          </div>
        </div>

        {/* Real-time search query box */}
        <form onSubmit={handleSearch} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              id="search-bookings-query"
              type="text"
              placeholder="Masukkan KODE BOOKING (e.g. b-mock-1) atau NO. WHATSAPP lengkap (e.g. 08123...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 bg-slate-50/20 font-sans text-xs text-slate-950 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all text-left"
            />
          </div>
          <button
            id="btn-search-trigger"
            type="submit"
            className="rounded-lg bg-slate-900 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-xs hover:bg-black transition-all cursor-pointer"
          >
            Cari Tiket
          </button>
        </form>

        <div className="mt-3 flex items-center space-x-2 text-[10.5px] text-slate-500 bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
          <span className="font-semibold text-emerald-600">Info Privasi:</span>
          <span className="leading-snug">
            Untuk melindungi data diri pengguna, daftar seluruh reservasi tidak ditampilkan secara terbuka. Anda harus memasukkan data secara lengkap dan tepat.
          </span>
        </div>
      </div>

      {/* Bookings Result Set List */}
      <div className="space-y-4">
        {!hasSearched ? (
          <div className="rounded-xl border border-dashed border-slate-205 bg-white p-12 text-center">
            <Lock className="mx-auto h-12 w-12 text-slate-300 stroke-1" />
            <h4 className="mt-4 text-[11px] font-bold uppercase tracking-widest text-slate-650">
              Dokumen Terkunci (Privacy-Protected)
            </h4>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              Silakan masukkan Kode Booking pemesanan Anda atau nomor WhatsApp secara lengkap pada bilah pencarian di atas untuk memuat riwayat / invoice digital Anda secara aman.
            </p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-250 bg-white p-12 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-amber-500/80 stroke-1 animate-bounce" />
            <h4 className="mt-4 text-[11px] font-bold uppercase tracking-widest text-slate-700">
              Hasil Tidak Ditemukan
            </h4>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
              Kami tidak menemukan pesanan dengan kata kunci tersebut. Demi privasi, pencarian mengharapkan kecocokan 100% tepat pada Kode Booking atau nomor WhatsApp. Silakan periksa kembali ketikan Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredBookings.map((b) => (
              <div
                id={`receipt-card-${b.id}`}
                key={b.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                {/* Receipt Card Header */}
                <div className="flex items-center justify-between bg-slate-50 px-5 py-4 border-b border-slate-200">
                  <div>
                    <span className="block font-mono text-[8.5px] uppercase tracking-widest text-slate-400 font-bold">
                      Kode Booking
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-800 uppercase selection:bg-emerald-100">
                      #{b.id}
                    </span>
                  </div>
                  {getStatusBadge(b.status)}
                </div>

                {/* Receipt Card Body */}
                <div className="p-5 space-y-3 text-xs text-slate-650">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-405 text-[10px] uppercase font-bold tracking-wider">Pemesan:</span>
                    <span className="font-bold text-slate-850">{b.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-405 text-[10px] uppercase font-bold tracking-wider">No. WhatsApp:</span>
                    <span className="font-mono font-bold text-slate-700">{b.phone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-405 text-[10px] uppercase font-bold tracking-wider">Pilihan Lapangan:</span>
                    <span className="font-bold text-emerald-700 uppercase tracking-wide">{b.fieldName}</span>
                  </div>
                  
                  {/* Grid Date & Time */}
                  <div className="grid grid-cols-2 gap-2 text-center bg-slate-50 border border-slate-150 rounded-lg p-2.5 my-2">
                    <div>
                      <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">TANGGAL RESERVASI</span>
                      <span className="font-mono text-xs font-extrabold text-slate-800 flex items-center justify-center space-x-1.5 mt-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span>{b.date}</span>
                      </span>
                    </div>
                    <div className="border-l border-slate-200">
                      <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">SLOT SESI</span>
                      <span className="font-mono text-xs font-extrabold text-emerald-705 flex items-center justify-center space-x-1.5 mt-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{b.timeSlot}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-dashed border-slate-200 pt-3">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Harga:</span>
                    <span className="font-mono text-xs sm:text-sm font-extrabold text-emerald-800">
                      {formatIDR(b.price)}
                    </span>
                  </div>
                </div>

                {/* Receipt Card Actions Footer */}
                <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex gap-2">
                  {b.status === 'pending' ? (
                    <button
                      id={`pay-now-${b.id}`}
                      onClick={() => onPayNow(b)}
                      className="flex-1 flex items-center justify-center space-x-1.5 rounded-lg bg-emerald-600 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-all cursor-pointer"
                    >
                      <span>Lanjutkan Bayar</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : b.status === 'paid' ? (
                    <a
                      id={`whatsapp-share-${b.id}`}
                      href={generateWhatsAppLink(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center space-x-1.5 rounded-lg bg-slate-900 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-black transition-all"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Kirim Tiket WhatsApp</span>
                    </a>
                  ) : (
                    <button 
                      disabled
                      className="flex-1 rounded-lg bg-slate-100 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-400 cursor-not-allowed"
                    >
                      Booking Hangus
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
