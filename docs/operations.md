# Operations & Deployment Guide

## 1. Runtime Architecture & Dependencies
- **Runtime**: Node.js v20+ with `tsx` for TypeScript execution.
- **Port**: Single HTTP server listening on `PORT` (default `3000`).
  - In `development`, Express serves `/api/v1/*` (including `/api/v1/docs`) and mounts `vite.middlewares` for the React SPA.
  - In `production`, Express serves `/api/v1/*` (with `/api/v1/docs` disabled) and static assets from `dist/client`.
- **Database**: PostgreSQL (Supabase) via Prisma ORM (`@prisma/client` & `prisma`).

## 2. Environment Configuration
Defined in `.env.example` and validated on startup in `server/infrastructure/config/settings.ts` via `getSettings()`:

| Variable | Default (Dev) | Purpose |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Network interface / host address the HTTP server binds to |
| `PORT` | `3000` | HTTP server listening port (`1`–`65535`; keep `3000` for preview runtime) |
| `NODE_ENV` | `development` | Runtime mode (`development`, `production`, `test`); switches Vite dev middleware vs. static `dist/client` serving and log formatting |
| `DATABASE_URL` | Required | PostgreSQL connection string (Supabase Transaction Pooler on port `6543` with `?pgbouncer=true`) |
| `DIRECT_URL` | Supabase session/direct URL | Direct PostgreSQL connection string (port `5432`) used by Prisma CLI migrations |
| `JWT_SECRET` | Random 32-byte hex per process in dev | HMAC signing secret for JWT tokens (`>= 32` characters when set; required in `production`) |
| `JWT_ALGORITHM` | `HS256` | JWT signing algorithm (`HS256`, `HS384`, `HS512`) |
| `JWT_EXPIRES_MINUTES` | `10080` | Token expiration window in minutes (7 days default) |
| `BCRYPT_SALT_ROUNDS` | `12` | Cost factor (`4`–`16`) for bcrypt password hashing |
| `LOG_LEVEL` | `info` | Pino log level (`trace`, `debug`, `info`, `warn`, `error`, `fatal`, `silent`) |
| `LOG_FORMAT` | `pretty` | Pino log output format (`pretty` or `json`) |
| `CORS_ORIGIN` | `*` (dev) | Comma-separated allowed origins (parsed into `corsOriginsList`; cannot be `*` in `production`) |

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
- **API Documentation**: Available live in non-production environments at `/api/v1/docs` and raw OpenAPI JSON at `/api/v1/docs/openapi.json` (disabled when `NODE_ENV=production`).
