# API CONTRACT — Posyandu Digital

Base URL: `/api`
Auth: Bearer Token (Sanctum) di setiap request kecuali `/auth/*`

## Auth
| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/auth/register` | Registrasi orang tua/bumil |
| POST | `/auth/login` | Login (kader & orang tua) |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Data user login saat ini |

## Posyandu & Kader (khusus super_admin)
| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/posyandus` | List posyandu |
| POST | `/posyandus` | Tambah posyandu |
| GET | `/posyandus/{id}/kaders` | List kader per posyandu |
| POST | `/kaders` | Tambah kader |

## Balita
| Method | Endpoint | Deskripsi | Akses |
|---|---|---|---|
| GET | `/balitas` | List balita (scoped by posyandu/orang tua) | kader, orang_tua |
| POST | `/balitas` | Tambah data balita | kader, orang_tua |
| GET | `/balitas/{id}` | Detail balita | kader, orang_tua (pemilik) |
| PUT | `/balitas/{id}` | Update data balita | kader, orang_tua (pemilik) |

## Bumil
| Method | Endpoint | Deskripsi | Akses |
|---|---|---|---|
| GET | `/bumils` | List bumil (scoped) | kader, orang_tua |
| POST | `/bumils` | Tambah data bumil | kader, orang_tua |
| GET | `/bumils/{id}` | Detail bumil | kader, orang_tua (pemilik) |

## Pengukuran
| Method | Endpoint | Deskripsi | Akses |
|---|---|---|---|
| POST | `/balitas/{id}/pengukuran` | Input pengukuran balita → trigger hitung Z-score + dispatch job AI | kader |
| GET | `/balitas/{id}/pengukuran` | Riwayat pengukuran balita | kader, orang_tua (pemilik) |
| POST | `/bumils/{id}/pengukuran` | Input pengukuran bumil → trigger hitung + dispatch job AI | kader |
| GET | `/bumils/{id}/pengukuran` | Riwayat pengukuran bumil | kader, orang_tua (pemilik) |

## Skor & Rekomendasi
| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/pengukuran-balita/{id}/skor` | Skor & rekomendasi untuk 1 pengukuran balita |
| GET | `/pengukuran-bumil/{id}/skor` | Skor & rekomendasi untuk 1 pengukuran bumil |
| GET | `/balitas/{id}/skor-terbaru` | Skor + rekomendasi terbaru (untuk dashboard) |

## Contoh Response — `POST /balitas/{id}/pengukuran`
```json
{
  "data": {
    "id": "uuid",
    "tanggal": "2026-07-14",
    "berat_badan": 9.5,
    "tinggi_badan": 72.0,
    "skor": {
      "status": "Normal",
      "z_score": -0.8,
      "kategori": "BB/U",
      "status_rekomendasi": "pending"
    }
  },
  "message": "Pengukuran tersimpan, rekomendasi AI sedang diproses."
}
```

## Contoh Response — `GET /balitas/{id}/skor-terbaru` (setelah job selesai)
```json
{
  "data": {
    "status": "Normal",
    "z_score": -0.8,
    "kategori": "BB/U",
    "rekomendasi": "Berat badan anak Anda dalam rentang normal untuk usianya. Lanjutkan pemberian ASI/MPASI seimbang dan kunjungi posyandu bulan depan untuk pemantauan rutin.",
    "status_rekomendasi": "selesai"
  }
}
```

## Konvensi
- Semua response sukses: `{ "data": ... }` atau `{ "data": ..., "message": ... }`
- Semua response error: `{ "message": "...", "errors": {...} }` (format standar Laravel validation)
- Pagination pada endpoint list: `?page=1&per_page=20`
