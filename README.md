# QuizMaster — Full-Stack Online Quiz & Assessment System

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)

A robust, modern full-stack quiz platform built with **Node.js, Express 5, MongoDB (Mongoose 8)** on the backend and **React 19, Vite, Tailwind CSS v4, Recharts, Lucide Icons** on the frontend.

## Key Features

### Backend (`backend/`)
- **Hardened Authentication & Security**: JWT (Cookie + Bearer), `bcryptjs` password hashing, OTP email verification (with graceful dev console fallback if SMTP is unreachable), forgot/reset password, account lockout after 5 failed attempts, and role-based access control (`user` / Student, `mentor` / Instructor, `admin` / Admin).
- **Global JSON Error Handling**: Custom `notFound` and `errorHandler` middlewares for `ApiError`, Mongoose validation/cast/duplicate errors, and JWT errors.
- **Complete Quiz API (`/api/v1/quizzes`)**:
  - Create, edit, delete, publish/unpublish quizzes.
  - Supports **MCQ (single-choice)**, **True/False**, and **Multi-Select** questions with points and explanations.
  - Search, category, and difficulty filtering.
  - Public leaderboard and instructor analytics (score distribution, per-question accuracy, submissions list).
- **Authoritative Attempt Engine (`/api/v1/attempts`)**:
  - Per-attempt randomized question & option orders persisted across refreshes.
  - Server-synced countdown timer (`expiresAt`) with automatic grading and auto-submission on expiry.
  - Real-time answer autosave and tab-switch proctoring counter.
  - Role-aware dashboard statistics.
- **Admin API (`/api/v1/admin`)**: Platform overview, user management, role changes, and account activation/deactivation.

### Frontend (`frontend/`)
- Clean, responsive academic SaaS UI with **Light & Dark mode** toggle.
- **Landing Page**, **Login** (with demo quick-fill), **Register** (Student/Instructor role picker), **OTP Verification**, **Password Reset**.
- **Role-Aware Dashboard** with interactive Recharts visualizations.
- **Browse Quizzes** with search, category chips, difficulty filters, and best-score badges.
- **Distraction-Free Live Quiz Room** with countdown timer, autosave indicator, question navigator palette, flagging, tab-switch warning, keyboard shortcuts (`←/→` & `1–4`), and submit confirmation modal.
- **Result & Answer Review** with animated score ring, breakdown stats, and detailed explanations.
- **Quiz Studio** (Instructor/Admin): Quiz builder, question editor, publish toggle, and analytics dashboard.
- **Admin User Management** and **Profile & Security**.

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
# Ensure MONGO_URL in backend/.env points to an active MongoDB Atlas or local MongoDB instance
npm run seed      # Optional: seeds demo accounts and 4 sample quizzes
npm run dev       # Starts API on http://localhost:8080
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev       # Starts Vite app on http://localhost:5173
```

Vite automatically proxies `/api` requests to `http://localhost:8080`.

## Demo Credentials (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@quizsystem.edu` | `Password@123` |
| **Instructor** | `mentor@quizsystem.edu` | `Password@123` |
| **Student** | `student@quizsystem.edu` | `Password@123` |

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

Copyright © 2026 **Piyush Yadav**.
