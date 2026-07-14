# ROADMAP — Posyandu Digital

## Fase 1 — Foundation
- Setup project Laravel (API) + Next.js (frontend)
- Setup database, migration dasar: `posyandus`, `kaders`, `orang_tuas`, `users`
- Auth: register, login, role (Sanctum + spatie/permission)
- CRUD Posyandu & Kader (super_admin)

## Fase 2 — Data Balita & Bumil
- Migration & CRUD: `balitas`, `bumils`
- Relasi orang tua ↔ balita/bumil
- Halaman frontend: daftar anak/bumil per orang tua, form tambah data

## Fase 3 — Pengukuran & Kalkulasi Z-score
- Migration: `pengukuran_balitas`, `pengukuran_bumils`, `standar_who`
- Seed data tabel Standar Antropometri WHO
- Service `ZScoreCalculator` + unit test
- Form input pengukuran (kader) + riwayat pengukuran (grafik dasar)

## Fase 4 — AI Recommendation Layer
- Migration `skor_ais`
- Setup queue (Redis)
- `AiRecommendationService` + `GenerateRekomendasiJob` (integrasi Claude API)
- Endpoint skor & rekomendasi
- UI kartu rekomendasi di dashboard orang tua

## Fase 5 — Dashboard & Notifikasi
- Dashboard kader: rekap & daftar kasus berisiko (status ≠ Normal)
- Dashboard orang tua: grafik tren (Recharts), riwayat lengkap
- Notifikasi jadwal posyandu berikutnya (in-app, opsional email/WA)

## Fase 6 — Polish & Deployment
- Testing end-to-end (alur kader input → orang tua lihat rekomendasi)
- Dockerize Laravel, deploy VPS
- Deploy Next.js ke Vercel
- Dokumentasi deployment & environment variable

## Future Improvements (di luar fase awal)
- Integrasi SIMPUS/Dinas Kesehatan
- Aplikasi mobile native
- Notifikasi WhatsApp otomatis
- Export laporan PDF/Excel per posyandu
