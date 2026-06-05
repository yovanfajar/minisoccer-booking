/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Field, Booking, WebSettings } from './types';
import { fieldsData, defaultWebSettings } from './data';
import { getBookings, createBooking, isFirebaseActive, getFields, getWebSettings, getAdmins, registerAdmin } from './store';
import Header from './components/Header';
import FieldSelection from './components/FieldSelection';
import SlotPicker from './components/SlotPicker';
import BookingForm from './components/BookingForm';
import PaymentModal from './components/PaymentModal';
import MyBookings from './components/MyBookings';
import AdminDashboard from './components/AdminDashboard';
import { 
  Trophy, 
  MapPin, 
  Sparkles, 
  Lock, 
  Eye, 
  AlertCircle,
  X,
  CreditCard,
  Info,
  Shield,
  LogOut,
  ArrowLeft,
  UserPlus,
  Key
} from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState('booking');
  const [fields, setFields] = useState<Field[]>(fieldsData);
  const [webSettings, setWebSettings] = useState<WebSettings>(defaultWebSettings);
  const [selectedField, setSelectedField] = useState<Field>(fieldsData[0]);
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Modal controls
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activePaymentBooking, setActivePaymentBooking] = useState<Booking | null>(null);
  
  // Standalone tab view checks
  const [isAdminView, setIsAdminView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === 'true' || window.location.hash === '#admin';
  });

  // Admin credentials controls session
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem('admin_verified') === 'true';
  });
  const [showAdminRedirectModal, setShowAdminRedirectModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // States untuk Registrasi Admin Baru
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerPin, setRegisterPin] = useState('');
  const [registerConfirmPin, setRegisterConfirmPin] = useState('');
  const [loginUsername, setLoginUsername] = useState('admin');

  // Toast confirmation alerts
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch bookings whenever refresh changes
  useEffect(() => {
    const fetchAll = async () => {
      const data = await getBookings();
      setBookings(data);
    };
    fetchAll();
  }, [refreshCounter]);

  const loadDynamicContent = async () => {
    try {
      const fList = await getFields();
      if (fList && fList.length > 0) {
        setFields(fList);
        
        // Keep selected field synchronized
        const found = fList.find(f => f.id === selectedField?.id);
        if (found) {
          setSelectedField(found);
        } else {
          setSelectedField(fList[0]);
        }
      }
      const wSet = await getWebSettings();
      if (wSet) {
        setWebSettings(wSet);
      }
    } catch (e) {
      console.warn('Dynamic load failed', e);
    }
  };

  useEffect(() => {
    loadDynamicContent();
    
    // Auto admin query login check
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true' || window.location.hash === '#admin') {
      setIsAdminView(true);
    }

    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminView(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    window.addEventListener('fields_updated', loadDynamicContent);
    window.addEventListener('web_settings_updated', loadDynamicContent);
    return () => {
      window.removeEventListener('fields_updated', loadDynamicContent);
      window.removeEventListener('web_settings_updated', loadDynamicContent);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [selectedField?.id]);

  const handleUpdateBookings = () => {
    setRefreshCounter(prev => prev + 1);
  };

  // Standard checkout flow
  const handleBookingSubmit = async (userInfo: { name: string; phone: string; email: string; paymentMethod: string }) => {
    if (!selectedSlot) return;

    // Calculate slot rates
    const isNight = parseFloat(selectedSlot.split(':')[0]) >= 17;
    const finalPrice = isNight ? selectedField.priceNight : selectedField.priceDay;

    const newBooking = await createBooking({
      name: userInfo.name,
      phone: userInfo.phone,
      email: userInfo.email,
      fieldId: selectedField.id,
      fieldName: selectedField.name,
      date: selectedDate,
      timeSlot: selectedSlot,
      price: finalPrice,
      paymentMethod: userInfo.paymentMethod
    });

    if (newBooking) {
      handleUpdateBookings();
      setActivePaymentBooking(newBooking);
      setShowPaymentModal(true);
    }
  };

  const handlePaymentSuccess = async (bookingId: string) => {
    // Call simulated confirm (we update status in the store helper)
    const { updateBookingStatus } = await import('./store');
    await updateBookingStatus(bookingId, 'paid');
    
    // Cleanup active structures
    setShowPaymentModal(false);
    setActivePaymentBooking(null);
    handleUpdateBookings();
    
    // Set custom success toast alert
    setToastMessage(`Transaksi Sukses! Sesi Lapangan an. ${selectedField.name} berhasil diamankan.`);
    setShowSuccessToast(true);
    
    // Reset inputs
    setSelectedSlot(null);
    
    // Push tab to 'my-bookings' so user can see receipt instantly
    setCurrentTab('my-bookings');
    
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 5000);
  };

  const handleProofSubmitted = (bookingId: string) => {
    // Cleanup active structures
    setShowPaymentModal(false);
    setActivePaymentBooking(null);
    handleUpdateBookings();
    
    // Set custom success toast alert
    setToastMessage(`Bukti Pembayaran Berhasil Dikirim! Admin akan segera memverifikasi pesanan Anda.`);
    setShowSuccessToast(true);
    
    // Reset slot selection and return to homepage/booking tab
    setSelectedSlot(null);
    setCurrentTab('booking');
    
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 5000);
  };

  const handleAdminVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const admins = await getAdmins();
      const matched = admins.find(
        (a) => a.username.toLowerCase() === loginUsername.toLowerCase() && a.pin === adminPin
      );

      if (matched) {
        setIsAdmin(true);
        sessionStorage.setItem('admin_verified', 'true');
        setAdminPin('');
        
        // Notify
        setToastMessage(`Selamat Datang, ${matched.username}! Login Admin Berhasil.`);
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 3000);
      } else {
        setLoginError('Username atau PIN Akses salah. Periksa kembali kredensial Anda.');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Gagal memverifikasi login admin.');
    }
  };

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!registerUsername.trim()) {
      setLoginError('Username tidak boleh kosong.');
      return;
    }
    if (registerPin.length < 4) {
      setLoginError('PIN Akses minimal harus terdiri dari 4 digit.');
      return;
    }
    if (registerPin !== registerConfirmPin) {
      setLoginError('Konfirmasi PIN tidak cocok dengan PIN utama.');
      return;
    }

    try {
      const newUser = await registerAdmin(registerUsername.trim(), registerPin);
      
      // Notify
      setToastMessage(`Admin baru "${newUser.username}" berhasil terdaftar!`);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 5000);

      // Succeeded, clear register states and toggle back to login screen
      setRegisterUsername('');
      setRegisterPin('');
      setRegisterConfirmPin('');
      setLoginUsername(newUser.username);
      setIsRegisterMode(false);
    } catch (err: any) {
      setLoginError(err.message || 'Gagal mendaftarkan admin baru.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('admin_verified');
    window.location.href = window.location.origin;
  };

  // Split visual layouts for separate tabs
  if (isAdminView) {
    return (
      <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col justify-between">
        
        {/* Toast confirmation alerts */}
        {showSuccessToast && (
          <div 
            id="system-floating-toast"
            className="fixed bottom-6 right-6 z-55 max-w-md rounded-lg bg-slate-900 border border-slate-800 p-4 text-white shadow-xl flex items-start space-x-3.5 animate-fade-in"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5.5 w-5.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Status Berhasil</h4>
              <p className="font-mono text-[11px] text-slate-300 mt-1 leading-relaxed">{toastMessage}</p>
            </div>
            <button 
              onClick={() => setShowSuccessToast(false)} 
              className="text-slate-500 hover:text-white transition-all font-sans text-sm focus:outline-none cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {!isAdmin ? (
          /* Secure Dark Screen Verification PIN Admin */
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800/80 p-8 shadow-2xl animate-fade-in">
              <div className="flex flex-col items-center text-center space-y-4 mb-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/10 animate-[pulse_3s_infinite]">
                  <Shield className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">
                    {isRegisterMode ? 'Registrasi Admin Baru' : 'Panel Kontrol Admin'}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                    {isRegisterMode 
                      ? 'Daftarkan akun administrator baru untuk mengelola basis data GreenTurf Arena.' 
                      : 'Sesi aman terisolasi. Masukkan identitas admin untuk mengakses basis data.'}
                  </p>
                </div>
              </div>

              {loginError && (
                <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 mb-5 text-[10px] font-bold uppercase tracking-wide text-rose-450 leading-relaxed text-center">
                  ⚠️ {loginError}
                </div>
              )}

              {!isRegisterMode ? (
                /* LOGIN FORM */
                <form onSubmit={handleAdminVerify} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Username Admin
                    </label>
                    <input
                      type="text"
                      placeholder="Masukkan Username"
                      required
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-950 text-white font-sans text-xs focus:border-emerald-500 focus:outline-none transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      PIN Akses
                    </label>
                    <input
                      id="admin-pin-auth-field"
                      type="password"
                      placeholder="••••"
                      required
                      maxLength={6}
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-950 text-white font-mono text-center text-xl tracking-widest focus:border-emerald-500 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <button
                      id="btn-confirm-admin-auth"
                      type="submit"
                      className="w-full rounded-lg bg-emerald-600 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-md shadow-emerald-600/10 hover:bg-emerald-500 transition-all cursor-pointer text-center"
                    >
                      Masuk Workspace
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLoginError('');
                        setIsRegisterMode(true);
                      }}
                      className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-slate-450 hover:text-emerald-400 flex items-center justify-center gap-1.5 transition-colors py-2"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Registrasi Admin Baru</span>
                    </button>
                    
                    <a 
                      href="/" 
                      className="mt-1 text-center text-[10px] font-bold uppercase tracking-widest text-slate-550 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Kembali ke Beranda</span>
                    </a>
                  </div>
                </form>
              ) : (
                /* REGISTRATION FORM */
                <form onSubmit={handleAdminRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Username Baru
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: admin_utama"
                      required
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-950 text-white font-sans text-xs focus:border-emerald-500 focus:outline-none transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      PIN Akses Baru (Min. 4 Angka)
                    </label>
                    <input
                      type="password"
                      placeholder="••••"
                      required
                      maxLength={6}
                      value={registerPin}
                      onChange={(e) => setRegisterPin(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-950 text-white font-mono text-center text-xl tracking-widest focus:border-emerald-500 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Konfirmasi PIN Baru
                    </label>
                    <input
                      type="password"
                      placeholder="••••"
                      required
                      maxLength={6}
                      value={registerConfirmPin}
                      onChange={(e) => setRegisterConfirmPin(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-950 text-white font-mono text-center text-xl tracking-widest focus:border-emerald-500 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-emerald-600 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-md shadow-emerald-500/10 hover:bg-emerald-500 transition-all cursor-pointer text-center"
                    >
                      Daftar Sekarang
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLoginError('');
                        setIsRegisterMode(false);
                      }}
                      className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-slate-455 hover:text-white flex items-center justify-center gap-1.5 transition-colors py-2"
                    >
                      <span>Kembali ke Login</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Stand-alone Full Space Admin layout */
          <div className="flex-1 flex flex-col justify-between bg-slate-950 text-slate-100 min-h-screen">
            {/* Custom Admin Portal header */}
            <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur-md sticky top-0 z-40">
              <div className="mx-auto max-w-7xl px-4 sm:px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-black italic text-base border border-emerald-500/20 shadow-md">
                    GT
                  </div>
                  <div>
                    <h1 className="text-sm font-black uppercase tracking-widest text-white leading-none">
                      {webSettings.brandName || "GreenTurf"} <span className="text-emerald-500">Admin</span>
                    </h1>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-1 leading-none">
                      Panel Kontrol Administrasi
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex flex-col text-right font-sans">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Status: Online</span>
                    <span className="text-[9px] font-mono text-slate-400">{isFirebaseActive ? 'Firestore Active' : 'LocalStorage Mode'}</span>
                  </div>

                  <button
                    onClick={handleAdminLogout}
                    className="flex items-center gap-2 rounded-lg bg-rose-950 border border-rose-500/30 px-3.5 py-1.5 font-mono text-[10px] font-black tracking-widest uppercase text-rose-450 hover:bg-rose-900 hover:text-rose-200 transition-all cursor-pointer animate-fade-in"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </header>

            {/* Standalone Admin Main dashboard */}
            <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-8 py-8 w-full">
              <div className="bg-white rounded-xl border border-slate-250 p-6 shadow-xl text-slate-900">
                <AdminDashboard
                  onUpdateBookings={handleUpdateBookings}
                  triggerRefresh={refreshCounter}
                />
              </div>
            </main>
          </div>
        )}

        {/* Custom clean minimalist Admin footer */}
        <footer className="border-t border-slate-900/60 bg-slate-950/80 py-5 text-center text-[10px] uppercase font-mono tracking-wider text-slate-500">
          <p>© 2026 Admin Portal GreenTurf. All structural systems active.</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* Dynamic Floating Toast Alerts */}
      {showSuccessToast && (
        <div 
          id="system-floating-toast"
          className="fixed bottom-6 right-6 z-55 max-w-md rounded-lg bg-slate-900 border border-slate-800 p-4 text-white shadow-xl flex items-start space-x-3.5 animate-fade-in"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5.5 w-5.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Status Berhasil</h4>
            <p className="font-mono text-[11px] text-slate-300 mt-1 leading-relaxed">{toastMessage}</p>
          </div>
          <button 
            onClick={() => setShowSuccessToast(false)} 
            className="text-slate-500 hover:text-white transition-all font-sans text-sm focus:outline-none cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Global Navigation Header Component */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        setShowAdminRedirectModal={setShowAdminRedirectModal}
      />

      {/* Main Container Wrapper */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        
        {/* Banner Promo / Venue Info Row (Only visible on Booking tab) */}
        {currentTab === 'booking' && (
          <div className="relative overflow-hidden rounded-xl bg-slate-900 p-6 md:p-8 text-white mb-8 border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-800/40 via-slate-900 to-slate-900 pointer-events-none opacity-50"></div>
            
            <div className="relative space-y-3 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/20 px-3 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                <Trophy className="h-3 w-3" />
                <span>Arena Mini Soccer Unggulan #1</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                Main Nyaman, Booking <span className="text-emerald-500 italic font-extrabold">Instant</span>
              </h2>
              <p className="text-xs text-slate-400 max-w-lg leading-relaxed font-sans">
                Nikmati rumput sintetis berstandar internasional, lampu sorot malam ekstra terang, serta fasilitas ruang ganti dan kafe eksklusif hanya di GreenTurf Arena.
              </p>
            </div>

            {/* Core Address / Location Widget */}
            <div className="relative shrink-0 rounded-lg bg-slate-950 border border-slate-800 p-5 w-full md:w-auto font-sans text-xs flex flex-col justify-center">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-emerald-500 shrink-0" />
                <div>
                  <span className="block font-bold uppercase tracking-wider text-white text-[11px] mb-1">GreenTurf Arena Utama</span>
                  <p className="text-slate-400 leading-relaxed max-w-xs text-[11px]">
                    Jl. Stadium Soccer No. 42, Kompleks Olahraga Utama, Jakarta Selatan.
                  </p>
                </div>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-800/80 font-mono text-[10px] text-emerald-400 font-bold uppercase tracking-widest text-center">
                ⚽ OPERASIONAL: 08:00 - 23:00 WIB
              </p>
            </div>
          </div>
        )}

        {/* Tab Router Switch */}
        {currentTab === 'booking' ? (
          /* BOOKING SCREEN */
          <div className="space-y-8 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs animate-fade-in">
            {/* Steps Visual Segmented Geometric Indicators */}
            <div className="grid grid-cols-3 border border-slate-250 divide-x divide-slate-250 rounded-lg overflow-hidden max-w-md mx-auto text-center bg-slate-50/50">
              <div className="py-2.5">
                <span className="block text-[8px] font-bold text-emerald-600 uppercase tracking-widest">Langkah 1</span>
                <span className="block text-[10px] font-bold text-slate-800 uppercase tracking-wider">Pilih Arena</span>
              </div>
              <div className="py-2.5 bg-white select-none">
                <span className="block text-[8px] font-bold text-emerald-600 uppercase tracking-widest">Langkah 2</span>
                <span className="block text-[10px] font-bold text-slate-800 uppercase tracking-wider">Tentukan Jam</span>
              </div>
              <div className="py-2.5">
                <span className="block text-[8px] font-bold text-emerald-600 uppercase tracking-widest">Langkah 3</span>
                <span className="block text-[10px] font-bold text-slate-800 uppercase tracking-wider">Bayar & Main</span>
              </div>
            </div>
            
            {/* Stepper Step 1: Field Selection */}
            <FieldSelection 
              selectedField={selectedField}
              setSelectedField={setSelectedField}
              fields={fields}
            />

            {/* Stepper Step 2: Date and Hour Selection */}
            <SlotPicker
              selectedField={selectedField}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              bookings={bookings}
            />

            {/* Stepper Step 3: User Info Details Form (only render if slot selection has completed) */}
            {selectedSlot ? (
              <div className="border-t border-slate-250 pt-8 animate-fade-in">
                <BookingForm
                  selectedField={selectedField}
                  selectedDate={selectedDate}
                  selectedSlot={selectedSlot}
                  onSubmit={handleBookingSubmit}
                />
              </div>
            ) : (
              <div className="border-t border-dashed border-slate-250 py-10 text-center flex flex-col items-center justify-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-105 border border-slate-200 text-slate-500">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </div>
                <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">Pilih Slot Waktu terlebih dahulu</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Silakan tentukan salah satu dari slot jam operasional di atas agar form rincian pemesan dan pembayaran otomatis aktif.
                </p>
              </div>
            )}
          </div>
        ) : (
          /* CHECK RECIPIENTS TAB */
          <div className="space-y-6 animate-fade-in">
            <MyBookings 
              onPayNow={(b) => {
                setActivePaymentBooking(b);
                setShowPaymentModal(true);
              }}
              triggerRefresh={refreshCounter}
            />
          </div>
        )}
      </main>

      {/* Online Payment Simulator Popup Modal */}
      {showPaymentModal && activePaymentBooking && (
        <PaymentModal
          booking={activePaymentBooking}
          onPaymentSuccess={handlePaymentSuccess}
          onProofSubmitted={handleProofSubmitted}
          onClose={() => {
            setShowPaymentModal(false);
            setActivePaymentBooking(null);
          }}
        />
      )}

      {/* Admin Portal Redirect Modal */}
      {showAdminRedirectModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs font-sans animate-fade-in">
          <div className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl border border-slate-250">
            <button
              onClick={() => setShowAdminRedirectModal(false)}
              className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:text-slate-800 transition-all focus:outline-none cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="flex flex-col items-center text-center space-y-3 mb-6 animate-fade-in">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50/75 text-emerald-600 shadow-md">
                <Shield className="h-5.5 w-5.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900">Akses Portal Admin Terpisah</h3>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Untuk keamanan transaksional, panel kontrol admin dipisahkan sepenuhnya dari tampilan booking user dan dikelola di tab browser baru.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href="?admin=true"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowAdminRedirectModal(false)}
                className="flex items-center justify-center w-full rounded-lg bg-slate-900 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-sm hover:bg-black transition-all cursor-pointer text-center"
              >
                Buka Portal Admin (Tab Baru)
              </a>
              <button
                onClick={() => setShowAdminRedirectModal(false)}
                className="w-full text-center rounded-lg border border-slate-200 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              >
                Kembali ke Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Humble Footer info lines */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center font-sans text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 {webSettings.venueName || "GreenTurf Arena Utama"}. Seluruh hak cipta dilindungi.</p>
          <div className="flex space-x-4">
            <span className="flex items-center space-x-1">
              <span className={`inline-block h-2 w-2 rounded-full ${isFirebaseActive ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
              <span className="text-[10px] uppercase font-mono tracking-wider">
                Database: {isFirebaseActive ? 'Firestore Cloud Active' : 'LocalStorage Simulator'}
              </span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
