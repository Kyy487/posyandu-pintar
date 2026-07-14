# AI CONTEXT — Posyandu Digital

## 1. Prinsip Utama
AI **tidak menentukan status medis**. Status gizi/kesehatan dihitung secara deterministik menggunakan **Standar Antropometri WHO** (rumus Z-score). AI (LLM) hanya digunakan untuk **menerjemahkan hasil kalkulasi menjadi rekomendasi yang mudah dipahami** oleh orang tua/bumil awam.

## 2. Lapis 1 — Kalkulasi Z-score (Deterministik, bukan AI)

### Indikator Balita
| Indikator | Kegunaan |
|---|---|
| BB/U (Berat Badan menurut Umur) | deteksi underweight |
| TB/U (Tinggi Badan menurut Umur) | deteksi stunting |
| BB/TB (Berat Badan menurut Tinggi Badan) | deteksi wasting/gizi buruk |

### Indikator Bumil
| Indikator | Kegunaan |
|---|---|
| LILA (Lingkar Lengan Atas) | deteksi risiko KEK (< 23.5 cm) |
| Kenaikan BB per trimester | pemantauan gizi kehamilan |
| Hb | deteksi anemia |

### Rumus Z-score
```
Z = (Nilai Pengukuran - Median) / SD
```
Median dan SD diambil dari tabel `standar_who` berdasarkan usia (bulan) dan jenis kelamin.

### Kategori Status (contoh untuk TB/U)
| Z-score | Status |
|---|---|
| < -3 | Severely Stunted |
| -3 s/d < -2 | Stunted |
| -2 s/d 2 | Normal |
| > 2 | Tinggi |

## 3. Lapis 2 — Rekomendasi AI (LLM)

### Trigger
Dijalankan async via `GenerateRekomendasiJob` setelah `ZScoreCalculator` selesai menyimpan status.

### Konteks yang Dikirim ke LLM
- Status/kategori terkini (hasil Z-score)
- Usia & jenis kelamin (balita) / usia kandungan (bumil)
- Tren 3 pengukuran terakhir (naik/turun/stagnan)
- Riwayat status sebelumnya (untuk mendeteksi perbaikan/perburukan)

### Contoh Struktur Prompt (system-level)
```
Anda adalah asisten yang membantu menjelaskan hasil pemeriksaan posyandu
kepada orang tua/bumil awam di Indonesia. Gunakan bahasa sederhana, hangat,
tidak menakuti. Jangan memberi diagnosis medis atau instruksi pengobatan —
jika status berisiko, arahkan untuk konsultasi ke Puskesmas/bidan.

Data:
- Status: {status}
- Kategori: {kategori}
- Tren 3 bulan terakhir: {tren}

Tulis rekomendasi singkat (2-4 kalimat) dalam Bahasa Indonesia.
```

### Batasan AI (Guardrail)
- AI tidak boleh mengubah/menimpa status yang sudah dihitung sistem
- AI tidak memberi dosis obat, resep, atau diagnosis definitif
- Jika status "berisiko" atau lebih buruk, rekomendasi WAJIB menyertakan anjuran ke tenaga kesehatan
- Jika pemanggilan API gagal, `status_rekomendasi` diset `gagal` dan sistem tetap menampilkan status/skor dasar (tidak bergantung pada AI untuk fungsi inti)

## 4. Privasi Data
- Data pengukuran adalah data kesehatan → wajib dienkripsi saat transit (HTTPS) dan dibatasi aksesnya (role-based)
- Payload ke Claude API sebaiknya tidak menyertakan nama lengkap/identitas langsung — cukup data agregat (usia, status, tren) untuk generate narasi
