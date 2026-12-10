# Architecture Overview — Grace Suites Hotel

## Frontend (`frontend/`)
- **Framework**: Next.js (App Router) with TypeScript.
- **Route Groups**:
  - `(marketing)`: Public hotel showcase pages (rooms, suites, dining, amenities, gallery, about, contact).
  - `(booking)`: Reservation flow and confirmation pages.
  - `(auth)`: Guest login and registration.
  - `account/`: Authenticated guest portal (upcoming/past bookings, profile).
  - `admin/`: Staff & management dashboard for rooms and reservations.

## Backend (`backend/`)
- **Runtime & Framework**: Node.js + Express + TypeScript using a layered architecture:
  1. **Routes** (`src/routes/`) map HTTP endpoints and attach middleware.
  2. **Middlewares** (`src/middlewares/`) handle auth, RBAC, validation, rate limiting, and global errors.
  3. **Controllers** (`src/controllers/`) parse validated requests and return standardized `ApiResponse` payloads.
  4. **Services** (`src/services/`) encapsulate business logic (availability checks, pricing, emails, payments).
  5. **Models** (`src/models/`) define domain data structures and database persistence.
  6. **Jobs** (`src/jobs/`) run background tasks such as expiring unpaid holds and sending pre-arrival reminders.
