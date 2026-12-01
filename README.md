# Blog App

Full-stack blogging platform built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, MongoDB, NextAuth, and Firebase Storage.

**Live Demo:** [https://blog-app-natc.vercel.app/](https://blog-app-natc.vercel.app/)

## Tech Stack

- **Framework:** Next.js 14, TypeScript, Tailwind CSS
- **Database & Auth:** Prisma, MongoDB, NextAuth (Credentials & Google OAuth)
- **Media & Editor:** Firebase Storage, ReactQuill

## Features

- Light/dark theme toggle and responsive layout
- Authentication and authorization (Credentials + Google OAuth)
- Create/edit posts with rich text and image uploads
- Paginated feed, popular posts, and category/tag filtering

## Local Development

1. Copy `.env.example` to `.env` and fill in your MongoDB, NextAuth, and Firebase values.
2. Install dependencies and generate the Prisma client:

```bash
npm install
npx prisma generate
npm run dev
```
