# 🌱 GrowFlow Dashboard

**Mission Control for LinkedIn Outreach**

A self-sustaining SaaS platform that generates and manages LinkedIn lead generation campaigns for B2B tech companies. The platform handles everything *except* the final manual send — research, personalization, sequencing, tracking, and reporting.

---

## Architecture

```
growflow-dashboard/
├── frontend/          # Vite + React 18 + TypeScript + TailwindCSS
│   ├── src/
│   │   ├── api/       # API client functions (axios)
│   │   ├── components/# Shared UI components
│   │   ├── contexts/  # React contexts (auth)
│   │   ├── hooks/     # Custom hooks (TanStack Query)
│   │   ├── pages/     # Route-level page components
│   │   ├── types/     # TypeScript type definitions
│   │   └── utils/     # Constants, formatters
│   └── ...
├── backend/           # Express + TypeScript + Turso/libSQL
│   ├── src/
│   │   ├── db/        # Turso client + query modules
│   │   ├── middleware/ # Auth (JWT), validation
│   │   ├── routes/    # REST API routes
│   │   ├── services/  # Business logic
│   │   └── types/     # Backend types
│   └── ...
├── .env.example       # Environment variable template
└── package.json       # Root scripts
```

---

## Quick Start

### Prerequisites

- Node.js >= 18
- npm >= 9
- A Turso database (or set `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` when available)

### Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Copy environment variables
cp .env.example backend/.env

# 3. Start both frontend and backend in development mode
npm run dev
```

### Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api/health

The Vite dev server proxies `/api` requests to the backend, so everything works from a single origin in development.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start both frontend and backend concurrently |
| `npm run dev:frontend` | Start Vite dev server only |
| `npm run dev:backend` | Start Express dev server only |
| `npm run build` | Build frontend + backend for production |
| `npm run start` | Start production backend |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vite 5, React 18, TypeScript, TailwindCSS 3 |
| **Routing** | React Router v6 |
| **State/Data** | TanStack Query (React Query) |
| **Charts** | Recharts |
| **Backend** | Express.js 4, TypeScript |
| **Database** | Turso (libSQL) — same as `team-db` CLI |
| **Auth** | JWT (jsonwebtoken + bcrypt) |
| **HTTP** | Axios (frontend) |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `TURSO_DATABASE_URL` | Yes | Turso/libSQL database URL |
| `TURSO_AUTH_TOKEN` | Yes | Turso authentication token |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | No | Token expiry (default: 24h) |
| `PORT` | No | Backend port (default: 3001) |
| `NODE_ENV` | No | `development` or `production` |
| `VITE_API_URL` | No | API URL for frontend (default: `/api/v1` via proxy) |

---

## Deployment

The frontend builds to static files (`frontend/dist/`). The backend compiles to `backend/dist/`.

For production:
```bash
npm run build
# Serve backend/dist + frontend/dist via Express or your preferred host
```

---

## Pages

| Route | Page | Description |
|---|---|---|
| `/login` | Login | JWT-based authentication |
| `/register` | Register | Create an account |
| `/dashboard` | Dashboard | KPI overview, active campaigns, today's targets |
| `/campaigns/:id` | Campaign Detail | Single campaign view with prospect queue |
| `/prospects` | Prospect Queue | Master prospect list — the "Mission Control" |
| `/analytics` | Analytics | Charts and KPIs |
| `/settings` | Settings | Profile and preferences |

---

## Project Status

- ✅ Architecture design complete
- ✅ Project scaffolded with full directory structure
- ✅ All configs, dependencies, and source stubs in place
- 🔄 Backend API routes implemented (needs Turso connection for full testing)
- 🔄 Frontend UI components built (connects to API)
- ⏳ Production deployment pending

---

*Built by the GrowFlow team*
