/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

 import React, { useState, useEffect } from 'react';
 import { Booking, Field, WebSettings, AdminUser } from '../types';
 import { 
   getBookings, 
   updateBookingStatus, 
   getFields, 
   saveField, 
   deleteField, 
   getWebSettings, 
   saveWebSettings,
   getAdmins
 } from '../store';
 import { formatIDR } from '../data';
 import { 
   Users, 
   DollarSign, 
   CheckCircle, 
   Trash2, 
   Search, 
   Filter, 
   Calendar, 
   Layers, 
   RefreshCcw, 
   AlertCircle,
   TrendingUp,
   Clock,
   Sliders,
   Plus,
   Edit,
   Save,
   MapPin,
   Check,
   Shield,
   Upload,
   Image,
   X
 } from 'lucide-react';
 
 interface AdminDashboardProps {
   onUpdateBookings: () => void;
   triggerRefresh: number;
 }
 
 export default function AdminDashboard({ onUpdateBookings, triggerRefresh }: AdminDashboardProps) {
   const [adminSubTab, setAdminSubTab] = useState<'bookings' | 'fields' | 'settings' | 'admins'>('bookings');
   
   const [bookings, setBookings] = useState<Booking[]>([]);
   const [fields, setFields] = useState<Field[]>([]);
   const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
   const [loading, setLoading] = useState(false);
   const [loadingFields, setLoadingFields] = useState(false);
   const [selectedProofImage, setSelectedProofImage] = useState<string | null>(null);
 
   // Search & Filter state
   const [searchTerm, setSearchTerm] = useState('');
   const [fieldFilter, setFieldFilter] = useState('all');
   const [statusFilter, setStatusFilter] = useState('all');
   const [dateFilter, setDateFilter] = useState('');
 
   // Field Form management
   const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
   const [isAddingField, setIsAddingField] = useState(false);
   const [isFieldImgUploading, setIsFieldImgUploading] = useState(false);
   const [fieldForm, setFieldForm] = useState<Field>({
     id: '',
     name: '',
     type: 'Sintetis',
     priceDay: 150000,
     priceNight: 200000,
     description: '',
     imageUrl: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800'
   });
 
   // Website Settings Form management
   const [settingsForm, setSettingsForm] = useState<WebSettings>({
     venueName: '',
     brandName: '',
     brandSub: '',
     address: '',
     operatingHours: '',
     whatsappNumber: '',
     promoHeadline: '',
     promoDescription: '',
     qrisNmid: '',
     qrisHolderName: '',
     qrisImageUrl: ''
   });
 
   const loadFieldsData = async () => {
     setLoadingFields(true);
     const list = await getFields();
     if (list) {
       setFields(list);
     }
     setLoadingFields(false);
   };
 
   const loadSettingsData = async () => {
     const sData = await getWebSettings();
     if (sData) {
       setSettingsForm({
         ...sData,
         qrisNmid: sData.qrisNmid || '',
         qrisHolderName: sData.qrisHolderName || '',
         qrisImageUrl: sData.qrisImageUrl || ''
       });
     }
   };
 
   const loadAdminsData = async () => {
     try {
       const list = await getAdmins();
       if (list) {
         setAdminsList(list);
       }
     } catch (e) {
       console.warn('Gagal membaca data admin', e);
     }
   };
 
   const loadData = async () => {
     setLoading(true);
     const bList = await getBookings();
     setBookings(bList);
     await Promise.all([loadFieldsData(), loadSettingsData(), loadAdminsData()]);
     setLoading(false);
   };
 
   useEffect(() => {
     loadData();
 
     const handleAdminsUpdate = () => {
       loadAdminsData();
     };
     window.addEventListener('admins_updated', handleAdminsUpdate);
     return () => {
       window.removeEventListener('admins_updated', handleAdminsUpdate);
     };
   }, [triggerRefresh]);
 
   // Handle direct actions
   const handleUpdateStatus = async (id: string, status: Booking['status']) => {
     const success = await updateBookingStatus(id, status);
     if (success) {
       loadData();
       onUpdateBookings();
     }
   };
 
   const handleClearAllBookings = () => {
     if (confirm('Apakah Anda yakin ingin mengosongkan seluruh database booking? Tindakan ini permanen.')) {
       localStorage.setItem('minisoccer_bookings', JSON.stringify([]));
       loadData();
       onUpdateBookings();
     }
   };
 
   const handleSeedMockData = () => {
     localStorage.removeItem('minisoccer_bookings');
     loadData();
     onUpdateBookings();
   };
 
   // Math metrics for charts/analytics
   const totalRevenue = bookings
     .filter(b => b.status === 'paid')
     .reduce((sum, b) => sum + b.price, 0);
 
   const pendingBookings = bookings.filter(b => b.status === 'pending').length;
   const paidBookings = bookings.filter(b => b.status === 'paid').length;
   const proofUploadedBookings = bookings.filter(b => b.status === 'pending' && b.paymentProofUrl).length;
 
   const getFulfillmentRate = () => {
     if (bookings.length === 0) return 0;
     const rate = (paidBookings / bookings.length) * 100;
     return Math.round(rate);
   };
 
   // Filter conditions
   const filteredList = bookings.filter(b => {
     const matchesSearch = 
       b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       b.phone.includes(searchTerm) ||
       b.id.toLowerCase().includes(searchTerm.toLowerCase());
       
     const matchesField = fieldFilter === 'all' || b.fieldId === fieldFilter;
     const matchesStatus = 
       statusFilter === 'all' || 
       (statusFilter === 'proof_uploaded' ? (!!b.paymentProofUrl && b.status === 'pending') : b.status === statusFilter);
     const matchesDate = !dateFilter || b.date === dateFilter;
 
     return matchesSearch && matchesField && matchesStatus && matchesDate;
   });
 
   // Field handlers
   const handleEditFieldClick = (field: Field) => {
     setEditingFieldId(field.id);
     setIsAddingField(false);
     setFieldForm({ ...field });
   };
 
   const handleAddFieldClick = () => {
     setIsAddingField(true);
     setEditingFieldId(null);
     setFieldForm({
       id: 'field_' + Math.random().toString(36).substr(2, 9),
       name: '',
       type: 'Sintetis Premium',
       priceDay: 150000,
       priceNight: 200000,
       description: 'Lapangan berkualitas standar profesional Indonesia, lengkap dengan jaring pengaman.',
       imageUrl: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800'
     });
   };
 
   const handleFieldImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (file) {
       setIsFieldImgUploading(true);
       const reader = new FileReader();
       reader.onloadend = () => {
         if (typeof reader.result === 'string') {
           const rawBase64 = reader.result;
           
           const img = window.document.createElement('img');
           img.src = rawBase64;
           img.onload = () => {
             try {
               const canvas = window.document.createElement('canvas');
               const MAX_WIDTH = 1000;
               const MAX_HEIGHT = 800;
               let width = img.width;
               let height = img.height;
 
               if (width > height) {
                 if (width > MAX_WIDTH) {
                   height = Math.round((height * MAX_WIDTH) / width);
                   width = MAX_WIDTH;
                 }
               } else {
                 if (height > MAX_HEIGHT) {
                   width = Math.round((width * MAX_HEIGHT) / height);
                   height = MAX_HEIGHT;
                 }
               }
 
               canvas.width = width;
               canvas.height = height;
 
               const ctx = canvas.getContext('2d');
               if (ctx) {
                 ctx.drawImage(img, 0, 0, width, height);
                 // Compress as JPEG format with 0.7 quality is extremely lightweight and fast
                 const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                 setFieldForm(prev => ({ ...prev, imageUrl: compressedDataUrl }));
                 console.log('Field image compressed successfully. Size:', Math.round(compressedDataUrl.length / 1024), 'KB');
               } else {
                 setFieldForm(prev => ({ ...prev, imageUrl: rawBase64 }));
               }
             } catch (err) {
               console.warn('Canvas field image compression failed:', err);
               setFieldForm(prev => ({ ...prev, imageUrl: rawBase64 }));
             } finally {
               setIsFieldImgUploading(false);
             }
           };
           img.onerror = () => {
             setFieldForm(prev => ({ ...prev, imageUrl: rawBase64 }));
             setIsFieldImgUploading(false);
           };
         } else {
           setIsFieldImgUploading(false);
         }
       };
       reader.onerror = () => {
         alert('Gagal membaca file gambar.');
         setIsFieldImgUploading(false);
       };
       reader.readAsDataURL(file);
     }
   };
 
   const handleSaveFieldSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!fieldForm.name || !fieldForm.id) {
       alert('Nama lapangan tidak boleh kosong!');
       return;
     }
     await saveField(fieldForm);
     setIsAddingField(false);
     setEditingFieldId(null);
     await loadFieldsData();
     onUpdateBookings();
   };
 
   const handleDeleteFieldClick = async (id: string) => {
     if (confirm('Apakah Anda yakin ingin menghapus lapangan ini?')) {
       await deleteField(id);
       await loadFieldsData();
       onUpdateBookings();
     }
   };
 
   // Settings handler
   const handleQrisImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (file) {
       if (file.size > 1.5 * 1024 * 1024) {
         alert('Ukuran file terlalu besar! Harap gunakan file gambar di bawah 1.5MB agar dapat disimpan dengan optimal.');
         return;
       }
       const reader = new FileReader();
       reader.onloadend = () => {
         if (typeof reader.result === 'string') {
           setSettingsForm((prev) => ({
             ...prev,
             qrisImageUrl: reader.result as string
           }));
         }
       };
       reader.readAsDataURL(file);
     }
   };
 
   const handleSettingsSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     await saveWebSettings(settingsForm);
     alert('Pengaturan konten website berhasil disimpan dan dipublikasikan!');
     onUpdateBookings();
   };
 
   return (
     <div className="space-y-6">
       
       {/* Sub menu tabs indicator layout */}
       <div className="flex border-b border-slate-200">
         <button
           onClick={() => setAdminSubTab('bookings')}
           className={`flex items-center space-x-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none cursor-pointer ${
             adminSubTab === 'bookings'
               ? 'border-slate-900 text-slate-900'
               : 'border-transparent text-slate-450 hover:text-slate-700'
           }`}
         >
           <Calendar className="h-4 w-4" />
           <span>Kelola Sesi Booking</span>
         </button>
         <button
           onClick={() => setAdminSubTab('fields')}
           className={`flex items-center space-x-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none cursor-pointer ${
             adminSubTab === 'fields'
               ? 'border-slate-900 text-slate-900'
               : 'border-transparent text-slate-450 hover:text-slate-700'
           }`}
         >
           <Layers className="h-4 w-4" />
           <span>Kelola Lapangan</span>
         </button>
         <button
           onClick={() => setAdminSubTab('settings')}
           className={`flex items-center space-x-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none cursor-pointer ${
             adminSubTab === 'settings'
               ? 'border-slate-900 text-slate-900'
               : 'border-transparent text-slate-450 hover:text-slate-700'
           }`}
         >
           <Sliders className="h-4 w-4" />
           <span>Pengaturan Konten Website</span>
         </button>
         <button
           onClick={() => setAdminSubTab('admins')}
           className={`flex items-center space-x-2 border-b-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all focus:outline-none cursor-pointer ${
             adminSubTab === 'admins'
               ? 'border-slate-900 text-slate-900'
               : 'border-transparent text-slate-450 hover:text-slate-700'
           }`}
         >
           <Shield className="h-4 w-4" />
           <span>Daftar Admin</span>
         </button>
       </div>
 
       {adminSubTab === 'bookings' && (
         <div className="space-y-6">
           {/* 4 Multi Metric Indicators top-cards */}
           <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
             {/* Metric 1 */}
             <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs flex items-center space-x-4">
               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-105 text-emerald-700">
                 <DollarSign className="h-5 w-5" />
               </div>
               <div>
                 <span className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">Total Pendapatan</span>
                 <span className="font-mono text-sm sm:text-base font-black text-slate-900 tracking-tight">
                   {formatIDR(totalRevenue)}
                 </span>
               </div>
             </div>
 
             {/* Metric 2 */}
             <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs flex items-center space-x-4">
               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 border border-slate-205 text-slate-705">
                 <Users className="h-5 w-5" />
               </div>
               <div>
                 <span className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">Total Reservasi</span>
                 <span className="font-mono text-sm sm:text-base font-black text-slate-900 tracking-tight">
                   {bookings.length} Sesi
                 </span>
               </div>
             </div>
 
             {/* Metric 3 */}
             <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs flex items-center space-x-4">
               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 border border-amber-205 text-amber-705">
                 <Clock className="h-5 w-5 animate-pulse" />
               </div>
               <div className="flex-1 min-w-0">
                 <span className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">Menunggu Bayar</span>
                 <span className="font-mono text-sm sm:text-base font-black text-amber-600 tracking-tight">
                   {pendingBookings} Sesi
                 </span>
                 {proofUploadedBookings > 0 && (
                   <span className="inline-flex items-center space-x-1 text-[8.5px] font-extrabold text-teal-700 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5 mt-1 animate-pulse">
                     <span className="h-1 w-1 rounded-full bg-teal-500"></span>
                     <span>{proofUploadedBookings} Upload Bukti</span>
                   </span>
                 )}
               </div>
             </div>
 
             {/* Metric 4 */}
             <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs flex items-center space-x-4">
               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-205 text-emerald-805">
                 <TrendingUp className="h-5 w-5" />
               </div>
               <div>
                 <span className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">Konfirmasi Rate</span>
                 <span className="font-mono text-sm sm:text-base font-black text-slate-900 tracking-tight">
                   {getFulfillmentRate()}%
                 </span>
               </div>
             </div>
           </div>
 
           {/* Analytics bento: Field popularity visualization */}
           <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
             {/* Left Bento: Field popularity bars */}
             <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
               <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2.5 mb-4">
                 Okupansi Lapangan Terpopuler
               </h3>
 
               <div className="space-y-4 text-xs">
                 {fields.map((f) => {
                   const count = bookings.filter(b => b.fieldId === f.id && b.status === 'paid').length;
                   const max = Math.max(...fields.map(v => bookings.filter(b => b.fieldId === v.id && b.status === 'paid').length), 1);
                   const percentage = Math.round((count / max) * 100);
 
                   return (
                     <div key={f.id} className="space-y-1.5 border border-slate-150 bg-slate-50/50 rounded-lg p-3.5">
                       <div className="flex justify-between items-center">
                         <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">{f.name}</span>
                         <span className="font-mono text-[10px] font-bold uppercase text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">{count} Selesai</span>
                       </div>
                       {/* Gauge bar */}
                       <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden mt-2">
                         <div 
                           className="h-full rounded-full bg-slate-900 transition-all duration-500"
                           style={{ width: `${percentage || 5}%` }}
                         ></div>
                       </div>
                     </div>
                   );
                 })}
               </div>
             </div>
 
             {/* Right Bento: Actions/Filters row & Data grid */}
             <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3">
                 <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800">
                   Daftar Kelola Sesi Booking
                 </h3>
                 
                 {/* Seed / database simulation helpers */}
                 <div className="flex items-center space-x-2">
                   <button
                     id="btn-admin-refresh"
                     onClick={loadData}
                     className="flex items-center space-x-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-[9px] uppercase tracking-widest font-bold text-teal-700 hover:bg-teal-100 active:scale-95 transition-all cursor-pointer"
                     title="Memuat ulang data terbaru dari database cloud"
                   >
                     <RefreshCcw className="h-3 w-3 text-teal-600" />
                     <span>Segarkan Data</span>
                   </button>
 
                   <button
                     id="btn-admin-reseed"
                     onClick={handleSeedMockData}
                     className="flex items-center space-x-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[9px] uppercase tracking-widest font-bold text-slate-600 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                     title="Mengembalikan data simulasi awal"
                   >
                     <RefreshCcw className="h-3 w-3 text-slate-400" />
                     <span>Reset Contoh</span>
                   </button>
                   
                   <button
                     id="btn-admin-clear"
                     onClick={handleClearAllBookings}
                     className="flex items-center space-x-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[9px] uppercase tracking-widest font-bold text-rose-700 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer"
                   >
                     <Trash2 className="h-3 w-3 text-rose-500" />
                     <span>Kosongkan DB</span>
                   </button>
                 </div>
               </div>
 
               {/* Filtering Controls Row */}
               <div className="grid grid-cols-2 gap-3 md:grid-cols-4 text-xs">
                 {/* Search */}
                 <div className="relative">
                   <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-slate-400" />
                   <input
                     id="admin-filter-search"
                     type="text"
                     placeholder="Cari nama/HP..."
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50/20 text-xs focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all text-left"
                   />
                 </div>
 
                 {/* Field Filter */}
                 <div className="relative">
                   <select
                     id="admin-filter-field"
                     value={fieldFilter}
                     onChange={(e) => setFieldFilter(e.target.value)}
                     className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50/20 text-[11px] text-slate-700 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all cursor-pointer mr-2.5"
                   >
                     <option value="all">Semua Lapangan</option>
                     {fields.map(f => (
                       <option key={f.id} value={f.id}>{f.name}</option>
                     ))}
                   </select>
                 </div>
 
                 {/* Status Filter */}
                 <div className="relative">
                   <select
                     id="admin-filter-status"
                     value={statusFilter}
                     onChange={(e) => setStatusFilter(e.target.value)}
                     className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50/20 text-[11px] text-slate-700 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all cursor-pointer"
                   >
                     <option value="all">Semua Status</option>
                     <option value="pending">Menunggu Bayar</option>
                     <option value="proof_uploaded">Butuh Verifikasi Bukti ({proofUploadedBookings})</option>
                     <option value="paid">Lunas</option>
                     <option value="cancelled">Batal</option>
                   </select>
                 </div>
 
                 {/* Date Picker Filter */}
                 <div className="relative">
                   <input
                     id="admin-filter-date"
                     type="date"
                     value={dateFilter}
                     onChange={(e) => setDateFilter(e.target.value)}
                     className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50/20 text-[11px] text-slate-700 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-900/5 transition-all cursor-pointer text-left"
                   />
                 </div>
               </div>
 
               {/* Bookings Table List */}
               <div className="overflow-x-auto rounded-lg border border-slate-200">
                 <table className="w-full text-left text-xs min-w-[700px]">
                   <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
                     <tr>
                       <th className="px-4 py-3 text-[10px]">Nama & ID</th>
                       <th className="px-4 py-3 text-[10px]">Lapangan / Tanggal</th>
                       <th className="px-4 py-3 text-[10px]">Waktu Sesi</th>
                       <th className="px-4 py-3 text-[10px]">Tarif</th>
                       <th className="px-4 py-3 text-[10px]">Status</th>
                       <th className="px-4 py-3 text-center text-[10px]">Kelola</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {filteredList.length === 0 ? (
                       <tr>
                         <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                           Tidak ada rekaman booking yang cocok dengan filter aktif.
                         </td>
                       </tr>
                     ) : (
                       filteredList.map((b) => (
                         <tr 
                           key={b.id} 
                           className={`transition-colors ${
                             b.status === 'pending' && b.paymentProofUrl 
                               ? 'bg-emerald-50/30 hover:bg-emerald-50/60 border-l-4 border-l-teal-500' 
                               : 'hover:bg-slate-50/80'
                           }`}
                         >
                           {/* Name Card */}
                           <td className="px-4 py-3.5">
                             <span className="block font-bold text-slate-800">{b.name}</span>
                             <span className="block text-[10px] text-slate-400 font-mono mt-0.5">WA: {b.phone}</span>
                             <span className="block text-[9px] text-slate-400 font-mono">#{b.id}</span>
                           </td>
 
                           {/* Field and Date */}
                           <td className="px-4 py-3.5">
                             <span className="block font-bold text-slate-800 uppercase text-[10px] tracking-wide">{b.fieldName}</span>
                             <span className="block text-[10px] text-slate-405 font-mono mt-0.5">{b.date}</span>
                           </td>
 
                           {/* Time Slot */}
                           <td className="px-4 py-3.5 font-mono font-bold text-slate-600 bg-slate-50/50">
                             {b.timeSlot}
                           </td>
 
                           {/* Price */}
                           <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                             {formatIDR(b.price)}
                           </td>
 
                           {/* Status badge */}
                           <td className="px-4 py-3.5">
                             <div className="flex flex-col items-start gap-1">
                               {b.status === 'paid' ? (
                                 <span className="inline-block rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-800">
                                   Lunas
                                 </span>
                               ) : b.status === 'cancelled' ? (
                                 <span className="inline-block rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 line-through">
                                   Batal
                                 </span>
                               ) : (
                                 <div className="space-y-1">
                                   <span className="inline-block rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                                     Pending
                                   </span>
                                   {b.paymentProofUrl && (
                                     <span className="block text-[8px] font-black uppercase text-teal-700 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5 animate-pulse tracking-wider">
                                       Butuh Verifikasi
                                     </span>
                                   )}
                                 </div>
                               )}
                               {b.paymentProofUrl && (
                                 <button
                                   type="button"
                                   onClick={() => setSelectedProofImage(b.paymentProofUrl || null)}
                                   className="flex items-center space-x-1.5 rounded bg-teal-600 border border-teal-700 text-white px-2 py-1 text-[8.5px] font-extrabold uppercase hover:bg-teal-700 active:bg-teal-800 transition-all cursor-pointer mt-1 font-sans shadow-md"
                                 >
                                   <Image className="h-3 w-3" />
                                   <span>Lihat Bukti</span>
                                 </button>
                               )}
                             </div>
                           </td>
 
                           {/* Quick action buttons */}
                           <td className="px-4 py-3.5 text-center">
                             <div className="flex items-center justify-center gap-1.5">
                               {b.status === 'pending' && (
                                 <button
                                   id={`admin-mark-paid-${b.id}`}
                                   onClick={() => handleUpdateStatus(b.id, 'paid')}
                                   className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white hover:bg-emerald-700 transition-all cursor-pointer shadow-sm"
                                   title="Tandai Lunas"
                                 >
                                   Selesai Bayar
                                 </button>
                               )}
                               
                               {b.status !== 'cancelled' && (
                                 <button
                                   id={`admin-mark-cancel-${b.id}`}
                                   onClick={() => handleUpdateStatus(b.id, 'cancelled')}
                                   className="rounded-lg border border-slate-202 bg-white px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 hover:border-rose-400 hover:text-rose-700 transition-all cursor-pointer"
                                   title="Batalkan Sesi"
                                 >
                                   Batal Sesi
                                 </button>
                               )}
 
                               {b.status === 'cancelled' && (
                                 <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 italic">Batal</span>
                               )}
                             </div>
                           </td>
                         </tr>
                       ))
                     )}
                   </tbody>
                 </table>
               </div>
             </div>
           </div>
         </div>
       )}
 
       {adminSubTab === 'fields' && (
         <div className="space-y-6">
           <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-xl">
             <div>
               <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">Kelola Daftar Arena Lapangan</h3>
               <p className="text-xs text-slate-450 mt-1">Gunakan panel ini untuk menambah, merubah, maupun menghapus lapangan sepakbola.</p>
             </div>
             
             {!isAddingField && !editingFieldId && (
               <button
                 onClick={handleAddFieldClick}
                 className="flex items-center space-x-2 rounded-lg bg-slate-900 hover:bg-black text-white px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
               >
                 <Plus className="h-4 w-4" />
                 <span>Tambah Lapangan</span>
               </button>
             )}
           </div>
 
           {/* Form Create/Edit Field inline */}
           {(isAddingField || editingFieldId) && (
             <form onSubmit={handleSaveFieldSubmit} className="bg-white border border-slate-200 p-6 rounded-xl space-y-4 animate-fade-in">
               <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b pb-2">
                 {isAddingField ? 'Tambah Lapangan Baru' : `Edit Lapangan ID: ${fieldForm.id}`}
               </h4>
 
               <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                 <div>
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nama Lapangan</label>
                   <input
                     type="text"
                     value={fieldForm.name}
                     onChange={(e) => setFieldForm({ ...fieldForm, name: e.target.value })}
                     required
                     placeholder="Nama lapangan (e.g. Lapangan Utama Ground-A)"
                     className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                   />
                 </div>
 
                 <div>
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Jenis Lapangan (Turf)</label>
                   <select
                     value={fieldForm.type}
                     onChange={(e) => setFieldForm({ ...fieldForm, type: e.target.value })}
                     className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                   >
                     <option value="Sintetis">Sintetis Standard</option>
                     <option value="Rumput Alami">Rumput Alami Berstandar FIFA</option>
                     <option value="Sintetis Premium">Rumput Sintetis Premium Monofilament</option>
                   </select>
                 </div>
 
                 <div>
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tarif Siang (Rp / Jam)</label>
                   <input
                     type="number"
                     value={fieldForm.priceDay}
                     onChange={(e) => setFieldForm({ ...fieldForm, priceDay: Number(e.target.value) })}
                     required
                     className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                   />
                 </div>
 
                 <div>
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tarif Malam + Lampu (Rp / Jam)</label>
                   <input
                     type="number"
                     value={fieldForm.priceNight}
                     onChange={(e) => setFieldForm({ ...fieldForm, priceNight: Number(e.target.value) })}
                     required
                     className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                   />
                 </div>
 
                 <div className="md:col-span-2 space-y-3">
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Foto / Gambar Lapangan</label>
                   
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     {/* Live Preview of the Field Image */}
                     <div className="md:col-span-1 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col justify-center items-center p-2 relative min-h-[140px] shadow-xs">
                       {fieldForm.imageUrl ? (
                         <>
                           <img 
                             src={fieldForm.imageUrl} 
                             alt="Pratinjau lapangan" 
                             className="w-full h-32 object-cover rounded-lg"
                             referrerPolicy="no-referrer"
                           />
                           <button
                             type="button"
                             onClick={() => setFieldForm({ ...fieldForm, imageUrl: '' })}
                             className="absolute top-3 right-3 bg-rose-600 hover:bg-rose-700 text-white p-1.5 rounded-full shadow-md transition-all cursor-pointer z-20"
                             title="Hapus Gambar"
                           >
                             <X className="h-3 border-none w-3" />
                           </button>
                         </>
                       ) : (
                         <div className="text-center p-4">
                           <Image className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                           <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Belum Ada Foto</span>
                         </div>
                       )}
                     </div>
 
                     {/* File Uploader */}
                     <div className="md:col-span-2 flex flex-col justify-between space-y-3">
                       <div className="relative border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/50 rounded-xl p-5 text-center transition-all cursor-pointer flex flex-col justify-center items-center h-full min-h-[140px]">
                         <input
                           type="file"
                           accept="image/*"
                           onChange={handleFieldImageChange}
                           className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                         />
                         {isFieldImgUploading ? (
                           <div className="space-y-2">
                             <RefreshCcw className="h-6 w-6 text-emerald-600 animate-spin mx-auto" />
                             <span className="block text-xs font-bold text-slate-600">Membaca file gambar...</span>
                           </div>
                         ) : (
                           <>
                             <Upload className="h-6 w-6 text-slate-400 mb-2" />
                             <span className="block text-xs font-bold text-slate-700">Pilih / Unggah Foto Lapangan</span>
                             <span className="block text-[10px] text-slate-400 mt-1 font-medium">Format Gambar JPG, PNG, WEBP (Maksimal 3 MB)</span>
                           </>
                         )}
                       </div>
                     </div>
                   </div>
 
                   {/* Manual URL entry fallback */}
                   <div>
                     <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Atau masukkan URL Gambar Web (Opsional)</label>
                     <input
                       type="url"
                       value={fieldForm.imageUrl}
                       onChange={(e) => setFieldForm({ ...fieldForm, imageUrl: e.target.value })}
                       placeholder="https://images.unsplash.com/photo-..."
                       className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                     />
                   </div>
                 </div>
 
                 <div className="md:col-span-2">
                   <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Deskripsi Arena</label>
                   <textarea
                     rows={3}
                     value={fieldForm.description}
                     onChange={(e) => setFieldForm({ ...fieldForm, description: e.target.value })}
                     required
                     placeholder="Deskripsikan kelebihan lapangan futsal / mini soccer ini, seperti kehalusan turf, tribun penonton, atau lampu lapangan."
                     className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:border-slate-900 focus:outline-none"
                   />
                 </div>
               </div>
 
               <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                 <button
                   type="button"
                   onClick={() => {
                     setIsAddingField(false);
                     setEditingFieldId(null);
                   }}
                   className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-50 cursor-pointer"
                 >
                   Batal
                 </button>
                 <button
                   type="submit"
                   className="flex items-center space-x-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                 >
                   <Save className="h-4 w-4" />
                   <span>Simpan Lapangan</span>
                 </button>
               </div>
             </form>
           )}
 
           {/* List existing Dynamic Fields */}
           {loadingFields ? (
             <div className="text-center py-10 text-slate-400 text-xs font-bold">Memuat data lapangan...</div>
           ) : (
             <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
               {fields.map((field) => (
                 <div key={field.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
                   <div className="relative h-44 bg-slate-100">
                     <img
                       src={field.imageUrl}
                       alt={field.name}
                       referrerPolicy="no-referrer"
                       className="w-full h-full object-cover"
                     />
                     <div className="absolute top-3 left-3 bg-slate-900/85 text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide rounded border border-white/10">
                       {field.type}
                     </div>
                   </div>
 
                   <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                     <div>
                       <h4 className="font-black text-slate-800 text-sm uppercase tracking-wide">{field.name}</h4>
                       <p className="text-xs text-slate-500 line-clamp-3 mt-1.5 leading-relaxed">{field.description}</p>
                     </div>
 
                     <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 grid grid-cols-2 gap-2 text-center text-[11px] font-mono font-bold mt-2">
                       <div>
                         <span className="block text-[8px] font-bold uppercase text-slate-400 tracking-wider">Siang (Before 17:00)</span>
                         <span className="text-slate-700">{formatIDR(field.priceDay)}/H</span>
                       </div>
                       <div className="border-l border-slate-200">
                         <span className="block text-[8px] font-bold uppercase text-slate-400 tracking-wider">Malam (From 17:00)</span>
                         <span className="text-emerald-750">{formatIDR(field.priceNight)}/H</span>
                       </div>
                     </div>
 
                     <div className="pt-3.5 border-t border-slate-100 flex items-center justify-end gap-1.5 mt-2">
                       <button
                         onClick={() => handleEditFieldClick(field)}
                         className="flex items-center space-x-1 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                       >
                         <Edit className="h-3 w-3 text-slate-400" />
                         <span>Edit</span>
                       </button>
                       
                       <button
                         onClick={() => handleDeleteFieldClick(field.id)}
                         className="flex items-center space-x-1 border border-rose-100 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer font-sans"
                       >
                         <Trash2 className="h-3 w-3 text-rose-450" />
                         <span>Hapus</span>
                       </button>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
           )}
         </div>
       )}
 
       {adminSubTab === 'settings' && (
         <form onSubmit={handleSettingsSubmit} className="bg-white border border-slate-200 p-6 rounded-xl space-y-6 animate-fade-in text-xs max-w-3xl">
           <div className="border-b border-slate-100 pb-3">
             <h3 className="text-sm font-bold uppercase tracking-wide text-slate-900">Kelola Informasi Utama Website</h3>
             <p className="text-xs text-slate-450 mt-1">Isi teks dan rincian kontak di bawah ini akan langsung menggantikan dan memperbaharui seluruh konten di website beranda secara langsung.</p>
           </div>
 
           <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
             <div>
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nama Arena Utama (Venue Name)</label>
               <input
                 type="text"
                 value={settingsForm.venueName}
                 onChange={(e) => setSettingsForm({ ...settingsForm, venueName: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-800"
               />
             </div>
 
             <div>
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nama Brand Kiri Atas (Brand Name)</label>
               <input
                 type="text"
                 value={settingsForm.brandName}
                 onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800"
               />
             </div>
 
             <div>
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Sub Brand Slogan (Kiri Atas)</label>
               <input
                 type="text"
                 value={settingsForm.brandSub}
                 onChange={(e) => setSettingsForm({ ...settingsForm, brandSub: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800"
               />
             </div>
 
             <div>
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Jam Operasional Lapangan</label>
               <input
                 type="text"
                 value={settingsForm.operatingHours}
                 onChange={(e) => setSettingsForm({ ...settingsForm, operatingHours: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800 font-mono text-[11px]"
               />
             </div>
 
             <div>
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nomor Whatsapp Hubungi / Konfirmasi WA (Format Internasional Tanpa +)</label>
               <input
                 type="text"
                 value={settingsForm.whatsappNumber}
                 onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                 required
                 placeholder="62812345678"
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800 font-mono"
               />
             </div>
 
             <div className="md:col-span-2">
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Headline Promo Spanduk</label>
               <input
                 type="text"
                 value={settingsForm.promoHeadline}
                 onChange={(e) => setSettingsForm({ ...settingsForm, promoHeadline: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800 font-bold"
               />
             </div>
 
             <div className="md:col-span-2">
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Alamat Arena Lengkap</label>
               <input
                 type="text"
                 value={settingsForm.address}
                 onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800"
               />
             </div>
 
             <div className="md:col-span-2">
               <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Deskripsi Promo Spanduk</label>
               <textarea
                 rows={3}
                 value={settingsForm.promoDescription}
                 onChange={(e) => setSettingsForm({ ...settingsForm, promoDescription: e.target.value })}
                 required
                 className="w-full rounded-lg border border-slate-200 p-3 focus:outline-none text-slate-800 leading-relaxed"
               />
             </div>
 
             {/* Konfigurasi QRIS Section */}
             <div className="md:col-span-2 border-t border-slate-100 pt-5 mt-2">
               <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">Konfigurasi Pembayaran QRIS</h4>
               <p className="text-[11px] text-slate-450 mb-4 font-sans leading-relaxed">Pengaturan QRIS yang digunakan oleh pelanggan saat melakukan checkout pembayaran otomatis di website.</p>
               
               <div className="grid grid-cols-1 gap-4 md:grid-cols-2 bg-slate-50 border border-slate-100 p-4 rounded-xl">
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nama Pemilik QRIS (Merchant / Holder Name)</label>
                   <input
                     type="text"
                     value={settingsForm.qrisHolderName}
                     onChange={(e) => setSettingsForm({ ...settingsForm, qrisHolderName: e.target.value })}
                     required
                     placeholder="Contoh: GREENTURF INDONESIA"
                     className="w-full rounded-lg border border-slate-200 bg-white p-3 focus:outline-none text-slate-800 font-bold"
                   />
                 </div>
 
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Kode NMID QRIS (Merchant ID)</label>
                   <input
                     type="text"
                     value={settingsForm.qrisNmid}
                     onChange={(e) => setSettingsForm({ ...settingsForm, qrisNmid: e.target.value })}
                     required
                     placeholder="Contoh: ID1020261234"
                     className="w-full rounded-lg border border-slate-200 bg-white p-3 focus:outline-none text-slate-800 font-mono"
                   />
                 </div>
 
                 <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                   <div className="md:col-span-2 space-y-3">
                     <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                       Upload Gambar QR Code QRIS Anda
                     </label>
                     <div className="relative border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white rounded-xl p-5 transition-all duration-200 group text-center flex flex-col items-center justify-center cursor-pointer">
                       <input
                         type="file"
                         accept="image/*"
                         onChange={handleQrisImageUpload}
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                       />
                       <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                         <Upload className="h-5 w-5" />
                       </div>
                       <p className="mt-2 text-xs font-bold text-slate-700">
                         Klik atau seret file gambar di sini
                       </p>
                       <p className="text-[10px] text-slate-400 mt-1">
                         Format PNG, JPG, atau JPEG (Maks. 1.5 MB)
                       </p>
                     </div>
 
                     <div className="space-y-1">
                       <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                         Atau Gunakan URL Gambar QRIS (Alternatif)
                       </label>
                       <input
                         type="url"
                         value={settingsForm.qrisImageUrl}
                         onChange={(e) => setSettingsForm({ ...settingsForm, qrisImageUrl: e.target.value })}
                         placeholder="https://images.unsplash.com/photo-..."
                         className="w-full rounded-lg border border-slate-200 bg-white p-3 focus:outline-none text-slate-800 text-xs"
                       />
                     </div>
                   </div>
 
                   <div className="flex flex-col items-center justify-center bg-slate-100/60 rounded-xl p-4 border border-slate-200/60">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                       Pratinjau Kode QR
                     </span>
                     <div className="relative bg-white p-2.5 rounded-lg border border-slate-200 h-32 w-32 flex items-center justify-center shadow-xs">
                       {settingsForm.qrisImageUrl ? (
                         <img
                           src={settingsForm.qrisImageUrl}
                           alt="Pratinjau QRIS"
                           referrerPolicy="no-referrer"
                           className="h-full w-full object-contain rounded"
                         />
                       ) : (
                         <div className="text-center text-slate-350 flex flex-col items-center justify-center">
                           <Image className="h-7 w-7 mb-1 stroke-1" />
                           <span className="text-[8px] font-bold uppercase tracking-widest leading-none">Default QR</span>
                         </div>
                       )}
                     </div>
                     {settingsForm.qrisImageUrl && (
                       <button
                         type="button"
                         onClick={() => setSettingsForm({ ...settingsForm, qrisImageUrl: '' })}
                         className="mt-2 text-[9px] font-bold uppercase tracking-widest text-rose-500 hover:text-rose-700 transition-colors"
                       >
                         Hapus Gambar
                       </button>
                     )}
                   </div>
                 </div>
               </div>
             </div>
           </div>
 
           <div className="flex justify-end pt-5 border-t border-slate-100">
             <button
               type="submit"
               className="flex items-center space-x-2 rounded-lg bg-slate-900 hover:bg-black text-white px-6 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
             >
               <Check className="h-4.5 w-4.5" />
               <span>Simpan & Terapkan Perubahan</span>
             </button>
           </div>
         </form>
       )}
 
       {adminSubTab === 'admins' && (
         <div className="space-y-6 animate-fade-in">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
             <div>
               <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                 Identitas Administrator Terdaftar
               </h2>
               <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                 Berikut adalah daftar administrator dengan akses penuh ke dalam panel kontrol dan basis data sistem.
               </p>
             </div>
           </div>
 
           <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
             <table className="w-full border-collapse text-left text-xs text-slate-600">
               <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b border-slate-200">
                 <tr>
                   <th className="px-6 py-4">ID Admin</th>
                   <th className="px-6 py-4">Username</th>
                   <th className="px-6 py-4">Metode Keamanan</th>
                   <th className="px-6 py-4">Tanggal Terdaftar</th>
                   <th className="px-6 py-4">Status Hak Akses</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {adminsList.map((admin) => (
                   <tr key={admin.id} className="hover:bg-slate-50/50 transition-colors">
                     <td className="px-6 py-4 font-mono text-[10px] font-bold text-slate-400">
                       {admin.id}
                     </td>
                     <td className="px-6 py-4 font-semibold text-slate-900">
                       {admin.username}
                     </td>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-600 font-semibold uppercase bg-emerald-50 px-2.5 py-1 rounded-md max-w-max border border-emerald-100">
                         <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                         <span>PIN TERVERIFIKASI (••••)</span>
                       </div>
                     </td>
                     <td className="px-6 py-4 font-mono text-slate-400 text-[11px]">
                       {new Date(admin.createdAt).toLocaleString('id-ID', {
                         year: 'numeric',
                         month: 'short',
                         day: 'numeric',
                         hour: '2-digit',
                         minute: '2-digit'
                       })}
                     </td>
                     <td className="px-6 py-4">
                       <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                         AKSES SISTEM AKTIF
                       </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         </div>
       )}
 
       {selectedProofImage && (
         <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs font-sans">
           <div className="relative w-full max-w-xl overflow-hidden rounded-xl bg-white border border-slate-300 shadow-2xl animate-fade-in p-6 flex flex-col items-center">
             <button
               onClick={() => setSelectedProofImage(null)}
               className="absolute top-4 right-4 rounded-lg bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 transition-all cursor-pointer"
             >
               <X className="h-4 w-4" />
             </button>
             <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-800 mb-4 flex items-center gap-1.5">
               <span>Bukti Transfer Pembayaran QRIS</span>
             </h4>
             <div className="w-full h-96 relative bg-slate-100 rounded-lg overflow-hidden border border-slate-201/80">
               <img
                 src={selectedProofImage}
                 alt="Bukti Transfer QRIS"
                 referrerPolicy="no-referrer"
                 className="h-full w-full object-contain"
               />
             </div>
             <button
               onClick={() => setSelectedProofImage(null)}
               className="mt-5 rounded-lg bg-slate-900 px-5 py-2 text-xs font-bold uppercase tracking-widest text-white hover:bg-black transition-all cursor-pointer"
             >
               Tutup Pratinjau
             </button>
           </div>
         </div>
       )}
     </div>
   );
 }
 