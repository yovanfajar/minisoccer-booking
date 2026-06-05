/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Field, WebSettings } from './types';

export const fieldsData: Field[] = [
  {
    id: 'lapangan-camponou',
    name: 'Camp Nou Arena',
    type: 'Sintetis Premium',
    priceDay: 300000,
    priceNight: 400000,
    description: 'Lapangan mini soccer dengan rumput sintetis premium bersertifikasi FIFA. Sistem drainase tingkat tinggi bebas genangan, dilengkapi lampu stadion LED super terang untuk kenyamanan bermain malam hari.',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'lapangan-sansiro',
    name: 'San Siro Stadium',
    type: 'Rumput Alami',
    priceDay: 250000,
    priceNight: 350000,
    description: 'Bagi Anda penikmat keindahan sepak bola klasik, lapangan ini menggunakan rumput alami hibrida kualitas terbaik yang dirawat secara berkala oleh ahli lapangan profesional.',
    imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6edd1d141d?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'lapangan-oldtrafford',
    name: 'Old Trafford Turf',
    type: 'Sintetis',
    priceDay: 280000,
    priceNight: 380000,
    description: 'Arena semi-indoor yang melindungi Anda dari teriknya cuaca siang hari maupun rintik hujan. Dilengkapi dengan tribun penonton yang nyaman dan mini-cafeteria di dekat lapangan.',
    imageUrl: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=800'
  }
];

export const timeSlots = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00',
  '22:00 - 23:00'
];

/**
 * Checks if a given time slot starts in the evening (isNight: starts on or after 17:00)
 */
export function isNightSlot(slot: string): boolean {
  const startHourStr = slot.split(':')[0];
  const startHour = parseInt(startHourStr, 10);
  return startHour >= 17;
}

/**
 * Format IDR currency
 */
export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

export const defaultWebSettings: WebSettings = {
  venueName: 'GreenTurf Arena Utama',
  brandName: 'GreenTurf Arena',
  brandSub: 'Booking System',
  address: 'Jl. Stadium Soccer No. 42, Kompleks Olahraga Utama, Jakarta Selatan.',
  operatingHours: '⚽ OPERASIONAL: 08:00 - 23:00 WIB',
  whatsappNumber: '6281234567890',
  promoHeadline: 'Main Nyaman, Booking Instant',
  promoDescription: 'Nikmati rumput sintetis berstandar internasional, lampu sorot malam ekstra terang, serta fasilitas ruang ganti dan kafe eksklusif hanya di GreenTurf Arena.',
  qrisNmid: 'ID1020261234',
  qrisHolderName: 'GREENTURF INDONESIA',
  qrisImageUrl: 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=600'
};
