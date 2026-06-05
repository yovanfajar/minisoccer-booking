/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

 import { 
  collection, 
  getDocs, 
  addDoc, 
  setDoc, 
  doc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, isFirebaseActive, handleFirestoreError, OperationType } from './firebase';
export { isFirebaseActive } from './firebase';
import { Booking, BookingStatus, SystemNotification, Field, WebSettings, AdminUser } from './types';
import { fieldsData, defaultWebSettings } from './data';

// Helper for local storage key names
const BOOKINGS_KEY = 'minisoccer_bookings';
const NOTIFICATIONS_KEY = 'minisoccer_notifications';
const FIELDS_KEY = 'minisoccer_fields';
const SETTINGS_KEY = 'minisoccer_settings';
const ADMINS_KEY = 'minisoccer_admins';

const defaultAdmins = (): AdminUser[] => [
  {
    id: 'admin-1',
    username: 'admin',
    pin: '1234',
    createdAt: new Date().toISOString()
  }
];


// Seed mock bookings initially if local storage is empty
const defaultBookings = (): Booking[] => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];
  
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().split('T')[0];

  return [
    {
      id: 'b-mock-1',
      name: 'Andi Pratama',
      phone: '081234567890',
      email: 'andi.pratama@gmail.com',
      fieldId: 'lapangan-camponou',
      fieldName: 'Camp Nou Arena',
      date: today,
      timeSlot: '19:00 - 20:00',
      price: 400000,
      status: 'paid',
      paymentMethod: 'QRIS',
      createdAt: new Date().toISOString()
    },
    {
      id: 'b-mock-2',
      name: 'Budi Santoso',
      phone: '081987654321',
      email: 'budi.santoso@yahoo.com',
      fieldId: 'lapangan-sansiro',
      fieldName: 'San Siro Stadium',
      date: today,
      timeSlot: '15:00 - 16:00',
      price: 250000,
      status: 'pending',
      paymentMethod: 'Transfer Mandiri',
      createdAt: new Date().toISOString()
    },
    {
      id: 'b-mock-3',
      name: 'Rian Wijaya',
      phone: '085712345678',
      email: 'rian.wijaya@outlook.com',
      fieldId: 'lapangan-oldtrafford',
      fieldName: 'Old Trafford Turf',
      date: tomorrow,
      timeSlot: '20:00 - 21:00',
      price: 380000,
      status: 'paid',
      paymentMethod: 'Virtual Account',
      createdAt: new Date().toISOString()
    },
    {
      id: 'b-mock-4',
      name: 'Yudi Lesmana',
      phone: '082199887766',
      email: 'yudi.l@gmail.com',
      fieldId: 'lapangan-camponou',
      fieldName: 'Camp Nou Arena',
      date: yesterday,
      timeSlot: '10:00 - 11:00',
      price: 300000,
      status: 'cancelled',
      paymentMethod: 'QRIS',
      createdAt: new Date().toISOString()
    }
  ];
};

const defaultNotifications = (): SystemNotification[] => [
  {
    id: 'notif-1',
    title: 'Booking Baru Sukses!',
    type: 'success',
    message: 'Booking an. Andi Pratama telah berhasil didaftarkan.',
    timestamp: new Date().toISOString(),
    isRead: false
  },
  {
    id: 'notif-2',
    title: 'Pembayaran QRIS Dikonfirmasi',
    type: 'payment',
    message: 'Pembayaran otomatis sebesar Rp 400.000 untuk booking b-mock-1 berhasil diverifikasi.',
    timestamp: new Date().toISOString(),
    isRead: false
  }
];

// Initialize localStorage contents
export function initializeLocalStorage() {
  if (!localStorage.getItem(BOOKINGS_KEY)) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(defaultBookings()));
  }
  if (!localStorage.getItem(NOTIFICATIONS_KEY)) {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(defaultNotifications()));
  }
  if (!localStorage.getItem(FIELDS_KEY)) {
    localStorage.setItem(FIELDS_KEY, JSON.stringify(fieldsData));
  }
  if (!localStorage.getItem(SETTINGS_KEY)) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultWebSettings));
  }
  if (!localStorage.getItem(ADMINS_KEY)) {
    localStorage.setItem(ADMINS_KEY, JSON.stringify(defaultAdmins()));
  }
}

