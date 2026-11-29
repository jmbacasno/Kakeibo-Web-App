# Kakeibo Personal Finance Web Application

A full-stack personal finance journal modeled on the traditional Japanese **Kakeibo (家計簿)** budgeting method: **Plan · Track · Review · Reflect**.

Every monthly plan follows the classic Kakeibo workflow:
1. Record one or more **Income** sources (`source`, `amount`).
2. Deduct **Fixed Expenses** (`title`, `amount`, e.g., rent, utilities, subscriptions).
3. Set a **Target Savings** goal (`targetSavings` in domain/DB, `savingsGoal` in API DTOs).
4. Allocate the remaining allowance across the four fixed Kakeibo pillars (**Needs**, **Wants**, **Culture**, **Unexpected**).
5. Log daily **Variable Expenses** (`title`, `amount`, `category`, `date`, optional `notes`) against those four pillars.
6. Close the month with a **Monthly Reflection** answering the four Kakeibo questions (`incomeNote`, `savingsNote`, `spendingNote`, `improvementNote`) with `DRAFT` or `COMPLETED` status. Marking a reflection `COMPLETED` captures a financial snapshot and locks the monthly plan and its transactions until reopened as `DRAFT`.

## Technology Stack

- **Frontend**: React 19 (TypeScript), Vite, Redux Toolkit, React Redux, React Router DOM, Axios, Tailwind CSS, ECharts, i18next, Lucide React, browser print-to-PDF
- **Backend**: Node.js (TypeScript), Express.js, Prisma ORM, PostgreSQL (Supabase / local Docker Postgres), Decimal.js, JWT authentication, bcryptjs, Zod validation, Pino logging, Swagger / OpenAPI 3.0

## Project Structure

```text
├── client/
│   ├── src/
│   │   ├── app/          # Redux store & typed hooks
│   │   ├── components/   # Reusable UI components
│   │   ├── features/     # Redux slices & feature modules (auth, dashboard, expenses, fixedExpenses, incomes, plans, reflections, settings, theme)
│   │   ├── layouts/      # Workspace shell & navigation
│   │   ├── pages/        # Route pages (Landing, SignIn, CreateAccount, Dashboard, MonthlyPlan, Expenses, Reflections, History, Print, Account, Settings, Help)
│   │   ├── routes/       # ProtectedRoute wrapper
│   │   ├── services/     # Axios API client & i18n
│   │   ├── types/        # Shared frontend domain TypeScript interfaces
│   │   └── utils/        # Currency, date, & Kakeibo pillar helpers
│   ├── .env.example      # Client environment variables notes
│   ├── index.html        # Client HTML entry point
│   ├── tsconfig.json     # Client TypeScript configuration
│   └── vite.config.ts    # Vite & Tailwind CSS configuration
├── docker/
│   ├── Dockerfile        # Multi-stage Docker build (dev with hot reload & prod build)
│   ├── compose.dev.yml   # Dev Compose stack (Vite HMR + tsx watch + PostgreSQL)
│   ├── compose.prod.yml  # Production Compose stack (compiled client + server)
│   ├── .env.example      # Docker environment template
│   ├── .env.dev          # Local Docker development env vars
│   └── .env.prod         # Production Docker env vars template
├── docs/                 # System requirements, design, technical, user manual, operations, & testing docs
├── server/
│   ├── domain/           # Pure entities (User, UserSettings, MonthlyPlan, Income, FixedExpense, VariableExpense, MonthlyReflection), value objects (Email, CalendarDate, CalendarMonth, Decimal, etc.), domain errors, & FinancialCalculator
│   ├── application/      # Outbound ports, DTOs, planLockGuard, & use-case services
│   ├── infrastructure/
│   │   ├── database/
│   │   │   └── prisma/   # Prisma schema, migrations, client, mappers, repositories, UnitOfWork, prismaErrorStrategy, & seed
│   │   ├── logging/      # Pino logger with AsyncLocalStorage trace IDs
│   │   ├── security/     # BcryptPasswordHasher & JwtTokenService
│   │   └── config.ts     # Environment & database configuration
│   ├── presentation/     # Express app factory, Zod schemas, controllers, middlewares, OpenAPI docs, & /api/v1 routers
│   ├── .env.example      # Server environment variables template
│   ├── dependencies.ts   # Composition root wiring Clean Architecture layers
│   ├── server.ts         # Express /api/v1 + Vite middleware / static server entrypoint (port 3000)
│   └── tsconfig.json     # NodeNext TypeScript configuration for the server
├── .env.example          # Root environment variables template (for Prisma CLI & server)
└── package.json
```

