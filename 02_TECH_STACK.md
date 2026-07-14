# TECH STACK — Posyandu Digital

## Frontend
| Komponen | Pilihan |
|---|---|
| Framework | Next.js 15 (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Data Fetching/Cache | TanStack Query |
| HTTP Client | Axios |
| State Management | Zustand |
| Form Handling | React Hook Form + Zod |
| Grafik | Recharts |

## Backend
| Komponen | Pilihan |
|---|---|
| Framework | Laravel 11 |
| Bahasa | PHP 8.3+ |
| Auth | Laravel Sanctum (token-based) |
| Role & Permission | spatie/laravel-permission |
| ORM | Eloquent |
| Database | PostgreSQL (atau MySQL) |
| Queue Driver | Redis (fallback: database) |
| Job Async | Laravel Queue (untuk panggilan AI) |

## AI Layer
| Komponen | Pilihan |
|---|---|
| Perhitungan status gizi | Service PHP custom (`ZScoreCalculator`) berbasis tabel Standar Antropometri WHO |
| Narasi rekomendasi | Anthropic Claude API (dipanggil dari Laravel Job, async) |

## Infrastruktur
| Komponen | Pilihan |
|---|---|
| Containerization | Docker + Docker Compose |
| Deployment Frontend | Vercel |
| Deployment Backend | VPS (Dockerized Laravel) |
| CI/CD | GitHub Actions (opsional, fase lanjut) |

## Alasan Pemilihan
- **Laravel**: ekosistem matang untuk REST API, role/permission, queue — sesuai preferensi tim
- **Next.js**: sudah menjadi stack utama tim, App Router mendukung SSR untuk dashboard
- **PostgreSQL**: relasional, kuat untuk data historis time-series pengukuran
- **Queue untuk AI**: memisahkan proses hitung cepat (Z-score, sinkron) dari proses lambat (panggilan LLM, async) agar form input tetap responsif
