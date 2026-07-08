# Posyandu Pintar

## Project Development Guidelines

Version : 1.0

Status : ACTIVE DEVELOPMENT

---

# Project Overview

Posyandu Pintar adalah aplikasi digital untuk membantu kegiatan Posyandu mulai dari administrasi, pendataan, pemeriksaan, pelaporan hingga notifikasi WhatsApp.

Project ini dibangun dengan konsep Clean Architecture, Service Layer dan REST API.

---

# Technology Stack

## Frontend

- Next.js (App Router)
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

# Development Principles

Project ini menggunakan prinsip:

- Incremental Development
- Clean Code
- SOLID
- DRY
- KISS
- Backward Compatibility
- Production Ready

---

# Rules

## 1. Jangan Mengubah Struktur Project

Struktur backend dan frontend yang sudah disepakati merupakan struktur final.

Tidak diperbolehkan:

- Memindahkan folder
- Mengubah namespace tanpa alasan
- Mengubah arsitektur
- Membuat struktur baru yang tidak diperlukan

---

## 2. Jangan Mengubah Login Flow

Flow login sudah final.

Nomor WhatsApp

↓

Password

↓

Laravel Sanctum

↓

Access Token

↓

Frontend LocalStorage

↓

Dashboard

OTP bukan digunakan untuk login.

OTP hanya digunakan untuk:

- Register
- Forgot Password
- Account Verification

---

## 3. Jangan Mengubah Endpoint

Endpoint yang sudah berjalan dianggap stable.

Jika ada endpoint baru:

- Tambahkan endpoint baru
- Jangan mengganti endpoint lama

---

## 4. Controller Harus Tipis

Controller hanya boleh menangani:

- Request
- Response

Business Logic harus berada pada Service.

---

## 5. Validation

Seluruh validasi menggunakan Form Request.

Tidak menggunakan Validator::make() langsung di Controller.

---

## 6. Response API

Seluruh response menggunakan format yang konsisten.

Contoh

```json
{
    "success": true,
    "message": "Success",
    "data": {}
}
```

---

## 7. Repository

Repository digunakan apabila query mulai kompleks.

Query sederhana boleh langsung melalui Model dari Service.

---

## 8. Resource

Response API menggunakan API Resource.

Model tidak langsung dikembalikan ke frontend.

---

## 9. Security

- Gunakan Sanctum
- Gunakan Middleware
- Jangan expose password
- Selalu Hash Password
- Gunakan Authorization bila diperlukan

---

## 10. Coding Standard

Backend

- PSR-12
- PHP 8+
- Constructor Injection
- Type Hint
- Return Type

Frontend

- TypeScript Strict
- Reusable Components
- Clean Folder Structure
- Axios Interceptor

---

# Pull Request Checklist

Sebelum merge:

- Tidak merusak endpoint lama
- Tidak merubah login
- Tidak merubah response
- Tidak merubah struktur
- Sudah testing endpoint
- Sudah testing frontend

---

# Golden Rule

Jika ada dua solusi:

Pilih solusi yang paling sederhana,
mudah dipahami,
mudah dikembangkan,
dan tidak merusak struktur project.