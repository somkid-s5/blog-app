<div align="center">

# Chronicle — Editorial Blog App

**A modern full-stack editorial publishing platform built with Next.js 15 and Supabase**

[Live Demo](https://blog-app-natc.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Auth%20%2B%20Storage-3ECF8E?logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)

</div>

## Overview

Chronicle is a full-stack editorial blogging platform redesigned from the ground up with an **Editorial Minimal** interface, **Supabase Native** backend (PostgreSQL + Row Level Security, Supabase Auth, Supabase Storage), and **Tiptap** rich-text authoring.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components, Server Actions), React 19, TypeScript 5
- **Styling:** Tailwind CSS 3.4, `@tailwindcss/typography`, `next-themes` (Light / Dark mode), `lucide-react`
- **Backend & Auth:** Supabase (`@supabase/ssr`, PostgreSQL + RLS, Email/Password & Google OAuth, Supabase Storage)
- **Editor & Security:** Tiptap Rich Text Editor, `isomorphic-dompurify` HTML sanitization

## Features

- **Editorial Feed & Discovery:** Featured hero story, full-text search (`/?q=...`), category filtering (`/tag/[slug]`), accurate pagination, and Most Popular sidebar.
- **Rich Authoring (`/write`, `/edit/[slug]`):** Tiptap editor with formatting toolbar, inline image & cover image uploads to Supabase Storage, Draft / Published workflow, and Thai + English slug & reading-time support.
- **Reader Engagement (`/posts/[slug]`):** Sanitized article prose, automatic view counting, Likes, Bookmarks, Share link, and live Comments.
- **Author Studio (`/dashboard`, `/authors/[id]`):** Manage published stories, drafts, bookmarks, and update author profile & avatar.

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon/publishable key.
2. Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Verification

```bash
npm run lint
npm run build
```
