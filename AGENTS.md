# AGENTS.md

Guidelines for coding agents working in this Kakeibo personal finance repository.

## Commands
- `npm run check` — Typecheck both `client/tsconfig.json` and `server/tsconfig.json`, and run ESLint.
- `npm run build` — Build React SPA (`dist/`) and compile Node server (`dist-server/`).
- `npm run prisma:generate` / `npm run prisma:migrate` — Prisma commands (schema is at `server/infrastructure/database/prisma/schema.prisma`).
- Dev server runs via `tsx server/server.ts` on `HOST` (`0.0.0.0`) and `PORT` (`3000`). Do not leave `npm run dev` or `npm run start` running in agent shells if port `3000` is managed by the runtime.

## Backend Conventions (`server/`)
- **Clean Architecture boundaries**:
  - `domain/` — Pure entities, value objects (`Decimal`, `CalendarDate`, `CalendarMonth`, `KakeiboCategory`, `ReflectionStatus`), validators, and `FinancialCalculator`. Zero Prisma, Zod, or Express imports.
  - `application/` — Outbound port interfaces (`ports/`), pure TypeScript DTOs (`dtos/`), and use-case services (`services/`).
  - `infrastructure/` — Env settings (`config/settings.ts`), Prisma client/mappers/repositories/`UnitOfWork`, security (`BcryptPasswordHasher`, `JwtTokenService`), and logging (`PinoLogger`).
  - `presentation/http/` — Express app (`app.ts`), middlewares, shared OpenAPI helpers (`docs/`), and resource-grouped v1 modules under `api/v1/<resource>/` (`*.routes.ts`, `*.controller.ts`, `*.schemas.ts`, `*.docs.ts`) wired in `api/v1/index.ts` and `api/v1/openapi.ts`.
- **`NodeNext` ESM**: Always use explicit `.js` extensions on all relative imports inside `server/`.
- **Docs & Security**: Interactive Swagger UI (`/api/v1/docs`) must remain disabled when `NODE_ENV=production`. Keep secrets out of code and validate env config in `server/infrastructure/config/settings.ts`.

## Frontend Conventions (`client/src/`)
- Feature-sliced structure under `client/src/features/` with Redux Toolkit (`app/store.ts`), React Router (`routes/`), Axios client (`services/api.ts`), and shared UI primitives (`components/ui/common/`).
- Use Tailwind CSS and theme tokens in `client/src/index.css` (light and warm-dark `[data-theme="dark"]`). Avoid inline `style={...}` props.
- Keep all four i18n locale files (`en`, `ja`, `fil`, `ceb` in `client/src/services/i18n/locales/`) in sync using `{variable}` interpolation delimiters.

## Engineering Principles & Documentation
- Apply **SOLID**, **KISS**, **DRY**, and **YAGNI**; remove unused files, methods, and dependencies when refactoring.
- Keep `/docs/` (`requirements.md`, `design.md`, `technical.md`, `user_manual.md`, `operations.md`, `testing.md`) updated after code changes — refer to `/docs/` for detailed specs rather than duplicating them here.
