'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { 
  Activity, Baby, Brain, MessageSquare, TrendingUp, 
  ArrowRight, ShieldCheck, ChevronDown, CheckCircle2, 
  Sparkles, Heart, Users, Star 
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "Bagaimana cara kerja perhitungan Z-Score WHO di platform ini?",
      a: "Setiap data berat badan (BB) dan tinggi/panjang badan (TB) yang diinput oleh Kader akan dihitung secara otomatis berdasarkan tabel standar antropometri WHO (Kemenkes). Sistem menggunakan interpolasi linear presisi tinggi untuk menghasilkan skor simpangan baku (Z-score) secara real-time."
    },
    {
      q: "Apakah layanan rekomendasi gizi Python AI aman dan ilmiah?",
      a: "Ya. Rekomendasi gizi diproses oleh microservice Python AI menggunakan metode matchmaking kemiripan (*similarity search*) dari dataset gizi terstruktur yang disesuaikan dengan status gizi (Normal, Kurang, Stunting, KEK, Anemia) dan kelompok umur balita/bumil."
    },
    {
      q: "Bagaimana orang tua mendapatkan notifikasi pemeriksaan?",
      a: "Begitu Kader menekan tombol 'Simpan & Hitung' pada dashboard pemeriksaan bulanan, server secara otomatis menjadwalkan pekerjaan latar belakang yang memanggil API WhatsApp Gateway. Orang tua akan menerima pesan ringkasan tumbuh kembang anak beserta tautan rekomendasi langsung di nomor WhatsApp mereka."
    },
    {
      q: "Apakah website ini ramah pengguna di ponsel?",
      a: "Sangat ramah. Seluruh antarmuka dirancang dengan pendekatan *mobile-first* menggunakan TailwindCSS. Kader dapat melakukan input data dengan mudah menggunakan tablet/HP langsung di lokasi posyandu, dan orang tua dapat memantau grafik perkembangan anak dengan nyaman."
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-teal-500 selection:text-white overflow-x-hidden">
      
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-teal-400/10 to-emerald-400/5 blur-3xl pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-indigo-400/10 to-teal-400/5 blur-3xl pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-zinc-200/50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-md shadow-teal-500/20">
                <Activity className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-zinc-950 bg-gradient-to-r from-teal-600 to-indigo-600 bg-clip-text text-transparent">
                  Posyandu Digital
                </h1>
                <p className="text-[9px] text-teal-600 font-bold tracking-widest uppercase">
                  Generasi Emas Indonesia
                </p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#fitur" className="text-sm font-semibold text-zinc-600 hover:text-teal-600 transition-colors">Fitur</a>
              <a href="#cara-kerja" className="text-sm font-semibold text-zinc-600 hover:text-teal-600 transition-colors">Cara Kerja</a>
              <a href="#faq" className="text-sm font-semibold text-zinc-600 hover:text-teal-600 transition-colors">FAQ</a>
            </nav>

            <div className="flex items-center gap-3">
              {token ? (
                <button
                  onClick={() => router.push('/dashboard')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:from-teal-600 hover:to-teal-700 font-bold text-xs rounded-xl shadow-lg shadow-teal-500/20 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  Buka Dashboard
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    onClick={() => router.push('/login')}
                    className="px-4 py-2.5 text-xs font-bold text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                  >
                    Masuk
                  </button>
                  <button
                    onClick={() => router.push('/register')}
                    className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-500/10 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    Daftar Akun
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-teal-50 border border-teal-200/50 rounded-full">
              <Sparkles className="h-4 w-4 text-teal-600" />
              <span className="text-xs font-bold text-teal-700 tracking-wide uppercase">
                Platform Posyandu Masa Kini
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-zinc-950 tracking-tight leading-[1.1]">
              Digitalisasi Layanan Kesehatan untuk{' '}
              <span className="bg-gradient-to-r from-teal-500 to-indigo-600 bg-clip-text text-transparent">
                Generasi Emas
              </span>
            </h1>

            <p className="text-md sm:text-lg text-zinc-600 font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Pantau tumbuh kembang balita dengan standar antropometri WHO (Kemenkes) secara otomatis, analisis gizi mandiri berbasis Python AI, serta dapatkan notifikasi WhatsApp instan langsung ke ponsel orang tua.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <button
                onClick={() => router.push(token ? '/dashboard' : '/register')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-teal-500/20 hover:shadow-teal-500/30 transition-all transform hover:-translate-y-1 cursor-pointer"
              >
                Mulai Sekarang
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#fitur"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white hover:bg-zinc-100/80 border border-zinc-200 text-zinc-700 font-extrabold text-sm rounded-2xl transition-all shadow-xs cursor-pointer"
              >
                Pelajari Fitur
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-zinc-200/60 max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-2xl font-black text-zinc-950">100%</p>
                <p className="text-xs text-zinc-500 font-bold">Akurat (Kemenkes)</p>
              </div>
              <div>
                <p className="text-2xl font-black text-zinc-950">1 Detik</p>
                <p className="text-xs text-zinc-500 font-bold">Kalkulasi Otomatis</p>
              </div>
              <div>
                <p className="text-2xl font-black text-zinc-950">AI</p>
                <p className="text-xs text-zinc-500 font-bold">Nutrisi & Gizi</p>
              </div>
            </div>
          </div>

          {/* Right Image/Graphic Column */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Main Premium Mockup Container */}
            <div className="relative w-full max-w-[400px] h-[480px] bg-gradient-to-tr from-teal-500/5 to-indigo-500/5 border border-zinc-200 rounded-[40px] p-6 shadow-2xl backdrop-blur-3xl overflow-hidden flex flex-col justify-between">
              
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-zinc-200/50">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-teal-500 text-white flex items-center justify-center font-bold">
                    <Baby className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-zinc-800">Caca</p>
                    <p className="text-[9px] text-zinc-400 font-semibold">27 Bulan • Perempuan</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-teal-100 text-teal-800 text-[9px] font-black rounded-full uppercase tracking-wider">
                  Normal
                </span>
              </div>

              {/* Middle Metrics list */}
              <div className="space-y-3 my-6">
                <div className="flex justify-between items-center p-3 bg-white rounded-2xl border border-zinc-100 shadow-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-bold text-zinc-500">Berat Badan</span>
                  </div>
                  <span className="text-xs font-black text-zinc-800">11.2 kg <span className="text-[9px] text-zinc-400 font-semibold">(Z-Score: -0.71)</span></span>
                </div>

                <div className="flex justify-between items-center p-3 bg-white rounded-2xl border border-zinc-100 shadow-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Activity className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-bold text-zinc-500">Tinggi Badan</span>
                  </div>
                  <span className="text-xs font-black text-zinc-800">87.0 cm <span className="text-[9px] text-zinc-400 font-semibold">(Z-Score: -0.49)</span></span>
                </div>
              </div>

              {/* AI Recommendation bubble */}
              <div className="p-4 bg-teal-50 border border-teal-100 rounded-3xl space-y-2 relative">
                <div className="flex items-center gap-1.5">
                  <Brain className="h-4 w-4 text-teal-600" />
                  <span className="text-[10px] font-black text-teal-800 uppercase tracking-wider">Rekomendasi Python AI</span>
                </div>
                <p className="text-[10px] text-teal-950 font-medium leading-relaxed">
                  "Berat badan anak perempuan normal. Dukung tumbuh kembangnya dengan mengajak aktif bermain di luar ruangan, batasi waktu menonton layar (screen time), dan pastikan istirahat tidur malam cukup."
                </p>
              </div>

              {/* Bottom WA message banner */}
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3">
                <MessageSquare className="h-4 w-4 text-emerald-600 shrink-0" />
                <p className="text-[9px] text-emerald-900 font-bold leading-tight">
                  Notifikasi WA sukses terkirim ke Ibu Caca!
                </p>
              </div>
            </div>

            {/* Overlapping small badge cards */}
            <div className="absolute top-8 left-[-20px] bg-white border border-zinc-200 p-4 rounded-2xl shadow-lg flex items-center gap-3 hidden sm:flex animate-bounce" style={{ animationDuration: '6s' }}>
              <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-black text-zinc-800">Antropometri Kemenkes</p>
                <p className="text-[9px] text-zinc-400 font-bold">100% Sesuai Standar</p>
              </div>
            </div>
            
            <div className="absolute bottom-8 right-[-20px] bg-white border border-zinc-200 p-4 rounded-2xl shadow-lg flex items-center gap-3 hidden sm:flex animate-bounce" style={{ animationDuration: '4s' }}>
              <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Heart className="h-4.5 w-4.5 text-rose-500" />
              </div>
              <div>
                <p className="text-xs font-black text-zinc-800">Kesehatan Bumil</p>
                <p className="text-[9px] text-zinc-400 font-bold">Deteksi Risiko KEK & Hb</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="py-24 bg-white border-y border-zinc-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center space-y-3 max-w-3xl mx-auto mb-20">
            <h2 className="text-xs font-black text-teal-600 uppercase tracking-widest">
              Fitur Unggulan
            </h2>
            <p className="text-3xl sm:text-4xl font-black text-zinc-950 tracking-tight">
              Mengapa Memilih Posyandu Digital?
            </p>
            <p className="text-sm sm:text-md text-zinc-500 font-medium">
              Kami menggabungkan akurasi medis standar pemerintah dengan teknologi otomatisasi terkini untuk mempercepat layanan posyandu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Feature 1 */}
            <div className="p-6 bg-zinc-50 border border-zinc-200/60 rounded-3xl space-y-4 hover:shadow-md hover:border-teal-500/20 transition-all group">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center transition-all group-hover:bg-teal-500 group-hover:text-white">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-md font-bold text-zinc-800">WHO Z-Score Engine</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Menghitung tinggi & berat badan menurut umur secara instan dengan interpolasi data Kemenkes demi hasil ukur yang presisi.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-zinc-50 border border-zinc-200/60 rounded-3xl space-y-4 hover:shadow-md hover:border-teal-500/20 transition-all group">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center transition-all group-hover:bg-teal-500 group-hover:text-white">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-md font-bold text-zinc-800">Python AI Gizi</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Rekomendasi pola asuh & asupan makanan bergizi yang disesuaikan secara personal dari server kecerdasan buatan lokal.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-zinc-50 border border-zinc-200/60 rounded-3xl space-y-4 hover:shadow-md hover:border-teal-500/20 transition-all group">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center transition-all group-hover:bg-teal-500 group-hover:text-white">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-md font-bold text-zinc-800">Pemberitahuan WA</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Pesan notifikasi langsung dikirim ke nomor WhatsApp orang tua begitu pengukuran disimpan oleh Kader di posyandu.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-zinc-50 border border-zinc-200/60 rounded-3xl space-y-4 hover:shadow-md hover:border-teal-500/20 transition-all group">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center transition-all group-hover:bg-teal-500 group-hover:text-white">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="text-md font-bold text-zinc-800">Kesehatan Bumil</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Mencatat & mengevaluasi risiko Kurang Energi Kronis (KEK) dari Lingkar Lengan Atas (LILA) dan kadar hemoglobin (Hb).
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="cara-kerja" className="py-24 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center space-y-3 max-w-3xl mx-auto mb-20">
            <h2 className="text-xs font-black text-teal-600 uppercase tracking-widest">
              Langkah Penggunaan
            </h2>
            <p className="text-3xl sm:text-4xl font-black text-zinc-950 tracking-tight">
              Alur Kerja Posyandu Digital
            </p>
            <p className="text-sm sm:text-md text-zinc-500 font-medium">
              Sistematisasi pencatatan sederhana dan cepat untuk meringankan beban kerja administrasi para Kader posyandu.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative">
            
            {/* Step 1 */}
            <div className="relative text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-white border border-zinc-200 text-teal-600 flex items-center justify-center mx-auto text-lg font-black shadow-xs">
                1
              </div>
              <h3 className="text-sm font-bold text-zinc-800">Ukur & Input Data</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Kader posyandu mengukur berat dan tinggi anak, lalu menginputnya ke form digital sederhana.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-white border border-zinc-200 text-teal-600 flex items-center justify-center mx-auto text-lg font-black shadow-xs">
                2
              </div>
              <h3 className="text-sm font-bold text-zinc-800">Proses Kalkulasi WHO</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Sistem menghitung Z-score WHO untuk mendapatkan status gizi (Normal, Kurang, Stunting) secara real-time.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-white border border-zinc-200 text-teal-600 flex items-center justify-center mx-auto text-lg font-black shadow-xs">
                3
              </div>
              <h3 className="text-sm font-bold text-zinc-800">Inference Rekomendasi AI</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Python AI mencocokkan status anak dengan dataset untuk merumuskan saran nutrisi terarah secara offline.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-white border border-zinc-200 text-teal-600 flex items-center justify-center mx-auto text-lg font-black shadow-xs">
                4
              </div>
              <h3 className="text-sm font-bold text-zinc-800">Notifikasi WA & Grafik</h3>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Orang tua menerima notifikasi ringkasan via WhatsApp dan memantau diagram tren di dashboard.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section id="faq" className="py-24 bg-white border-t border-zinc-200/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-xs font-black text-teal-600 uppercase tracking-widest">
              Tanya Jawab
            </h2>
            <p className="text-3xl font-black text-zinc-950 tracking-tight">
              Pertanyaan yang Sering Diajukan
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-50 border border-zinc-200/60 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-xs sm:text-sm text-zinc-800 hover:text-zinc-950 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform duration-300 ${
                    activeFaq === idx ? 'rotate-180 text-teal-600' : ''
                  }`} />
                </button>
                
                <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
                  activeFaq === idx ? 'max-h-40 border-t border-zinc-200/40' : 'max-h-0'
                }`}>
                  <p className="p-5 text-xs text-zinc-500 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CTA Banner Section */}
      <section className="py-20 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-r from-teal-500 via-teal-600 to-indigo-600 rounded-[32px] p-8 sm:p-12 lg:p-16 text-center space-y-6 text-white shadow-2xl overflow-hidden">
            
            {/* Glow blobs inside banner */}
            <div className="absolute top-[-50%] left-[-50%] w-[100%] h-[100%] rounded-full bg-white/5 blur-3xl pointer-events-none" />
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight max-w-3xl mx-auto">
              Siap Mewujudkan Posyandu yang Lebih Modern & Efisien?
            </h2>
            <p className="text-sm text-teal-100/90 font-medium max-w-2xl mx-auto leading-relaxed">
              Bergabunglah bersama ratusan kader posyandu lainnya dalam meningkatkan efisiensi pencatatan kesehatan balita demi tumbuh kembang generasi bangsa yang optimal.
            </p>
            <div className="pt-4">
              <button
                onClick={() => router.push(token ? '/dashboard' : '/register')}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-teal-700 font-extrabold text-sm rounded-2xl shadow-lg hover:bg-zinc-100 hover:shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                Mulai Daftar Sekarang
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-teal-500 text-white flex items-center justify-center font-bold">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-xs font-black text-zinc-950">Posyandu Digital</p>
              <p className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider">Pemantauan Tumbuh Kembang Anak</p>
            </div>
          </div>

          <p className="text-[11px] text-zinc-400 font-medium">
            &copy; {new Date().getFullYear()} Posyandu Digital. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

    </div>
  );
}
