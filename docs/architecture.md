# Architecture Overview — Grace Suites Hotel

## Application & API

- **Frontend (`frontend/`)**: Next.js App Router with TypeScript. Public pages, guest reservation management, and the `/admin` console run in Next.js and communicate with `backend/` via `backendFetch()` (server-side) and `/api/v1/[...path]` (client proxy).
- **Backend (`backend/`)**: Express + TypeScript REST API listening on `PORT` (default `5000`) under `/api/v1`, connected directly to PostgreSQL (`DATABASE_URL`) via `pg`.
- **Database Schema (`frontend/prisma/schema.prisma`)**:
  - `rooms`: Room categories, single/double INR rates, inventory counts, and active status.
  - `bookings`: Guest details, dates, reference (`GS-...`), status (`REQUESTED`, `CONFIRMED`, `CANCELLED`), and quoted total.
  - `payments`: Selected payment method and pending payment record.
  - `contact_inquiries`: Website inquiries / leads and follow-up status.
  - `users` and `hotel_info`: Account records (`GUEST`, `STAFF`, `ADMIN`) and property settings.

## Authentication & Authorization

- **Admin Console (`/admin` & `/api/v1/admin/*`)**:
  - Authentication uses Supabase Auth (`@supabase/ssr`).
  - Authorization checks `app_metadata.role` (`admin` or `staff`), the `ADMIN_EMAILS` / `ADMIN_EMAIL` allowlist, or the `users.role` column in PostgreSQL (`ADMIN` or `STAFF`).
  - `backend/` verifies incoming `Authorization: Bearer <token>` JWTs against `SUPABASE_JWKS_URL` (ES256/RS256/EdDSA) or local HS256 JWTs.
- **Guest Self-Service (`/reservation`)**:
  - Guests look up and cancel reservations using both their booking reference and email address (verified with constant-time comparison and a 48-hour IST cancellation cutoff).

## API Endpoints (`/api/v1`)

- `GET /health` — Verifies PostgreSQL connectivity.
- `GET /hotel` — Reads `hotel_info`.
- `GET /payments/methods` — Lists accepted payment options.
- `GET /rooms`, `GET /rooms/:slug`, `GET /rooms/availability` — Reads active rooms and date-range availability.
- `POST /bookings` — Transactionally locks the room row (`FOR UPDATE`), checks overlapping reservations against `inventoryCount`, computes total from occupancy rate, and creates a booking + pending payment.
- `POST /reservations/lookup`, `POST /reservations/cancel` — Guest reservation lookup and 48-hour cutoff cancellation.
- `POST /contact` — Persists contact inquiries to `contact_inquiries`.
- `POST /auth/register`, `POST /auth/login`, `GET /guests/me`, `GET /guests/me/bookings` — Guest account registration, scrypt-verified login, and guest booking history.
- `GET /admin/overview`, `GET/PATCH /admin/leads`, `GET/PUT /admin/rooms`, `GET/PATCH /admin/reservations` — Role-protected admin endpoints (re-confirming a cancelled reservation locks the room row and validates available inventory).