## Setup & Installation

### 1. Install Dependencies

```bash
npm install
```

(`postinstall` runs `prisma generate` automatically.)

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (used by Prisma CLI and server config) and optionally `server/.env.example` to `server/.env`:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Supported environment variables:
- `NODE_ENV=development` (`development` | `production`)
- `DATABASE_URL` (PostgreSQL / Supabase transaction pooler connection string with `?pgbouncer=true`)
- `DIRECT_URL` (PostgreSQL / Supabase direct or session pooler connection string on port `5432` for Prisma migrations)
- `JWT_SECRET="..."` (minimum 32 characters; **required** when `NODE_ENV=production`)
- `JWT_ALGORITHM="HS256"` (`HS256` | `HS384` | `HS512`)
- `JWT_EXPIRES_MINUTES=10080` (token and auth cookie lifetime in minutes; default `10080` = 7 days)
- `JWT_ISSUER` / `JWT_AUDIENCE` (optional JWT issuer and audience validation claims)
- `BCRYPT_SALT_ROUNDS=12` (bcrypt cost factor; default `12`)
- `LOG_LEVEL="info"` (`trace` | `debug` | `info` | `warn` | `error` | `fatal` | `silent`)
- `LOG_FORMAT="pretty"` (`pretty` | `json`)
- `CORS_ORIGIN="*"` (comma-separated allowlist or `*`)

> Note: The server always listens on port `3000` to match the unified runtime environment.

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Database Migrations

```bash
npm run prisma:migrate
```

For production/CI environments without creating a new migration:

```bash
npm run prisma:deploy
```

### 5. Seed Default Account

Running the seed script creates a default user (`email: john.doe@gmail.com`, `password: johndoe1234`) with default `UserSettings`:

```bash
npm run prisma:seed
```

### 6. Start the Application

#### Development (Unified Express API + Vite Dev Server on port 3000)

```bash
npm run dev
# or with automatic backend restart on server/ edits:
npm run dev:watch
```

#### Production Build & Start

Build both the React client (`dist/`) and compiled Node server (`dist-server/`), then start the production server:

```bash
npm run build
npm run start
```

> **Troubleshooting `npm run start` after building:**
> - **`EADDRINUSE: address already in use 0.0.0.0:3000`**: Another process (such as `npm run dev` or an existing preview server) is already listening on port `3000`. Stop that process before running `npm run start`.
> - **`JWT_SECRET environment variable must be set in production`**: Production mode refuses to fall back to the default dev secret. Set `JWT_SECRET` (32+ chars) and `DATABASE_URL` in `.env` or `server/.env`.
> - **`Cannot find module .../dist-server/server.js`**: Run `npm run build` (which runs both `build:client` and `build:server`) before `npm run start`.
> - **Running in AI Studio preview**: The preview environment already keeps a dev server running on port `3000`, so running `npm run start` inside the preview shell will hit `EADDRINUSE`. Use `npm run build` / `npm run lint` to verify builds there, or run locally / in Docker.

### Run Locally with Docker

#### Development (with Hot Reload & Local PostgreSQL)

```bash
docker compose -f docker/compose.dev.yml --env-file docker/.env.dev up --build
```

#### Production (Built Client & Compiled Server)

Fill in your database and `JWT_SECRET` values in `docker/.env.prod`, then run:

```bash
docker compose -f docker/compose.prod.yml --env-file docker/.env.prod up --build -d
```

### 7. Lint, Typecheck & Build Verification

```bash
npm run check   # runs typecheck (client + server) and ESLint
npm run build   # builds client (dist/) and server (dist-server/)
```

## API Prefix

All backend REST endpoints are mounted under `/api/v1`:
- `/api/v1/health` (`GET`)
- `/api/v1/auth` (`POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /account`, `PUT /password`)
- `/api/v1/monthly-plans` (`GET`, `GET /current`, `GET /:id`, `GET /:id/summary`, `POST`, `PUT /:id`)
- `/api/v1/incomes` (`GET ?planId=`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`)
- `/api/v1/fixed-expenses` (`GET ?planId=`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`)
- `/api/v1/variable-expenses` (`GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`)
- `/api/v1/monthly-reflections` (`GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`)
- `/api/v1/dashboard` (`GET ?year=&month=&include=`)
- `/api/v1/user-settings` (`GET`, `PUT`, `PATCH`)
- Interactive Swagger UI: `/api/v1/docs` (`/api/v1/docs/openapi.json` for OpenAPI 3.0 JSON)
