# PROJECT CHARTER — Posyandu Digital

## 1. Nama Project
**Posyandu Digital** (working title — silakan diganti sesuai kebutuhan)

## 2. Latar Belakang
Posyandu (Pos Pelayanan Terpadu) mencatat data tumbuh kembang balita dan kesehatan ibu hamil (bumil) secara manual di buku KIA/KMS. Proses ini rawan hilang, sulit dipantau tren jangka panjang, dan orang tua tidak punya akses mudah ke riwayat data anak/dirinya sendiri.

## 3. Tujuan
- Digitalisasi pencatatan data pengukuran balita dan bumil oleh kader posyandu
- Memberi orang tua/bumil akses mandiri untuk memantau riwayat & tren kesehatan
- Menyediakan skor status gizi/kesehatan otomatis berdasarkan standar WHO
- Menyediakan rekomendasi berbasis AI yang mudah dipahami orang awam

## 4. Target Pengguna
| Peran | Kebutuhan Utama |
|---|---|
| Kader/Admin Posyandu | Input data pengukuran, kelola data anggota, lihat kasus berisiko |
| Orang Tua/Bumil | Lihat riwayat pengukuran, grafik pertumbuhan, skor & rekomendasi |

## 5. Ruang Lingkup (In-Scope)
- Manajemen data Posyandu, Kader, Balita, Bumil
- Pencatatan pengukuran berkala (BB, TB, LILA, lingkar kepala, Hb, tekanan darah)
- Perhitungan status gizi/kesehatan otomatis (Z-score WHO)
- Rekomendasi berbasis AI (LLM) dari hasil perhitungan
- Dashboard & grafik riwayat per individu
- Notifikasi jadwal posyandu berikutnya

## 6. Di Luar Ruang Lingkup (Out-of-Scope, Fase Awal)
- Integrasi dengan sistem Puskesmas/Dinas Kesehatan (SIMPUS, dsb.)
- Rekam medis lengkap di luar data posyandu
- Pembayaran/transaksi
- Aplikasi mobile native (fase awal: web responsive)

## 7. Kriteria Sukses
- Kader dapat mencatat 1 pengukuran dalam < 1 menit
- Orang tua dapat melihat status & rekomendasi tanpa perlu bantuan kader
- Status gizi/kesehatan dihitung otomatis sesuai standar WHO (tidak manual)
- Sistem dapat menangani banyak posyandu (multi-posyandu) sejak awal

## 8. Batasan & Prinsip
- Data kesehatan bersifat sensitif → akses berbasis peran wajib (role-based access)
- Perhitungan status gizi/kesehatan HARUS deterministik (standar WHO), bukan ditebak oleh AI
- AI (LLM) hanya digunakan untuk **narasi rekomendasi**, bukan untuk menentukan status medis
- Development mengikuti alur: **Domain → Database → API → Frontend**