// Fetch all bookings either from Firestore or LocalStorage
export async function getBookings(): Promise<Booking[]> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'bookings';
    try {
      const q = query(collection(db, colName), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const bookings: Booking[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        bookings.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || null
        } as Booking);
      });
      return bookings;
    } catch (err) {
      console.warn('Firestore failed. Falling back to localStorage.', err);
      // Log accurate errors if possible
      try {
        handleFirestoreError(err, OperationType.LIST, colName);
      } catch (e) {
        // Continue fallback
      }
    }
  }
  
  // Local storage fallback
  const list = localStorage.getItem(BOOKINGS_KEY);
  return list ? JSON.parse(list) : [];
}

// Fetch all fields either from Firestore or LocalStorage
export async function getFields(): Promise<Field[]> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'fields';
    try {
      const q = query(collection(db, colName));
      const snapshot = await getDocs(q);
      const fields: Field[] = [];
      snapshot.forEach((doc) => {
        fields.push({
          ...doc.data(),
          id: doc.id
        } as Field);
      });
      // Handle automatic seeding if list is empty
      if (fields.length === 0) {
        console.log('Seeding default fields to Firestore...');
        for (const f of fieldsData) {
          await setDoc(doc(db, colName, f.id), f);
          fields.push(f);
        }
      }
      return fields;
    } catch (err) {
      console.warn('Firestore fields fetch failed, falling back to localStorage.', err);
    }
  }
  
  const list = localStorage.getItem(FIELDS_KEY);
  return list ? JSON.parse(list) : fieldsData;
}

// Save field details (support both update and create)
export async function saveField(field: Field): Promise<void> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'fields';
    try {
      const docRef = doc(db, colName, field.id);
      await setDoc(docRef, field);
      console.log('Field saved to Firestore:', field.id);
    } catch (err) {
      console.warn('Firestore field save failed. Saving to local storage.', err);
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${colName}/${field.id}`);
      } catch (e) {}
    }
  }
  
  const list = localStorage.getItem(FIELDS_KEY);
  const fields: Field[] = list ? JSON.parse(list) : [...fieldsData];
  const idx = fields.findIndex(f => f.id === field.id);
  if (idx !== -1) {
    fields[idx] = field;
  } else {
    fields.push(field);
  }
  localStorage.setItem(FIELDS_KEY, JSON.stringify(fields));
  window.dispatchEvent(new Event('fields_updated'));
}

// Delete field
export async function deleteField(fieldId: string): Promise<void> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'fields';
    try {
      const { deleteDoc } = await import('firebase/firestore');
      const docRef = doc(db, colName, fieldId);
      await deleteDoc(docRef);
      console.log('Field deleted from Firestore:', fieldId);
    } catch (err) {
      console.warn('Firestore field delete failed. Deleting in local storage.', err);
      try {
        handleFirestoreError(err, OperationType.DELETE, `${colName}/${fieldId}`);
      } catch (e) {}
    }
  }
  
  const list = localStorage.getItem(FIELDS_KEY);
  if (list) {
    const fields: Field[] = JSON.parse(list);
    const filtered = fields.filter(f => f.id !== fieldId);
    localStorage.setItem(FIELDS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event('fields_updated'));
  }
}

// Fetch web settings
export async function getWebSettings(): Promise<WebSettings> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'settings';
    const docId = 'web_settings';
    try {
      const { getDoc } = await import('firebase/firestore');
      const docRef = doc(db, colName, docId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as WebSettings;
      } else {
        await setDoc(docRef, defaultWebSettings);
        return defaultWebSettings;
      }
    } catch (err) {
      console.warn('Firestore settings fetch failed, falling back to localStorage.', err);
    }
  }
  
  const settingsStr = localStorage.getItem(SETTINGS_KEY);
  return settingsStr ? JSON.parse(settingsStr) : defaultWebSettings;
}

// Save web settings
export async function saveWebSettings(settings: WebSettings): Promise<void> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'settings';
    const docId = 'web_settings';
    try {
      const docRef = doc(db, colName, docId);
      await setDoc(docRef, settings);
      console.log('Web settings saved to Firestore');
    } catch (err) {
      console.warn('Firestore settings save failed. Saving to local storage.', err);
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${colName}/${docId}`);
      } catch (e) {}
    }
  }
  
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event('web_settings_updated'));
}

