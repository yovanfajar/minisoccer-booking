/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

 import React, { useState, useEffect } from 'react';
 import { Booking, WebSettings } from '../types';
 import { formatIDR } from '../data';
 import { getWebSettings, generateWhatsAppLink, submitPaymentProof } from '../store';
 import { 
   X, 
   HelpCircle, 
   CheckCircle, 
   Copy, 
   Share2, 
   ArrowRight,
   ShieldAlert,
   Loader2,
   Lock,
   RefreshCw,
   Upload,
   Image,
   Check
 } from 'lucide-react';
 
 interface PaymentModalProps {
   booking: Booking;
   onPaymentSuccess: (bookingId: string) => void;
   onClose: () => void;
   onProofSubmitted?: (bookingId: string) => void;
 }
 
 export default function PaymentModal({
   booking,
   onPaymentSuccess,
   onClose,
   onProofSubmitted
 }: PaymentModalProps) {
   const [secondsLeft, setSecondsLeft] = useState(600); // 10 minutes QRIS timer
   const [isProcessing, setIsProcessing] = useState(false);
   const [isCopied, setIsCopied] = useState(false);
   const [activeTab, setActiveTab] = useState<'app' | 'atm'>('app');
   const [settings, setSettings] = useState<WebSettings | null>(null);
 
   const [proofImage, setProofImage] = useState<string | null>(booking.paymentProofUrl || null);
   const [isUploading, setIsUploading] = useState(false);
   const [isSuccessState, setIsSuccessState] = useState(false);
   const [showProofCustomPopup, setShowProofCustomPopup] = useState(false);
 
   useEffect(() => {
     getWebSettings().then((res) => {
       if (res) setSettings(res);
     });
   }, []);
 
   // Countdown clock ticker
   useEffect(() => {
     if (secondsLeft <= 0) return;
     const interval = setInterval(() => {
       setSecondsLeft((prev) => prev - 1);
     }, 1000);
     return () => clearInterval(interval);
   }, [secondsLeft]);
 
   const formatTime = (totalSeconds: number) => {
     const minutes = Math.floor(totalSeconds / 60);
     const seconds = totalSeconds % 60;
     return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
   };
 
   const handleCopyText = (text: string) => {
     navigator.clipboard.writeText(text);
     setIsCopied(true);
     setTimeout(() => setIsCopied(false), 2000);
   };
 
   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (file) {
       setIsUploading(true);
       const reader = new FileReader();
       reader.onloadend = () => {
         if (typeof reader.result === 'string') {
           const rawBase64 = reader.result;
           
           // Compress the image client-side before sending to Firestore
           // to ensure it stays well under the 1MB limit.
           const img = window.document.createElement('img');
           img.src = rawBase64;
           img.onload = () => {
             try {
               const canvas = window.document.createElement('canvas');
               const MAX_WIDTH = 800;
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
                 // Convert to compressed jpeg format (approx 0.65 quality is perfect for receipts and very lightweight ~40-80kb)
                 const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.65);
                 setProofImage(compressedDataUrl);
                 console.log('Payment proof image compressed successfully, target KB:', Math.round(compressedDataUrl.length / 1024));
               } else {
                 setProofImage(rawBase64);
               }
             } catch (err) {
               console.warn('Canvas resizing failed, falling back to original base64:', err);
               setProofImage(rawBase64);
             } finally {
               setIsUploading(false);
             }
           };
           img.onerror = () => {
             console.warn('Image fail to load, using rawBase64 instead');
             setProofImage(rawBase64);
             setIsUploading(false);
           };
         } else {
           setIsUploading(false);
         }
       };
       reader.onerror = () => {
         setIsUploading(false);
         alert('Gagal membaca gambar bukti pembayaran.');
       };
       reader.readAsDataURL(file);
     }
   };
 
   const handleUploadPaymentProof = async () => {
     if (!proofImage) {
       alert('Silakan pilih atau seret foto bukti transfer Anda terlebih dahulu!');
       return;
     }
     setIsProcessing(true);
     const success = await submitPaymentProof(booking.id, proofImage);
     setIsProcessing(false);
     if (success) {
       setShowProofCustomPopup(true);
     } else {
       alert('Terjadi kesalahan saat mengunggah bukti pembayaran.');
     }
   };
 
   const isQris = true; // Hardcoded to true to make payment QRIS only
 
   return (
     <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs font-sans">
       <div 
         id="payment-modal-container"
         className="relative w-full max-w-2xl overflow-hidden rounded-xl bg-white border border-slate-300 shadow-2xl animate-fade-in"
       >
         {showProofCustomPopup && (
           <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-8 text-center animate-fade-in font-sans">
             <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 mb-6 scale-up">
               <Check className="h-8 w-8 stroke-[3]" />
             </div>
             <h3 className="text-sm font-black text-white uppercase tracking-widest">
               BUKTI PEMBAYARAN DIKIRIM!
             </h3>
             <p className="mt-3 text-xs leading-relaxed text-slate-300 max-w-md font-medium">
               Bukti transfer QRIS Anda telah berhasil disimpan di dalam sistem basis data cloud kami secara aman. Admin lapangan akan memvalidasi pembayaran Anda dalam waktu 5-10 menit.
             </p>
             <div className="mt-8 w-full max-w-xs space-y-3">
               <button
                 type="button"
                 onClick={() => {
                   if (onProofSubmitted) {
                     onProofSubmitted(booking.id);
                   } else {
                     onClose();
                   }
                 }}
                 className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white py-3.5 text-center text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md select-none"
               >
                 Kembali ke Beranda Utama
               </button>
               <p className="text-[10px] text-slate-500">
                 Menghubungkan langsung dengan aman...
               </p>
             </div>
           </div>
         )}
 
         {/* Secure badge header */}
         <div className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
           <div className="flex items-center space-x-2">
             <Lock className="h-4 w-4 text-emerald-400" />
             <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-300">
               SISTEM GATEWAY PEMBAYARAN OTOMATIS
             </span>
           </div>
           <button 
             id="btn-close-payment"
             onClick={onClose} 
             className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white transition-all focus:outline-none cursor-pointer"
           >
             <X className="h-4 w-4" />
           </button>
         </div>
 
         <div className="grid grid-cols-1 md:grid-cols-12">
           {/* Left Column: QR / VA Details */}
           <div className="md:col-span-7 border-r border-slate-200 p-6">
             <div className="mb-4 flex items-center justify-between">
               <div>
                 <span className="block text-[9.5px] font-bold text-slate-400 uppercase tracking-widest">
                   Metode Pembayaran
                 </span>
                 <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide mt-1">
                   QRIS (Gopay/OVO/Dana)
                 </h4>
               </div>
               <div className="text-right">
                 <span className="block text-[8.5px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-1 rounded-md uppercase tracking-wider">
                   ⏱️ {formatTime(secondsLeft)} Sisa
                 </span>
               </div>
             </div>
 
             {/* QRIS Layout */}
             {isQris ? (
               <div className="space-y-4">
                 {/* SVG or Image Rendered QR CODE */}
                 <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                   <div className="relative flex h-52 w-52 items-center justify-center bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
                     {settings?.qrisImageUrl ? (
                       <img 
                         src={settings.qrisImageUrl} 
                         alt="QRIS Pembayaran" 
                         referrerPolicy="no-referrer"
                         className="h-full w-full object-contain rounded"
                       />
                     ) : (
                       <svg viewBox="0 0 100 100" className="h-full w-full text-slate-900">
                         {/* Quiet Zone and Outer QR squares */}
                         <path d="M5 5h25v25H5zm0 65h25v25H5zm65 0h25v25H70z" fill="none" stroke="currentColor" strokeWidth="6" />
                         <path d="M12 12h11v11H12zm0 65h11v11H12zm65 0h11v11H77zM45 5h10v10H45zm40 40h10v10H85z" fill="currentColor" />
                         {/* Randomized dummy QR pattern blocks representing micro soccer data */}
                         <path d="M40 20h5v15h-5zm10 5h5v5h-5zm0-20h15v5H50zm15 15h15v5H65zm10 10h5v10h-5zm-30 15h20v5H45zm-10 15h15v5H35zm30 10h10v5H65zm5-15h20v5H70zm-20 15h5v15h-5zm15-40h5v10h-5zm-5 25h10v5H55z" fill="currentColor" />
                         {/* Absolute center marker logo */}
                         <circle cx="50" cy="50" r="10" className="fill-emerald-600 stroke-white stroke-2" />
                         <circle cx="50" cy="50" r="4" className="fill-white" />
                       </svg>
                     )}
 
                     {/* Logo sticker inside QRIS */}
                     <span className="absolute bottom-1 right-2 font-mono text-[6px] font-bold tracking-tight text-slate-300">
                       IDR_QRIS
                     </span>
                   </div>
 
                   <div className="text-center mt-3">
                     <span className="block font-sans text-xs font-black text-slate-800 uppercase tracking-wide">
                       {settings?.qrisHolderName || 'GREENTURF INDONESIA'}
                     </span>
                     <span className="block font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                       NMID: {settings?.qrisNmid || 'ID1020261234'}
                     </span>
                   </div>
                 </div>
 
                 <div className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/10 p-3">
                   <span className="block text-[9.5px] font-bold text-emerald-800 uppercase tracking-widest font-sans">Petunjuk Pembayaran:</span>
                   <p className="mt-1 font-sans text-[10px] leading-relaxed text-slate-500">
                     Buka dompet digital Anda (GoPay, OVO, Dana, LinkAja, ShopeePay) atau Mobile Banking. Scan kode QR di atas, pastikan detail tagihan cocok, lalu konfirmasi pembayaran.
                   </p>
                 </div>
               </div>
             ) : (
               /* Virtual Account / Direct bank transfer Layout */
               <div className="space-y-4">
                 <div className="rounded-lg border border-slate-201 bg-slate-50/50 p-5">
                   <span className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-widest">
                     Nomor Rekening Virtual Account (VA)
                   </span>
 
                   <div className="mt-1.5 flex items-center justify-between">
                     <span className="font-mono text-base font-bold tracking-wider text-slate-900 select-all">
                       8088 12026 06030 1
                     </span>
                     <button
                       id="btn-copy-va"
                       onClick={() => handleCopyText('808812026060301')}
                       className="flex items-center space-x-1 rounded-lg border border-slate-205 bg-white px-2.5 py-1.5 font-sans text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:bg-slate-50 active:scale-95 transition-all focus:outline-none cursor-pointer"
                     >
                       <Copy className="h-3 w-3" />
                       <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                     </button>
                   </div>
 
                   <span className="mt-3 block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                     Atas Nama: <strong className="text-slate-700">GREENTURF INDONESIA</strong>
                   </span>
                 </div>
 
                 {/* Sub Tab Controls for multi inst */}
                 <div className="flex border-b border-slate-200">
                   <button
                     onClick={() => setActiveTab('app')}
                     className={`flex-1 pb-2 text-center text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
                       activeTab === 'app' ? 'border-b-2 border-slate-900 text-slate-900' : 'text-slate-400'
                     }`}
                   >
                     ATM / m-Banking
                   </button>
                   <button
                     onClick={() => setActiveTab('atm')}
                     className={`flex-1 pb-2 text-center text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
                       activeTab === 'atm' ? 'border-b-2 border-slate-900 text-slate-900' : 'text-slate-400'
                     }`}
                   >
                     Setor Tunai
                   </button>
                 </div>
 
                 <div className="min-h-[85px] text-[10px] leading-relaxed text-slate-500">
                   {activeTab === 'app' ? (
                     <ol className="list-decimal pl-4.5 space-y-1 font-medium">
                       <li>Masuk ke m-banking atau internet banking Anda.</li>
                       <li>Pilih m-Transfer &gt; <strong className="text-slate-700">Virtual Account</strong>.</li>
                       <li>Masukkan kode VA di atas, lalu klik konfirmasi.</li>
                       <li>Detail nominal tagihan otomatis muncul, masukkan PIN Anda.</li>
                     </ol>
                   ) : (
                     <ol className="list-decimal pl-4.5 space-y-1 font-medium">
                       <li>Kunjungi ATM terdekat atau teller cabang domisili Anda.</li>
                       <li>Pilih menu transfer bank terkait, masukkan rekening di atas.</li>
                       <li>Pastikan nominal harus tepat sebesar Rp {booking.price.toLocaleString('id-ID')}.</li>
                     </ol>
                   )}
                 </div>
               </div>
             )}
           </div>
 
           {/* Right Column: Order brief + Real Upload Receipt & WhatsApp routing */}
           <div className="md:col-span-5 bg-slate-50 p-6 flex flex-col justify-between">
             <div className="space-y-4">
               <div className="border-b border-slate-200 pb-3">
                 <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                   TAGIHAN PEMBAYARAN
                 </span>
                 <span className="font-mono text-base font-black text-emerald-850">
                   {formatIDR(booking.price)}
                 </span>
                 <span className="block mt-1 font-mono text-[9px] text-slate-400 uppercase tracking-wider font-bold">
                   Kode: <code className="text-slate-700 font-bold">{booking.id}</code>
                 </span>
               </div>
 
               {/* Booking specifications list */}
               <div className="text-xs space-y-2 text-slate-600 border-b border-slate-200 pb-3.5 font-medium">
                 <div className="flex justify-between">
                   <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Pemesan:</span>
                   <span className="font-bold text-slate-800 text-right">{booking.name}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">WhatsApp:</span>
                   <span className="font-bold text-slate-800 text-right">{booking.phone}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Arena:</span>
                   <span className="font-bold text-slate-800 text-right">{booking.fieldName}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Waktu:</span>
                   <span className="font-bold text-slate-800 text-right">{booking.date} <br/> ({booking.timeSlot})</span>
                 </div>
               </div>
             </div>
 
             {/* Bottom Actions based on success state */}
             {!isSuccessState ? (
               <div className="mt-6 space-y-4">
                 <div className="space-y-1.5">
                   <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                     Upload Foto Bukti Transfer
                   </span>
                   
                   {proofImage ? (
                     <div className="relative rounded-lg border border-emerald-300 bg-emerald-500/5 p-2 flex items-center space-x-3">
                       <div className="h-12 w-12 rounded bg-white border border-slate-200 overflow-hidden shrink-0">
                         <img 
                           src={proofImage} 
                           alt="Bukti Transfer" 
                           referrerPolicy="no-referrer"
                           className="h-full w-full object-cover"
                         />
                       </div>
                       <div className="flex-1 min-w-0">
                         <span className="block text-[9.5px] font-bold text-emerald-800 uppercase tracking-widest">
                           BUKTI DIPILIH
                         </span>
                         <button
                           type="button"
                           onClick={() => setProofImage(null)}
                           className="mt-0.5 text-[9px] font-bold text-rose-500 hover:text-rose-700 transition-colors uppercase tracking-wider"
                         >
                           Hapus & Ganti
                         </button>
                       </div>
                       <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                     </div>
                   ) : (
                     <div className="relative border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/5 rounded-lg p-4 text-center transition-all cursor-pointer">
                       <input
                         type="file"
                         accept="image/*"
                         onChange={handleFileChange}
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                       />
                       <Upload className="h-4 w-4 text-slate-400 mx-auto mb-1.5" />
                       <span className="block text-[10px] font-bold text-slate-700">
                         Pilih foto / screenshot bukti bayar
                       </span>
                       <span className="block text-[8px] text-slate-400 mt-0.5 font-medium">
                         Format JPG, PNG (Maksimal 2 MB)
                       </span>
                     </div>
                   )}
                 </div>
 
                 <button
                   id="btn-upload-payment"
                   onClick={handleUploadPaymentProof}
                   disabled={isProcessing || isUploading || !proofImage}
                   className="w-full flex items-center justify-center space-x-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 text-center text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md"
                 >
                   {isProcessing ? (
                     <>
                       <Loader2 className="h-4 w-4 animate-spin" />
                       <span>Mengunggah Bukti...</span>
                     </>
                   ) : (
                     <>
                       <Check className="h-4 w-4" />
                       <span>Kirim Bukti Pembayaran</span>
                     </>
                   )}
                 </button>
 
                 <button
                   id="btn-cancel-payment-modal"
                   onClick={onClose}
                   className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                 >
                   Batal / Selesaikan Nanti
                 </button>
               </div>
             ) : (
               <div className="mt-6 space-y-4 animate-fade-in text-center bg-white border border-emerald-100 p-4 rounded-xl shadow-xs">
                 <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                   <Check className="h-5 w-5 stroke-[3]" />
                 </div>
                 <div>
                   <h5 className="text-xs font-black text-slate-850 uppercase tracking-wide">
                     BUKTI SUDAH TERKIRIM!
                   </h5>
                   <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500 font-medium">
                     Bukti transfer Anda telah disimpan di sistem. Admin akan memverifikasi pembayaran Anda secepatnya.
                   </p>
                 </div>
 
                 <div className="space-y-2 pt-2">
                   <a
                     href={`https://api.whatsapp.com/send?phone=${settings?.whatsappNumber || '6281234567890'}&text=${encodeURIComponent(
                       `*KONFIRMASI PEMBAYARAN QRIS (VERIFIKASI CONOU)*\n` +
                       `---------------------------------\n` +
                       `*Kode Booking:* ${booking.id}\n` +
                       `*Nama Pemesan:* ${booking.name}\n` +
                       `*Total Tagihan:* Rp ${booking.price.toLocaleString('id-ID')}\n` +
                       `---------------------------------\n` +
                       `Saya telah selesai masa tenggang melakukan transfer QRIS dan mengunggah foto bukti pembayaran. Mohon divalidasi booking saya. Terima kasih!`
                     )}`}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="w-full flex items-center justify-center space-x-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-center text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md"
                   >
                     <span>Konfirmasi via WhatsApp</span>
                   </a>
 
                   <button
                     onClick={onClose}
                     className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-slate-800 transition-all cursor-pointer pt-1"
                   >
                     Tutup Halaman
                   </button>
                 </div>
               </div>
             )}
           </div>
         </div>
       </div>
     </div>
   );
 }
 