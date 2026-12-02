<div align="center">

# Blog App

**A full-stack blogging platform**

![Blog App capability overview](assets/readme/cover.svg)

[Live demo](https://blog-app-natc.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47a248?logo=mongodb)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748?logo=prisma)

</div>

## Overview

Full-stack blogging platform built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, MongoDB, NextAuth, and Firebase Storage.

**Live Demo:** [https://blog-app-natc.vercel.app/](https://blog-app-natc.vercel.app/)

## Tech stack

- **Framework:** Next.js 14, TypeScript, Tailwind CSS
- **Database & Auth:** Prisma, MongoDB, NextAuth (Credentials & Google OAuth)
- **Media & Editor:** Firebase Storage, ReactQuill

## Features

- Light/dark theme toggle and responsive layout
- Authentication and authorization (Credentials + Google OAuth)
- Create/edit posts with rich text and image uploads
- Paginated feed, popular posts, and category/tag filtering

## Product preview

[Open the live blog](https://blog-app-natc.vercel.app/) to explore its feed and navigation. The cover summarizes capabilities, not a screenshot. The live demo is the place to inspect the actual interface.

## Local development

1. Copy `.env.example` to `.env` and fill in your MongoDB, NextAuth, and Firebase values.
2. Install dependencies and generate the Prisma client:

```bash
npm ci
npx prisma generate
npm run dev
```
