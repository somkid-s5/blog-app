<div align="center">

# Blog App

**A full-stack blogging platform**

![Blog App capability overview](assets/readme/cover.svg)

[Previous demo URL](https://blog-app-natc.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47a248?logo=mongodb)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748?logo=prisma)

</div>

## Overview

A full-stack web development project with a public post feed, authenticated content editing and cloud-backed media. The repository includes Docker packaging and a sample environment file; the current code also updates the Sharp dependency for image processing.

## Tech stack

- **Framework:** Next.js 14.2, React 18, TypeScript 5, Tailwind CSS 3.4
- **Database & Auth:** Prisma 5.13, MongoDB, NextAuth 4 (Credentials & Google OAuth)
- **Media & Editor:** Firebase Storage, ReactQuill

## Features

- Light/dark theme toggle and responsive layout
- Authentication and authorization (Credentials + Google OAuth)
- Create/edit posts with rich text and image uploads
- Paginated feed, popular posts, and category/tag filtering

## Product preview

The previous public deployment is linked above for reference. The cover summarizes capabilities, not a screenshot. The previous demo URL did not return a validated public page during the December 5, 2026 capture attempt. Use local development with a separate test database; no new screenshot is claimed.

## Local development

1. Copy `.env.example` to `.env` and fill in your MongoDB, NextAuth, and Firebase values.
2. Install dependencies and generate the Prisma client:

```bash
npm ci
npx prisma generate
npm run dev
```

Open http://localhost:3000. Use a separate development database and Firebase project; never commit environment secrets.

## Verification

```bash
npm run lint
npm run build
```

## Packaging and limitations

A Node.js 20 Alpine Dockerfile and Compose configuration are included. Review environment requirements and dependency security before production use; the linked demo and historical project do not establish current production readiness.
