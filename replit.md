# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a full-stack Timetable Generator web app.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + Framer Motion

## Artifacts

### Timetable Generator (`artifacts/timetable-app`)
- Full-stack web app for generating and managing weekly study timetables
- Routes: `/` (login/signup), `/dashboard`, `/generate`, `/timetables/:id`, `/timetables/:id/edit`
- Auth: session-based using `express-session` + `bcryptjs`
- Preview path: `/`

### API Server (`artifacts/api-server`)
- Express 5 backend
- Routes: `/api/auth/*`, `/api/timetables/*`, `/api/healthz`
- Session authentication (no JWT, no Supabase — uses Replit's built-in PostgreSQL)
- Preview path: `/api`

## Database Schema

- **users**: id, email, password (hashed), name, created_at
- **timetables**: id, user_id (FK), name, subjects (JSONB), hours_per_day, preference, schedule (JSONB), created_at, updated_at

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/timetable-app run dev` — run frontend locally

## Environment Variables

- `SESSION_SECRET` — required for session encryption (set as Replit secret)
- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit database)

## Features

1. User auth (signup/login/logout) — session-based, persistent
2. Dashboard with stats (total timetables, subjects, study hours/week)
3. Timetable generator — subjects, hours/day, morning/evening/balanced preference
4. Save, edit, delete timetables
5. Dark mode toggle (persisted in localStorage)
6. Mobile responsive

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
