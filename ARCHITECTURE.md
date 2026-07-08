# Posyandu Pintar

# System Architecture

Version 1.0

---

# High Level Architecture

                +--------------------+
                |    Next.js Frontend |
                +----------+---------+
                           |
                        REST API
                           |
                +----------v---------+
                | Laravel Backend    |
                | Sanctum Auth       |
                +----------+---------+
                           |
                    Service Layer
                           |
                    Repository Layer
                           |
                     Database
                           |
               PostgreSQL / MySQL

                           |

                +-------------------+
                | WhatsApp Gateway  |
                | Node.js           |
                +-------------------+

---

# Backend Architecture

Controller

↓

Request

↓

Service

↓

Repository (optional)

↓

Model

↓

Resource

---

# Backend Folder Structure

app/

Console/

Exceptions/

Helpers/

Http/

Controllers/

API/

Auth/

Dashboard/

Master/

Medical/

Notification/

Report/

Middleware/

Requests/

Resources/

Models/

Policies/

Providers/

Repositories/

Interfaces/

Eloquent/

Services/

Auth/

Master/

Medical/

Notification/

WhatsApp/

Support/

Constants/

Traits/

---

# Authentication Flow

User

↓

Input Nomor WhatsApp

↓

Input Password

↓

Laravel AuthController

↓

AuthService

↓

User Model

↓

Sanctum Token

↓

Return JSON

↓

Frontend

↓

Save Token

↓

Dashboard

---

# OTP Flow

Request OTP

↓

WhatsApp Gateway

↓

Kode OTP

↓

User

↓

Verify OTP

↓

Backend

OTP tidak digunakan untuk Login.

---

# Frontend Architecture

Next.js

↓

App Router

↓

Pages

↓

Components

↓

Services

↓

Axios

↓

Backend API

---

# Future Modules

Master

- Posyandu
- Kader
- Pasien
- Balita
- Ibu Hamil

Medical

- Pemeriksaan
- Imunisasi
- Vitamin
- Jadwal

Reporting

- Dashboard
- Statistik
- Grafik
- Export

Notification

- WhatsApp Reminder
- Broadcast