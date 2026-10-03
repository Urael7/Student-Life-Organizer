# Student Life Organizer (LMS)

A modern, full-stack Academic & Life Management System for students, built entirely on Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, and MongoDB.

---

## 🚀 Overview

Student Life Organizer consolidates academic schedules, assignments, exams, budgets, spending analytics, notifications, and cloud study resources into a single responsive, performant dashboard. 

Originally built as separate frontend and Express backend services, this project has been unified into a **100% serverless-ready Next.js Full-Stack Application** optimized for deployment on **Vercel** and **MongoDB Atlas**.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router & Route Handlers)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), CSS Variables, Dark/Light Mode Theme Provider
- **Icons & Motion**: [Lucide React](https://lucide.dev/), [Framer Motion](https://www.framer.com/motion/)
- **Database & Storage**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/), MongoDB GridFS for file uploads
- **Authentication**: JWT (JSON Web Tokens) with secure HTTP-only cookies and Bearer token fallback, Bcrypt password hashing
- **Validation & Forms**: React Hook Form, Zod

---

## ✨ Features

- **🔐 Authentication & Security**:
  - Secure signup and login with hashed passwords.
  - Session persistence via HTTP-only cookies and client-side token synchronization.
  - Complete user profile management with custom theme preference and avatar upload.
- **📚 Academic Management**:
  - **Assignments**: Filter, prioritize, track statuses, and upload/download assignment files via MongoDB GridFS.
  - **Class Schedule**: Weekly timetable with color-coded subjects, professors, and room locations.
  - **Exams**: Track upcoming exam schedules, durations, and priorities.
  - **Notifications**: Real-time alerts for deadlines, grade postings, and schedule updates.
- **💰 Financial Tracker**:
  - **Budget Tracker**: Set monthly spending limits and monitor current budget usage.
  - **Transactions**: Log income and expenses with categories and payment methods.
  - **Spending Analysis**: Automated monthly spending breakdowns and category percentages.
- **📁 Study Resources**:
  - Upload documents, lecture notes, and study guides stored securely in MongoDB GridFS.
  - Public/private access control, tags, categories, and download counter.
- **🌓 Adaptive Theme**:
  - One-click dark and light mode toggle with system preference detection and database persistence.

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.17+ or v20+)
- [MongoDB](https://www.mongodb.com/) (Local Community Server or MongoDB Atlas free cluster)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd lms-master
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory (refer to `.env.example`):
   ```env
   # MongoDB Connection
   MONGODB_URI=mongodb://127.0.0.1:27017/lms_master

   # JWT Configuration
   JWT_SECRET=your-secure-random-secret-key-here
   JWT_EXPIRES_IN=7d

   # Cookie Security (set to true in production with HTTPS)
   COOKIE_SECURE=false

   # Leave blank for same-origin API routes
   NEXT_PUBLIC_API_URL=
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open the Application:**
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

> **Note**: On the first request, the database automatically seeds demo data with a pre-configured student account (`student@example.com` / `Password123!`).

---

## 🌐 Deploying to Vercel

1. **Push your repository** to GitHub, GitLab, or Bitbucket.
2. **Import the project** in the [Vercel Dashboard](https://vercel.com/new).
3. **Configure Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI`: Your MongoDB Atlas connection URI (`mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/lms_master?retryWrites=true&w=majority`)
   - `JWT_SECRET`: A strong random string (e.g. generated via `openssl rand -base64 32`)
   - `JWT_EXPIRES_IN`: `7d`
   - `COOKIE_SECURE`: `true`
4. Click **Deploy**. Vercel will build and host both the frontend and API routes serverlessly.

---

## 📂 Project Structure

```text
├── app/
│   ├── api/v1/                # Next.js Serverless API Route Handlers
│   │   ├── analytics/         # Spending analytics endpoints
│   │   ├── assignments/       # Assignment CRUD & GridFS file handling
│   │   ├── auth/              # Signup, login, logout, me
│   │   ├── budgets/           # Monthly budget endpoints
│   │   ├── dashboard/         # Aggregated summary statistics
│   │   ├── exams/             # Exam scheduling CRUD
│   │   ├── health/            # Health check endpoint
│   │   ├── notifications/     # Notifications management
│   │   ├── resources/         # Cloud resources & GridFS download
│   │   ├── schedule/          # Class timetable CRUD
│   │   ├── transactions/      # Finance transactions
│   │   └── users/             # User profile, theme, and avatar
│   ├── (modules)/             # Frontend page views
│   ├── components/            # Reusable UI components & providers
│   ├── globals.css            # Global Tailwind styling & theme tokens
│   └── layout.tsx             # Root layout with providers & theme
├── lib/
│   ├── api.ts                 # Type-safe Axios client with auth interceptor
│   ├── auth.ts                # Server-side JWT verification helper
│   ├── db.ts                  # Cached MongoDB connection singleton
│   ├── models/                # TypeScript Mongoose schemas
│   └── seed.ts                # Automatic demo data seeder
├── public/                    # Static assets
├── next.config.ts             # Next.js configuration
├── package.json               # Project manifest
└── tailwind.config.js         # Tailwind theme configuration
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
