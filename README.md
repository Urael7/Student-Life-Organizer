# UniMate

A free planner for students: classes, assignments, exams, study files and a monthly budget in one place.

**Live app: https://student-life-organizer-lemon.vercel.app**

![The Today page in light mode](docs/today-light.png)

| Schedule, dark mode | Spending |
| --- | --- |
| ![Weekly timetable in dark mode](docs/schedule-dark.png) | ![Spending charts](docs/spending-light.png) |

![Today, Schedule and Budget on a phone](docs/phone.png)

UniMate is a full-stack app built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS and MongoDB.

---

## 🚀 Overview

Student Life Organizer consolidates academic schedules, assignments, exams, budgets, spending analytics, notifications, and cloud study resources into a single responsive, performant dashboard. 

Originally built as separate frontend and Express backend services, this project has been unified into a **100% serverless-ready Next.js Full-Stack Application** optimized for deployment on **Vercel** and **MongoDB Atlas**.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router & Route Handlers)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) on a small set of colour tokens in `app/globals.css`, with a light and a dark value for each
- **Icons & Fonts**: [Lucide](https://lucide.dev/), Figtree, Bricolage Grotesque and Noto Sans Ethiopic, served by the app itself
- **Database & Storage**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/), MongoDB GridFS for file uploads
- **Authentication**: JWT in HTTP-only cookies (Bearer tokens also accepted), Bcrypt password hashing
- **Validation**: Zod, on every API route
- **Tests**: Vitest, against a real MongoDB

---

## ✨ Features

- **🔐 Authentication & Security**:
  - Secure signup and login with hashed passwords.
  - Sessions in HTTP-only cookies, with an optional 30-day "Remember Me".
  - Password reset by email, and rate limits on login, signup and reset.
  - Complete user profile management with custom theme preference and avatar upload.
- **📚 Academic Management**:
  - **Assignments**: Filter, prioritize, see what is overdue, and upload/download assignment files via MongoDB GridFS.
  - **Class Schedule**: Weekly timetable with a colour for each subject that is the same on every page.
  - **Exams**: Track upcoming exam schedules, durations, and priorities.
  - **Notifications**: Automatic in-app reminders for assignments due within 2 days or overdue, exams within 3 days, and a budget that is 80% used.
- **💰 Financial Tracker**:
  - **Budget Tracker**: Set a monthly limit and see how much of it this month's expenses have used.
  - **Transactions**: Log income and expenses with categories and payment methods.
  - **Spending Analysis**: Spending by month and by category for the last 1 to 12 months.
- **📁 Study Resources**:
  - Upload documents, lecture notes, and study guides stored securely in MongoDB GridFS.
  - Public, private or course-only access (course-only files are shared with students who have that class on their schedule), tags, categories, and download counter.
- **🌓 Adaptive Theme**:
  - Follows the system setting, switches with one tap, and is saved to the account.

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v22.12 or newer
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
   ```bash
   cp .env.example .env.local
   ```
   Then set `MONGODB_URI` and `JWT_SECRET`. The file explains every option.

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open the Application:**
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

> **Demo account**: set `NEXT_PUBLIC_DEMO_MODE=true` to fill an empty database with sample data and a `student@example.com` / `Password123!` login. The password is public, so leave this off for a real deployment.

### Checks

```bash
npm run lint
npm run typecheck
npm test
```

The tests start a temporary MongoDB, downloading it on the first run. To use your own server instead, set `TEST_MONGODB_URI`; each run uses a new database and drops it afterwards.

---

## 🌐 Deploying to Vercel

1. **Push your repository** to GitHub, GitLab, or Bitbucket.
2. **Import the project** in the [Vercel Dashboard](https://vercel.com/new).
3. **Configure Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI`: Your MongoDB Atlas connection URI (`mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/lms_master?retryWrites=true&w=majority`)
   - `JWT_SECRET`: A strong random string (e.g. generated via `openssl rand -base64 32`)
   - `JWT_EXPIRES_IN`: `7d`
   - `COOKIE_SECURE`: `true`
   - Optional, for password reset: `MAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`
4. Click **Deploy**. Vercel will build and host both the frontend and API routes serverlessly.

---

## 📂 Project Structure

```text
├── app/
│   ├── api/v1/                # Next.js Serverless API Route Handlers
│   │   ├── analytics/         # Spending analytics endpoints
│   │   ├── assignments/       # Assignment CRUD & GridFS file handling
│   │   ├── auth/              # Signup, login, logout, me, password reset
│   │   ├── budgets/           # Monthly budget endpoints
│   │   ├── dashboard/         # Aggregated summary statistics
│   │   ├── exams/             # Exam scheduling CRUD
│   │   ├── health/            # Health check endpoint
│   │   ├── notifications/     # Notifications management
│   │   ├── resources/         # Cloud resources & GridFS download
│   │   ├── schedule/          # Class timetable CRUD
│   │   ├── transactions/      # Finance transactions
│   │   └── users/             # User profile, theme, and avatar
│   ├── (app)/                 # Signed-in pages, inside the app shell
│   ├── (auth)/                # Log in, sign up, password reset
│   ├── components/            # Reusable UI components & providers
│   ├── globals.css            # Colour tokens for both themes, shared classes
│   └── layout.tsx             # Root layout with providers & theme
├── lib/
│   ├── api.ts                 # Type-safe Axios client
│   ├── auth.ts                # Server-side JWT verification helper
│   ├── db.ts                  # Cached MongoDB connection singleton
│   ├── models/                # TypeScript Mongoose schemas
│   ├── seed.ts                # Demo data, in demo mode only
│   ├── server/                # Route helpers, files, mail, rate limits, reminders
│   └── validation.ts          # Zod schemas for every request
├── tests/                     # Unit and API tests
├── public/                    # Static assets
├── next.config.ts             # Next.js configuration
├── package.json               # Project manifest
└── tailwind.config.js         # Tailwind theme configuration
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
