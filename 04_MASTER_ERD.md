# MASTER ERD — Posyandu Digital

## 1. Daftar Entitas
- `posyandus`
- `kaders`
- `orang_tuas`
- `balitas`
- `bumils`
- `pengukuran_balitas`
- `pengukuran_bumils`
- `skor_ais`
- `standar_who` (lookup, referensi Z-score)

## 2. Relasi Antar Entitas

```
posyandus (1) ──< (N) kaders
posyandus (1) ──< (N) balitas
posyandus (1) ──< (N) bumils

orang_tuas (1) ──< (N) balitas
orang_tuas (1) ──< (N) bumils        [bumil = akun orang_tua/ibu itu sendiri]

balitas (1) ──< (N) pengukuran_balitas
bumils  (1) ──< (N) pengukuran_bumils

kaders (1) ──< (N) pengukuran_balitas   [kader yang input]
kaders (1) ──< (N) pengukuran_bumils

pengukuran_balitas (1) ──< (N) skor_ais   [polymorphic: skorable]
pengukuran_bumils  (1) ──< (N) skor_ais   [polymorphic: skorable]

standar_who (lookup) ── digunakan oleh ZScoreCalculator, tidak punya FK langsung
```

## 3. Diagram Ringkas (ASCII)

```
┌─────────────┐       ┌──────────────┐       ┌──────────────┐
│  posyandus  │───┬──▶│    kaders    │       │  orang_tuas  │
└─────────────┘   │   └──────────────┘       └───────┬──────┘
                   │                                  │
                   │        ┌─────────────────────────┼───────────┐
                   │        ▼                         ▼           │
                   │  ┌───────────┐             ┌───────────┐     │
                   └─▶│  balitas  │             │  bumils   │◀────┘
                      └─────┬─────┘             └─────┬─────┘
                            │                          │
                            ▼                          ▼
                ┌─────────────────────┐    ┌─────────────────────┐
                │ pengukuran_balitas  │    │  pengukuran_bumils  │
                └──────────┬──────────┘    └──────────┬──────────┘
                           │                           │
                           └─────────┬─────────────────┘
                                     ▼
                              ┌────────────┐
                              │  skor_ais  │
                              └────────────┘
```

## 4. Catatan Desain
- `skor_ais` menggunakan **polymorphic relation** (`skorable_id`, `skorable_type`) agar bisa menyimpan skor untuk balita maupun bumil dalam satu tabel
- `standar_who` adalah tabel referensi statis (seed data), tidak berubah oleh user — dipakai untuk lookup Z-score berdasarkan usia, jenis kelamin, dan jenis indikator (BB/U, TB/U, BB/TB, LILA)
- Setiap `pengukuran_*` bersifat **append-only** (riwayat), tidak pernah di-update — untuk menjaga histori tren akurat
