## Student Life Organizer

This project is a Student Life Organizer built with a Next.js frontend and an Express + MongoDB backend.

## Tech Stack

- Frontend: Next.js 15, React 19, TypeScript, Tailwind CSS
- UI helpers: Lucide React, Framer Motion, Headless UI, Swiper, React Hook Form, Zod
- Backend: Express.js, cookie-based auth, bcryptjs, jsonwebtoken, multer, Mongoose
- Storage: MongoDB collections with GridFS for uploaded files
- Theme support: client-side theme provider with persisted dark/light mode preference

## What It Includes

- Authentication: signup, login, logout, and current-user support
- Academic modules: dashboard, assignments, class schedule, exams, notifications
- Finance modules: budget tracker, transactions, spending analysis
- Resources: upload, list, download, and delete support
- Profile: read and update profile data
- Dark mode: a single top-right toggle button

## Running the Project

Frontend:

```bash
npm run dev
```

Backend:

```bash
npm run dev --prefix backend
```

## Notes

- The backend runs without Docker.
- Set `MONGODB_URI` in `backend/.env` before starting the backend.
- Resource uploads are stored in MongoDB GridFS instead of the local filesystem.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
