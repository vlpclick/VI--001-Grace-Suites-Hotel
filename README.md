# Grace Suites Hotel

Grace Suites Hotel is a full-stack application with a **Next.js App Router** frontend (`frontend/`) and an **Express + TypeScript + PostgreSQL** backend API (`backend/`).

## Project layout

```text
VI--001-Grace-Suites-Hotel/
├── backend/                    # Express + TypeScript REST API (/api/v1)
│   ├── .env.example
│   └── src/
│       ├── config/             # Environment, PostgreSQL pool & schema init, logger
│       ├── controllers/        # HTTP handlers (rooms, bookings, contact, admin, auth)
│       ├── middlewares/        # JWT auth, RBAC, rate limiting, errors
│       ├── routes/             # /api/v1 route definitions
│       └── services/           # Room availability, transactional bookings, inquiries, auth
├── frontend/                   # Next.js App Router UI & /api/v1 proxy
│   ├── .env.example
│   └── src/
│       ├── app/                # Pages, Server Actions & /api/v1/[...path] proxy
│       ├── components/         # Public hotel UI & /admin console
│       └── lib/                # Backend API client, admin guards & helpers
└── docs/architecture.md
```

## Start locally

1. Install dependencies in both apps:
   ```sh
   npm run install:all
   ```
2. Configure environment variables:
   - Copy `backend/.env.example` to `backend/.env.local` and set your PostgreSQL `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Copy `frontend/.env.example` to `frontend/.env.local` and set `BACKEND_URL`, the same `JWT_SECRET`, and `ADMIN_EMAILS`.
3. Start the Express backend (`http://localhost:5001`) and Next.js frontend (`http://localhost:3000`) in separate terminals:
   ```sh
   npm run dev:backend
   npm run dev:frontend
   ```
   On startup, `backend/` automatically creates any missing PostgreSQL tables (`users`, `rooms`, `bookings`, `payments`, `contact_inquiries`, `hotel_info`), seeds the 3 Grace Suites room categories if empty, and ensures the `ADMIN_EMAIL` account exists.

Verify the Express API health check at `http://localhost:5001/api/v1/health` (or via the Next.js proxy at `http://localhost:3000/api/v1/health`).
