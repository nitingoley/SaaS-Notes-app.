# Multi-tenant Notes SaaS - Fullstack (Acme & Globex)

## Overview
This project implements a multi-tenant notes SaaS with:
- Shared-schema multi-tenancy (`tenantId` on user/note)
- JWT auth and role-based access (Admin, Member)
- Free plan: 3 notes per tenant. Pro: unlimited.
- Upgrade endpoint for Admins: POST /tenants/:slug/upgrade
- Health endpoint: GET /health -> { "status": "ok" }

Seeded test accounts (password: `password`):
- admin@acme.test (Admin, Acme)
- user@acme.test  (Member, Acme)
- admin@globex.test (Admin, Globex)
- user@globex.test  (Member, Globex)

## Run locally

### 1) Backend
1. `cd server`
2. `cp .env.example .env` and edit `MONGO_URL`, `JWT_SECRET` (and optionally PORT)
3. `npm install`
4. `npm run seed`   # creates tenants and test users
5. `npm run dev`    # starts server on PORT (default 4000)
6. Confirm health: `GET http://localhost:4000/health` -> `{ "status":"ok" }`

### 2) Frontend
1. `cd client`
2. `npm install`
3. If backend is on a different origin, set `VITE_API_BASE` env variable (e.g., `VITE_API_BASE=http://localhost:4000`)
4. `npm run dev` (default Vite port 5173)
5. Open `http://localhost:5173` and login with seeded accounts.

## Deployment (Vercel)
- Option A: Monorepo — create two projects: server and client or use Vercel monorepo routing.
- Set environment variables in Vercel:
  - `MONGO_URL` (Mongo Atlas)
  - `JWT_SECRET`
  - `NODE_ENV=production`
  - `VITE_API_BASE` (for the client project)
- Ensure `server/index.js` is used as serverless entrypoint for API project in Vercel. Enable CORS.

## Notes on multi-tenancy and security
- Server always uses `req.user.tenantId` (derived from token) to scope all queries. Never trust client-supplied tenant data.
- Role checks apply to upgrade route (Admin only).
- Limit middleware enforces note creation limit for Free plan.

## Endpoints (summary)
- POST /auth/login { email, password } -> { token, user }
- GET /health -> { status: "ok" }
- POST /tenants/:slug/upgrade (Admin only)
- POST /notes
- GET /notes
- GET /notes/:id
- PUT /notes/:id
- DELETE /notes/:id
