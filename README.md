# Grace Suites Hotel

Full-stack web application for **Grace Suites Hotel**, built with **Next.js (App Router)** on the frontend and **Node.js (Express + TypeScript)** on the backend.

## Project Structure

```text
VI--001-Grace-Suites-Hotel/
├── .gitignore
├── package.json
├── README.md
├── docs/
│   └── architecture.md
├── frontend/                   # Next.js (App Router + TypeScript + shadcn/ui)
│   ├── .env.example
│   ├── components.json         # shadcn/ui configuration
│   ├── next.config.ts
│   ├── package.json
│   ├── postcss.config.mjs
│   ├── tsconfig.json
│   ├── public/
│   │   └── images/
│   │       ├── amenities/
│   │       ├── gallery/
│   │       ├── hero/
│   │       └── rooms/
│   └── src/
│       ├── app/                # Route segments, layouts & pages
│       ├── components/         # Reusable UI & domain components
│       ├── hooks/              # Custom React hooks
│       ├── lib/                # API client, constants, utilities
│       ├── services/           # Frontend API service wrappers
│       └── types/              # Shared TypeScript interfaces
└── backend/                    # Node.js + Express (Layered Architecture)
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    ├── src/
    │   ├── app.ts              # Express app configuration
    │   ├── server.ts           # Server bootstrap & graceful shutdown
    │   ├── config/             # Environment, database & logger setup
    │   ├── constants/          # Roles, booking statuses, room types
    │   ├── controllers/        # HTTP request/response handlers
    │   ├── jobs/               # Scheduled/background jobs
    │   ├── middlewares/        # Auth, validation, rate-limit, errors
    │   ├── models/             # Database schemas & models
    │   ├── routes/             # Versioned API route definitions
    │   ├── services/           # Core business logic
    │   ├── utils/              # Shared error/response helpers
    │   └── validators/         # Request payload validation schemas
    └── tests/
        ├── integration/
        └── unit/
```

## Getting Started

1. Install dependencies in both apps:
   ```bash
   npm run install:all
   ```
2. Configure environment variables:
   - Copy `frontend/.env.example` to `frontend/.env.local`
   - Copy `backend/.env.example` to `backend/.env`
   - Set `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `frontend/.env.local` to enable the admin console at `/admin`
3. Run development servers in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
