# SYSTEM ARCHITECTURE — Posyandu Digital

## 1. Gambaran Umum

```
┌─────────────────┐        REST API (JSON)        ┌──────────────────────┐
│   Next.js 15     │ ─────────────────────────────▶ │   Laravel 11 API     │
│  (Frontend Web)  │ ◀───────────────────────────── │   (Backend)          │
└─────────────────┘                                 └───────────┬──────────┘
                                                                  │
                                        ┌─────────────────────────┼─────────────────────────┐
                                        │                         │                         │
                                 ┌──────▼──────┐         ┌────────▼────────┐        ┌───────▼───────┐
                                 │ PostgreSQL  │         │  Queue (Redis)   │        │  Claude API    │
                                 │  Database   │         │  Job: Generate   │───────▶│  (Rekomendasi) │
                                 │             │         │  Rekomendasi     │        │                │
                                 └─────────────┘         └──────────────────┘        └────────────────┘
```

## 2. Lapisan Backend (Laravel)

| Layer | Tanggung Jawab |
|---|---|
| Controller | Terima request, validasi input, panggil Service |
| Service | Logika bisnis (mis. `ZScoreCalculator`, `AiRecommendationService`) |
| Repository | Query ke database (opsional, untuk query kompleks) |
| Model (Eloquent) | Representasi tabel database |
| Job | Proses async (panggilan ke Claude API) |
| Policy/Middleware | Otorisasi berbasis role (kader vs orang tua) |

## 3. Alur Utama: Pencatatan Pengukuran & Skor AI

1. Kader mengisi form pengukuran balita/bumil di Next.js
2. Request dikirim ke `POST /api/pengukuran-balita` (Laravel)
3. Controller validasi → simpan data pengukuran ke DB
4. `ZScoreCalculator` service menghitung status gizi (sinkron, cepat) berdasarkan tabel WHO → hasil disimpan ke `skor_ais`
5. `GenerateRekomendasiJob` di-dispatch ke queue (async)
6. Job memanggil Claude API dengan konteks: status gizi terkini + riwayat tren → hasil narasi rekomendasi disimpan
7. Orang tua membuka dashboard → frontend fetch data pengukuran + skor + rekomendasi → ditampilkan dalam grafik & kartu rekomendasi

## 4. Autentikasi & Otorisasi
- Login via Laravel Sanctum (token-based, cocok untuk SPA/Next.js)
- Role: `super_admin`, `kader`, `orang_tua` (via spatie/laravel-permission)
- Middleware membatasi akses: kader hanya bisa akses data posyandu miliknya; orang tua hanya bisa akses data anak/dirinya sendiri

## 5. Prinsip Desain
- **API First**: seluruh fitur diakses lewat REST API, frontend adalah konsumen
- **Deterministic before AI**: status gizi/kesehatan dihitung dengan rumus WHO (bukan AI) — AI hanya menyusun narasi
- **Async untuk AI**: panggilan LLM tidak boleh memblokir response utama (pakai queue)
- **Multi-Posyandu sejak awal**: semua entitas terhubung ke `posyandu_id`, tidak ada asumsi single-tenant
