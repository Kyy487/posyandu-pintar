# IMPLEMENTATION GUIDE — Posyandu Digital

## 1. Setup Awal

### Backend (Laravel)
```bash
composer create-project laravel/laravel posyandu-api
cd posyandu-api
composer require laravel/sanctum spatie/laravel-permission
php artisan install:api
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
```

### Frontend (Next.js)
```bash
npx create-next-app@latest posyandu-web --typescript --tailwind --app
cd posyandu-web
npx shadcn@latest init
npm install @tanstack/react-query axios zustand react-hook-form zod recharts
```

## 2. Urutan Membangun (jangan dilompat)

1. **Migration & Model dasar** — `posyandus`, `users`, `kaders`, `orang_tuas`
2. **Auth & Role** — register/login, middleware role (kader, orang_tua, super_admin)
3. **CRUD Balita & Bumil** — relasi ke orang tua & posyandu
4. **Migration `standar_who` + seeder** — masukkan data tabel Z-score WHO (median & SD per usia/gender/indikator)
5. **`ZScoreCalculator` service** — input: nilai ukur, usia, gender, indikator → output: z-score & status. Tulis unit test dengan beberapa kasus dari tabel resmi WHO untuk validasi akurasi
6. **Endpoint pengukuran** — simpan data + panggil `ZScoreCalculator` secara sinkron
7. **Setup Queue (Redis)** — konfigurasi `.env`, jalankan `php artisan queue:work`
8. **`AiRecommendationService` + Job** — integrasi Claude API, simpan hasil ke `skor_ais`
9. **Frontend: form input kader** — React Hook Form + Zod validation
10. **Frontend: dashboard orang tua** — fetch riwayat, tampilkan grafik (Recharts) + kartu rekomendasi
11. **Dashboard kader** — rekap kasus berisiko per posyandu
12. **Testing menyeluruh** — alur penuh dari input kader sampai rekomendasi muncul di sisi orang tua

## 3. Checklist Sebelum Mulai Coding
- [ ] Migration dibuat sesuai `05_DATABASE_SPECIFICATION.md`
- [ ] Data referensi WHO (median/SD) sudah disiapkan sebagai seeder
- [ ] `.env` Laravel sudah punya konfigurasi queue + API key Claude
- [ ] Role & permission sudah didefinisikan sebelum bikin endpoint pertama
- [ ] Postman/Thunder Client collection dibuat mengikuti `06_API_CONTRACT.md`

## 4. Testing Prioritas
- Unit test `ZScoreCalculator` (paling kritis — akurasi status gizi bergantung di sini)
- Feature test: kader tidak bisa akses data posyandu lain
- Feature test: orang tua hanya bisa lihat data anak/dirinya sendiri
- Test job AI: pastikan sistem tetap berjalan meski Claude API gagal/timeout (fallback graceful)

## 5. Environment Variables (Laravel `.env`, contoh)
```
DB_CONNECTION=pgsql
QUEUE_CONNECTION=redis
REDIS_HOST=127.0.0.1
ANTHROPIC_API_KEY=your_key_here
SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

## 6. Catatan Konsistensi
Dokumen ini mengikuti urutan: **Business (Charter) → Domain (ERD) → Database → API → Frontend**, sesuai prinsip yang sudah ditetapkan di `01_PROJECT_CHARTER.md`. Jangan mulai dari UI atau mengubah struktur database di tengah jalan tanpa memperbarui `04_MASTER_ERD.md` dan `05_DATABASE_SPECIFICATION.md` terlebih dahulu.
