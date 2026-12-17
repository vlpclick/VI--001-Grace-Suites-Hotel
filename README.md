# Grace Suites Hotel

Grace Suites Hotel is a full-stack application with a **Next.js App Router** frontend (`frontend/`) and an **Express + TypeScript + PostgreSQL** backend API (`backend/`), backed by Supabase PostgreSQL and Supabase Auth.

## Project layout

```text
VI--001-Grace-Suites-Hotel/
├── backend/                    # Express + TypeScript REST API (/api/v1)
│   ├── .env.example
│   └── src/
│       ├── config/             # Environment, PostgreSQL pool, logger
│       ├── controllers/        # HTTP handlers (rooms, bookings, contact, admin, auth)
│       ├── middlewares/        # Auth (Supabase JWKS + local JWT), RBAC, rate limiting, errors
│       ├── routes/             # /api/v1 route definitions
│       └── services/           # Room availability, transactional bookings, inquiries, auth
├── frontend/                   # Next.js App Router UI & /api/v1 proxy
│   ├── .env.example
│   ├── prisma/                 # Prisma schema & room catalog seed
│   └── src/
│       ├── app/                # Pages, Server Actions & /api/v1/[...path] proxy
│       ├── components/         # Public hotel UI & /admin console
│       └── lib/                # Backend API client, admin guards & helpers
├── scripts/dev.mjs             # Concurrent dev runner for backend + frontend
└── docs/architecture.md
```

## Start locally

1. Install dependencies in both apps:
   ```sh
   npm run install:all
   ```
2. Configure environment variables:
   - Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, `SUPABASE_URL`, `SUPABASE_JWKS_URL`, and `ADMIN_EMAILS`.
   - Copy `frontend/.env.example` to `frontend/.env` (and `.env.local` if used) and set `BACKEND_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_JWKS_URL`, `ADMIN_EMAILS`, `DATABASE_URL`, `DIRECT_URL`, and `ROOM_*_INVENTORY`.
3. Run Prisma migrations and seed the room catalog:
   ```sh
   npm --prefix frontend run db:migrate -- --name init
   npm run db:seed
   ```
4. Start both the Express backend (`http://localhost:5000`) and Next.js frontend (`http://localhost:3000`):
   ```sh
   npm run dev
   ```

Verify the Express API health check at `http://localhost:5000/api/v1/health` (or via the Next.js proxy at `http://localhost:3000/api/v1/health`).
