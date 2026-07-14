# Posyandu Digital

**Posyandu Digital** adalah platform digital modern untuk mendukung pencatatan tumbuh kembang anak (balita) dan kesehatan ibu hamil (bumil). Sistem ini dilengkapi dengan perhitungan otomatis Z-Score standar pertumbuhan WHO (Kemenkes), analisis gizi mandiri berbasis **Python AI Microservice**, serta sistem notifikasi otomatis via **WhatsApp Gateway**.

---

## 🚀 Fitur Utama
1. **Perhitungan Z-Score WHO (Kemenkes)**: Perhitungan otomatis deterministik untuk status BB/U (Berat Badan menurut Umur) dan TB/U (Tinggi Badan menurut Umur) menggunakan interpolasi linear data Z-Score WHO.
2. **Dashboard Multi-Role**:
   - **Super Admin**: Mengelola data posyandu, kader, dan akses kontrol.
   - **Kader**: Mengelola pendaftaran balita/bumil, merekam data pengukuran bulanan, dan meninjau status perkembangan anak.
   - **Orang Tua**: Melihat diagram grafik perkembangan anak (menggunakan Recharts), riwayat lengkap pemeriksaan, dan rekomendasi gizi.
3. **Python AI Recommendation Engine**: Sistem kecerdasan lokal berbasis Python yang secara cerdas mencocokkan status gizi, usia, dan jenis kelamin dengan dataset rekomendasi gizi terstruktur.
4. **WhatsApp Notification Gateway**: Mengirimkan notifikasi pesan instan secara otomatis kepada orang tua begitu hasil pemeriksaan diinput dan rekomendasi AI selesai dihitung.

---

## 📁 Struktur Proyek
Sistem ini menggunakan arsitektur modular yang terbagi menjadi empat layanan utama:
* **`posyandu-api/`**: RESTful API berbasis **Laravel 11** & **Laravel Sanctum** (sebagai database coordinator, middleware auth, kalkulator Z-Score, dan dispatcher antrean).
* **`posyandu-web/`**: Dashboard interaktif berbasis **Next.js 14 (App Router)** & **TailwindCSS** (sebagai tampilan user/kader).
* **`wa-gateway/`**: Gateway WhatsApp Web berbasis **Node.js** & **whatsapp-web.js** (sebagai pengirim notifikasi instan berbasis nomor HP).
* **`posyandu-ai/`**: Layanan analisis gizi lokal berbasis **Python** (sebagai mesin inferensi pencarian kemiripan rekomendasi gizi dari dataset).

---

## 🛠️ Persyaratan Sistem
Sebelum memulai instalasi, pastikan lingkungan pengembangan Anda memiliki:
* **PHP >= 8.2** (dengan Composer)
* **Node.js >= 18** (dengan npm)
* **Python >= 3.8** (dengan pip)
* **MySQL/MariaDB** (seperti Laragon, XAMPP, atau instalasi lokal)
* **Redis** (opsional untuk antrean kerja Laravel Queue; sistem dapat menggunakan opsi database queue fallback)

---

## 📥 Panduan Instalasi & Menjalankan Proyek

Ikuti panduan berikut secara berurutan untuk menjalankan setiap modul posyandu di localhost Anda:

### 1. Database Setup
Buat sebuah database baru bernama `posyandu` di server MySQL lokal Anda:
```sql
CREATE DATABASE posyandu;
```

---

### 2. Backend (Laravel API)
Pindah ke direktori `posyandu-api`, konfigurasi environment, dan jalankan migrasi database:
```bash
cd posyandu-api

# Salin konfigurasi environment
cp .env.example .env

# Jalankan instalasi dependensi
composer install

# Buat Application Key
php artisan key:generate

# Jalankan migrasi tabel beserta pengisian data awal (seeder)
php artisan migrate:fresh --seed
```

#### Menjalankan Server API & Antrean Kerja (Queue):
Buka dua terminal terpisah di direktori `posyandu-api`:
* **Terminal 1 (Server API)**:
  ```bash
  php artisan serve
  ```
  *(Server akan berjalan di `http://127.0.0.1:8000`)*
* **Terminal 2 (Queue Worker)**:
  ```bash
  php artisan queue:listen
  ```
  *(Mengolah kalkulasi Z-Score & notifikasi WhatsApp secara asinkron)*

---

### 3. Frontend (Next.js Dashboard)
Pindah ke direktori `posyandu-web` dan jalankan server pengembangan:
```bash
cd posyandu-web

# Install dependensi
npm install

# Jalankan server Next.js
npm run dev
```
*(Dashboard dapat diakses di browser melalui alamat `http://localhost:3000`)*

---

### 4. Python AI Service
Pindah ke direktori `posyandu-ai`, buat dataset referensi, dan jalankan server HTTP AI:
```bash
cd posyandu-ai

# Buat file posyandu_dataset.csv
python generate_dataset.py

# Jalankan microservice AI
python ai_service.py
```
*(Python AI Service akan berjalan pada port `5005` untuk melayani rekomendasi gizi)*

---

### 5. WhatsApp Notification Gateway
Pindah ke direktori `wa-gateway`, instal dependensi, lalu jalankan aplikasinya:
```bash
cd wa-gateway

# Install dependensi
npm install

# Jalankan gateway
npm start
```
*(Pindai kode QR yang muncul di terminal menggunakan aplikasi WhatsApp Anda untuk menghubungkan akun pengirim notifikasi).*

---

## 🔑 Akun Uji Coba Default (Seeder)
Anda dapat menggunakan akun-akun bawaan berikut untuk melakukan uji coba sistem:

| Peran (Role) | Email | Sandi (Password) | Deskripsi Fitur Utama |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@posyandu.go.id` | `password` | Mengelola data posyandu global |
| **Kader** | `kader@posyandu.go.id` | `password` | Menginput data pemeriksaan balita/bumil |
| **Orang Tua** | `parent@posyandu.go.id` | `password` | Melihat bagan grafik perkembangan anak |

---

## 📈 Alur Dokumen Desain
Untuk mempelajari perancangan arsitektur dan spesifikasi teknis platform ini lebih lanjut, Anda dapat merujuk ke dokumen-dokumen berikut:
1. [01_PROJECT_CHARTER.md](./01_PROJECT_CHARTER.md) — Latar belakang, tujuan, ruang lingkup
2. [02_TECH_STACK.md](./02_TECH_STACK.md) — Detail spesifikasi teknologi
3. [03_SYSTEM_ARCHITECTURE.md](./03_SYSTEM_ARCHITECTURE.md) — Arsitektur sistem & alur data
4. [04_MASTER_ERD.md](./04_MASTER_ERD.md) — Rancangan Entitas & relasi database
5. [05_DATABASE_SPECIFICATION.md](./05_DATABASE_SPECIFICATION.md) — Spesifikasi skema tabel
6. [06_API_CONTRACT.md](./06_API_CONTRACT.md) — Kontrak endpoint REST API
7. [07_ROADMAP.md](./07_ROADMAP.md) — Tahapan pengembangan proyek
8. [08_AI_CONTEXT.md](./08_AI_CONTEXT.md) — Logika Z-Score WHO & AI
9. [09_IMPLEMENTATION_GUIDE.md](./09_IMPLEMENTATION_GUIDE.md) — Panduan pengkodean
10. [verification_report.md](C:\Users\PhantomGRX\.gemini\antigravity\brain\1412029b-8992-4bfd-a466-8cf5fadfd311\artifacts\verification_report.md) — Laporan pengujian integrasi akhir
