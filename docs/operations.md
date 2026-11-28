# Operations & Deployment Guide

## 1. Runtime Architecture & Dependencies
- **Runtime**: Node.js v20+ with `tsx` for TypeScript execution.
- **Port**: Single HTTP server listening on `PORT` (default `3000`).
  - In `development`, Express serves `/api/v1/*` (including `/api/v1/docs`) and mounts `vite.middlewares` for the React SPA.
  - In `production`, Express serves `/api/v1/*` (including `/api/v1/docs`) and static assets from `dist/client`.
- **Database**: PostgreSQL (Supabase) via Prisma ORM (`@prisma/client` & `prisma`).

## 2. Environment Configuration
Defined in `.env.example` and `server/.env.example`:

| Variable | Default (Dev) | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server listening port |
| `NODE_ENV` | `development` | Switches Vite dev middleware vs. static `dist/client` serving and log verbosity |
| `DATABASE_URL` | Supabase pooler URL | PostgreSQL connection string (Supabase Transaction Pooler on port `6543` with `?pgbouncer=true`) |
| `DIRECT_URL` | Supabase session/direct URL | Direct PostgreSQL connection string (port `5432`) used by Prisma CLI migrations |
| `JWT_SECRET` | Dev fallback in `config.ts` | HMAC signing secret for JWT tokens (must be strong & unique in production) |
| `JWT_EXPIRES_IN` | `7d` | Token expiration window |
| `CORS_ORIGIN` | `*` (dev) | Allowed origins for CORS middleware |

## 3. Database Management Procedures
- **Generate Prisma Client**:
  ```bash
  npm run prisma:generate
  ```
- **Apply Pending Migrations (Production / CI)**:
  ```bash
  npx prisma migrate deploy --schema=server/infrastructure/database/prisma/schema.prisma
  ```
- **Create & Apply Development Migration**:
  ```bash
  npx prisma migrate dev --schema=server/infrastructure/database/prisma/schema.prisma
  ```
- **Seed Demo User**:
  ```bash
  npm run prisma:seed
  ```
  Seeds `john.doe@gmail.com` (`johndoe1234`) and guarantees `UserSettings` rows exist for all users.

## 4. Build, Start & Container Deployment
### Bare-Metal / Node Deployment
```bash
npm ci
npm run prisma:generate
npx prisma migrate deploy --schema=server/infrastructure/database/prisma/schema.prisma
npm run build
npm run start
```

### Docker Compose Deployment
```bash
docker compose up --build -d
```
- Connects to your configured `DATABASE_URL` and `DIRECT_URL` PostgreSQL instance.
- Stop with `docker compose down`.

## 5. Monitoring & Diagnostics
- **Health Endpoint**: `GET /api/v1/health` returns HTTP `200` with `{ success: true, data: { status: "ok", service: "kakeibo-api", timestamp } }`.
- **Structured Logging**: `pino` writes structured request and error logs (`server/infrastructure/logging/pinoLogger.ts`), automatically attaching request IDs via `observability.ts`.
- **API Documentation**: Available live at `/api/v1/docs` and raw OpenAPI JSON at `/api/v1/docs/openapi.json`.