// Create a new booking
export async function createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'status'> & { id?: string }): Promise<Booking> {
  initializeLocalStorage();
  const id = bookingData.id || `b-${Date.now()}`;
  const newBooking: Booking = {
    ...bookingData,
    id,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (isFirebaseActive && db) {
    const colName = 'bookings';
    try {
      const docRef = doc(db, colName, id);
      await setDoc(docRef, {
        ...newBooking,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log('Booking stored in Firestore!', id);
      return newBooking;
    } catch (err) {
      console.warn('Firestore write failed. Writing to local storage instead.', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, `${colName}/${id}`);
      } catch (e) {}
    }
  }

  // Local storage fallback
  const list = localStorage.getItem(BOOKINGS_KEY);
  const bookings: Booking[] = list ? JSON.parse(list) : [];
  bookings.unshift(newBooking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  
  // Add notification
  addNotification({
    title: 'Booking Baru',
    type: 'info',
    message: `Booking pending atas nama ${newBooking.name} (${newBooking.fieldName}) berhasil dibuat.`
  });

  return newBooking;
}

// Update booking status (confirm payment / cancel)
export async function updateBookingStatus(id: string, status: BookingStatus): Promise<boolean> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'bookings';
    try {
      const docRef = doc(db, colName, id);
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp()
      });
      console.log('Booking status updated in Firestore:', id, status);
      return true;
    } catch (err: any) {
      console.error('Firestore update status failed:', err);
      alert('Gagal memperbarui status di Firebase: ' + (err?.message || err) + '\nKode: ' + (err?.code || 'unknown'));
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${colName}/${id}`);
      } catch (e) {}
    }
  }

  // Local storage fallback
  const list = localStorage.getItem(BOOKINGS_KEY);
  if (list) {
    const bookings: Booking[] = JSON.parse(list);
    const index = bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      const oldStatus = bookings[index].status;
      bookings[index].status = status;
      bookings[index].updatedAt = new Date().toISOString();
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
      
      // Auto triggers notification message
      if (status === 'paid' && oldStatus !== 'paid') {
        addNotification({
          title: 'Pembayaran Dikonfirmasi!',
          type: 'payment',
          message: `Tiket otomatis aktif. Lapangan: ${bookings[index].fieldName}, Slot: ${bookings[index].timeSlot} an. ${bookings[index].name} dinyatakan LUNAS.`
        });
      } else if (status === 'cancelled') {
        addNotification({
          title: 'Booking Dibatalkan',
          type: 'warning',
          message: `Booking an. ${bookings[index].name} pada ${bookings[index].date} telah dibatalkan.`
        });
      }
      return true;
    }
  }
  return false;
}

// Save uploaded QRIS or other payment proof screenshot
export async function submitPaymentProof(id: string, paymentProofUrl: string): Promise<boolean> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'bookings';
    try {
      const docRef = doc(db, colName, id);
      await updateDoc(docRef, {
        paymentProofUrl,
        updatedAt: serverTimestamp()
      });
      console.log('Payment proof saved to Firestore for booking:', id);
      return true;
    } catch (err: any) {
      console.error('Firestore proof upload failed:', err);
      // Let's print a detailed alert format including error message and code
      alert('Gagal mengunggah ke Firebase: ' + (err?.message || err) + '\nKode: ' + (err?.code || 'unknown'));
      try {
        handleFirestoreError(err, OperationType.UPDATE, `${colName}/${id}`);
      } catch (e) {}
    }
  }

  const list = localStorage.getItem(BOOKINGS_KEY);
  if (list) {
    const bookings: Booking[] = JSON.parse(list);
    const index = bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      bookings[index].paymentProofUrl = paymentProofUrl;
      bookings[index].updatedAt = new Date().toISOString();
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
      
      // Emit notifications
      addNotification({
        title: 'Bukti Pembayaran Diunggah',
        type: 'payment',
        message: `Bukti transfer baru diunggah untuk booking ${id} an. ${bookings[index].name}. Silakan tinjau.`
      });
      return true;
    }
  }
  return false;
}

// Manage System Notifications
export function getNotifications(): SystemNotification[] {
  initializeLocalStorage();
  const list = localStorage.getItem(NOTIFICATIONS_KEY);
  return list ? JSON.parse(list) : [];
}

export function addNotification(notification: Omit<SystemNotification, 'id' | 'timestamp' | 'isRead'>): SystemNotification {
  initializeLocalStorage();
  const newNotif: SystemNotification = {
    ...notification,
    id: `notif-${Date.now()}`,
    timestamp: new Date().toISOString(),
    isRead: false
  };
  
  const list = localStorage.getItem(NOTIFICATIONS_KEY);
  const notifications: SystemNotification[] = list ? JSON.parse(list) : [];
  notifications.unshift(newNotif);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  
  // Custom event trigger for live UI updating
  window.dispatchEvent(new Event('system_notifications_updated'));
  
  return newNotif;
}

export function markAllNotificationsAsRead() {
  initializeLocalStorage();
  const list = localStorage.getItem(NOTIFICATIONS_KEY);
  if (list) {
    const notifications: SystemNotification[] = JSON.parse(list);
    notifications.forEach(n => n.isRead = true);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    window.dispatchEvent(new Event('system_notifications_updated'));
  }
}

export function clearNotifications() {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([]));
  window.dispatchEvent(new Event('system_notifications_updated'));
}

// Generate Whatsapp text template and launch link
export function generateWhatsAppLink(booking: Booking): string {
  const domain = "https://api.whatsapp.com/send";
  
  const settingsStr = localStorage.getItem(SETTINGS_KEY);
  const settings: WebSettings = settingsStr ? JSON.parse(settingsStr) : defaultWebSettings;
  const num = settings.whatsappNumber || "6281234567890";
  
  const statusEmoji = booking.status === 'paid' ? '✅ LUNAS' : booking.status === 'cancelled' ? '❌ DIBATALKAN' : '⏳ MENUNGGU PEMBAYARAN';
  
  const message = `*KONFIRMASI BOOKING MINI SOCCER*\n` +
                  `---------------------------------\n` +
                  `*Kode Booking:* ${booking.id}\n` +
                  `*Nama Pemesan:* ${booking.name}\n` +
                  `*No. WhatsApp:* ${booking.phone}\n` +
                  `*Layanan:* ${booking.fieldName}\n` +
                  `*Tanggal:* ${booking.date}\n` +
                  `*Waktu Slot:* ${booking.timeSlot}\n` +
                  `*Status:* ${statusEmoji}\n` +
                  `*Metode Bayar:* ${booking.paymentMethod || 'Belum dipilih'}\n` +
                  `---------------------------------\n` +
                  `*Total Pembayaran:* Rp ${booking.price.toLocaleString('id-ID')}\n\n` +
                  `Mohon simpan kode booking ini untuk konfirmasi saat penukaran gelang masuk arena. Terima kasih!`;
                  
  return `${domain}?phone=${num}&text=${encodeURIComponent(message)}`;
}

// Fetch registered admins
export async function getAdmins(): Promise<AdminUser[]> {
  initializeLocalStorage();
  
  if (isFirebaseActive && db) {
    const colName = 'admins';
    try {
      const q = query(collection(db, colName));
      const snapshot = await getDocs(q);
      const list: AdminUser[] = [];
      snapshot.forEach((doc) => {
        list.push({
          ...doc.data(),
          id: doc.id
        } as AdminUser);
      });
      if (list.length === 0) {
        // Seed default admin in Firestore
        for (const adm of defaultAdmins()) {
          await setDoc(doc(db, colName, adm.id), adm);
          list.push(adm);
        }
      }
      return list;
    } catch (e) {
      console.warn('Firestore admins fetch failed, falling back to localStorage.', e);
    }
  }
  
  const str = localStorage.getItem(ADMINS_KEY);
  return str ? JSON.parse(str) : defaultAdmins();
}

// Register a new admin
export async function registerAdmin(username: string, pin: string): Promise<AdminUser> {
  initializeLocalStorage();
  
  // Validate that username does not exist
  const admins = await getAdmins();
  const exists = admins.some(a => a.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    throw new Error('Username admin ini sudah terdaftar.');
  }
  
  const id = `admin-${Date.now()}`;
  const newAdmin: AdminUser = {
    id,
    username,
    pin,
    createdAt: new Date().toISOString()
  };
  
  if (isFirebaseActive && db) {
    const colName = 'admins';
    try {
      await setDoc(doc(db, colName, id), newAdmin);
      console.log('Registered admin saved to Firestore:', id);
    } catch (e) {
      console.warn('Firestore admin register failed, saving to localStorage.', e);
    }
  }
  
  // Also save to localStorage always as fallback / sync
  const list = localStorage.getItem(ADMINS_KEY);
  const currentList: AdminUser[] = list ? JSON.parse(list) : defaultAdmins();
  currentList.push(newAdmin);
  localStorage.setItem(ADMINS_KEY, JSON.stringify(currentList));
  
  // Dispatch event so live listeners can update if needed
  window.dispatchEvent(new Event('admins_updated'));
  
  return newAdmin;
}

