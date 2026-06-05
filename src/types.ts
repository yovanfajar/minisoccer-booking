/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Field {
  id: string;
  name: string;
  type: 'Sintetis' | 'Rumput Alami' | 'Sintetis Premium' | string;
  priceDay: number; // Price per hour (daytime, e.g., 08:00 - 17:00)
  priceNight: number; // Price per hour (nighttime, e.g., 17:00 - 23:00)
  description: string;
  imageUrl: string;
}

export interface WebSettings {
  venueName: string;
  brandName: string;
  brandSub: string;
  address: string;
  operatingHours: string;
  whatsappNumber: string; // WhatsApp destination
  promoHeadline: string;
  promoDescription: string;
  qrisNmid?: string;
  qrisHolderName?: string;
  qrisImageUrl?: string;
}

export type BookingStatus = 'pending' | 'paid' | 'cancelled';

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  fieldId: string;
  fieldName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00 - 10:00"
  price: number;
  status: BookingStatus;
  paymentMethod?: string;
  paymentProofUrl?: string;
  createdAt?: string | any;
  updatedAt?: string | any;
}

export interface FieldTimeSlot {
  time: string;
  isBooked: boolean;
  price: number;
}

export interface SystemNotification {
  id: string;
  title: string;
  type: 'success' | 'info' | 'warning' | 'payment';
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface AdminUser {
  id: string;
  username: string;
  pin: string;
  createdAt: string;
}

