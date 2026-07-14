# DATABASE SPECIFICATION — Posyandu Digital

Semua tabel menggunakan `id` UUID sebagai primary key, `created_at`/`updated_at` standar Laravel.

## `posyandus`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| nama | varchar(150) | |
| wilayah | varchar(150) | kelurahan/desa |
| alamat | text | nullable |

## `kaders`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| posyandu_id | uuid, FK → posyandus | |
| nama | varchar(150) | |
| user_id | uuid, FK → users (akun login) | |
| no_hp | varchar(20) | nullable |

## `orang_tuas`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| nama | varchar(150) | |
| user_id | uuid, FK → users (akun login) | |
| no_hp | varchar(20) | |

## `balitas`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| orang_tua_id | uuid, FK → orang_tuas | |
| posyandu_id | uuid, FK → posyandus | |
| nama | varchar(150) | |
| tanggal_lahir | date | |
| jenis_kelamin | enum('L','P') | |

## `bumils`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| orang_tua_id | uuid, FK → orang_tuas | akun ibu hamil sendiri |
| posyandu_id | uuid, FK → posyandus | |
| nama | varchar(150) | |
| hpht | date | hari pertama haid terakhir |
| usia_kandungan_awal | int | minggu, saat pendaftaran |

## `pengukuran_balitas`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| balita_id | uuid, FK → balitas | |
| kader_id | uuid, FK → kaders | |
| tanggal | date | |
| berat_badan | decimal(5,2) | kg |
| tinggi_badan | decimal(5,2) | cm |
| lingkar_kepala | decimal(5,2) | cm, nullable |
| lila | decimal(5,2) | cm, nullable |

## `pengukuran_bumils`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| bumil_id | uuid, FK → bumils | |
| kader_id | uuid, FK → kaders | |
| tanggal | date | |
| berat_badan | decimal(5,2) | kg |
| lila | decimal(5,2) | cm |
| tekanan_darah_sistolik | int | nullable |
| tekanan_darah_diastolik | int | nullable |
| hb | decimal(4,2) | g/dL, nullable |

## `skor_ais`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| skorable_id | uuid | polymorphic, ref ke pengukuran_balitas/pengukuran_bumils |
| skorable_type | varchar(150) | polymorphic |
| kategori | varchar(50) | mis. "BB/U", "TB/U", "LILA" |
| status | varchar(50) | mis. "Normal", "Gizi Kurang", "Stunting", "Risiko KEK" |
| z_score | decimal(4,2) | nullable, hasil kalkulasi WHO |
| rekomendasi | text | nullable, diisi async oleh AI job |
| status_rekomendasi | enum('pending','selesai','gagal') | default 'pending' |

## `standar_who`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid, PK | |
| indikator | varchar(50) | BB/U, TB/U, BB/TB, LILA |
| jenis_kelamin | enum('L','P') | |
| usia_bulan | int | usia dalam bulan (untuk balita) |
| median | decimal(6,3) | |
| sd | decimal(6,3) | standar deviasi, untuk hitung Z-score |

## Index & Constraint Penting
- `pengukuran_balitas(balita_id, tanggal)` — index untuk query riwayat/tren
- `pengukuran_bumils(bumil_id, tanggal)` — index untuk query riwayat/tren
- `skor_ais(skorable_id, skorable_type)` — index composite untuk polymorphic lookup
- `standar_who(indikator, jenis_kelamin, usia_bulan)` — unique composite, dipakai untuk lookup cepat saat kalkulasi Z-score
