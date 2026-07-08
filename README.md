# 🩺 Posyandu Pintar

<div align="center">

![Laravel](https://img.shields.io/badge/Laravel-12-red?style=for-the-badge)
![NextJS](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge)
![Sanctum](https://img.shields.io/badge/Sanctum-Authentication-green?style=for-the-badge)
![WhatsApp](https://img.shields.io/badge/WhatsApp-Gateway-25D366?style=for-the-badge)

</div>

---

# 📖 About

Posyandu Pintar adalah aplikasi berbasis web yang bertujuan untuk mendigitalisasi seluruh proses pelayanan Posyandu, mulai dari administrasi, pendataan, pemeriksaan kesehatan, pelaporan, hingga pengiriman notifikasi WhatsApp secara otomatis.

Project ini dikembangkan dengan pendekatan **REST API**, **Clean Architecture**, dan **Incremental Development** agar mudah dipelihara, dikembangkan, dan siap digunakan dalam skala besar.

---

# 🎯 Vision

Membangun platform digital Posyandu yang:

- Modern
- Mudah digunakan
- Cepat
- Aman
- Scalable
- Production Ready

---

# 🚀 Main Features

## Authentication

- Login menggunakan Nomor WhatsApp
- Laravel Sanctum Authentication
- Hash Password
- OTP WhatsApp
- Forgot Password
- Account Verification

---

## Master Data

- Data Posyandu
- Data Kader
- Data Orang Tua
- Data Balita
- Data Ibu Hamil
- Data Petugas

---

## Medical

- Pemeriksaan Balita
- Pemeriksaan Ibu Hamil
- Imunisasi
- Vitamin
- Riwayat Pemeriksaan
- Jadwal Posyandu

---

## Reporting

- Dashboard
- Grafik
- Statistik
- Export PDF
- Export Excel

---

## Notification

- Reminder Jadwal
- Reminder Imunisasi
- Broadcast WhatsApp

---

# 🏗 Tech Stack

## Frontend

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Axios

## Backend

- Laravel
- Laravel Sanctum
- PostgreSQL / MySQL

## Microservice

- Node.js
- WhatsApp Gateway

---

# 📂 Repository Structure

```
backend/
frontend/
wa-gateway/

README.md
PROJECT_GUIDELINES.md
ARCHITECTURE.md
ROADMAP.md
API_CONTRACT.md
DATABASE_SCHEMA.md
CHANGELOG.md
```

---

# 🔐 Authentication Flow

User Login

↓

Nomor WhatsApp

↓

Password

↓

Laravel Backend

↓

Sanctum

↓

Access Token

↓

Frontend

↓

Dashboard

**Catatan**

OTP tidak digunakan untuk Login.

OTP hanya digunakan untuk:

- Registrasi
- Lupa Password
- Verifikasi Akun

---

# 🏛 Backend Architecture

```
Controller
    ↓
Request
    ↓
Service
    ↓
Repository (Optional)
    ↓
Model
    ↓
Resource
```

---

# 🎨 Frontend Architecture

```
Page

↓

Component

↓

Service

↓

Axios

↓

Backend API
```

---

# 📋 Development Status

| Sprint | Status |
|---------|--------|
| Sprint 1 | ✅ Completed |
| Sprint 2 | 🚧 In Progress |
| Sprint 3 | ⏳ Planned |
| Sprint 4 | ⏳ Planned |
| Sprint 5 | ⏳ Planned |
| Sprint 6 | ⏳ Planned |

---

# 📚 Documentation

Silakan baca dokumentasi berikut sebelum melakukan pengembangan:

- PROJECT_GUIDELINES.md
- ARCHITECTURE.md
- ROADMAP.md
- API_CONTRACT.md
- DATABASE_SCHEMA.md

---

# 👨‍💻 Development Rules

- Jangan mengubah struktur project.
- Jangan mengubah flow login.
- Gunakan Form Request.
- Gunakan Service Layer.
- Gunakan API Resource.
- Pertahankan backward compatibility.
- Ikuti roadmap pengembangan.

---

# 📌 Project Goal

Posyandu Pintar dikembangkan agar menjadi sistem informasi Posyandu yang modern, aman, dan mudah dikembangkan untuk mendukung digitalisasi layanan kesehatan masyarakat di tingkat desa maupun kelurahan.
