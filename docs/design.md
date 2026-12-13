# System Design & Architecture

## 1. High-Level Architecture
The application is structured as a modular monolith using **Clean / Domain-Driven Architecture** on the backend and **Feature-Sliced Redux Toolkit** on the React frontend, served from a single Express + Vite host on port `3000`.

```mermaid
flowchart LR
    Browser["React 19 SPA (Vite + Redux Toolkit + Tailwind)"]
    API["Presentation Layer (/api/v1 Express Routers, Controllers, Zod Schemas & Middlewares)"]
    App["Application Layer (Use-Case Services, Ports & Pure TS DTO Contracts)"]
    Domain["Domain Layer (Entities, Value Objects, Validators, FinancialCalculator)"]
    Infra["Infrastructure Layer (Prisma Repositories, UnitOfWork, JwtTokenService, BcryptPasswordHasher, PinoLogger)"]
    DB[("PostgreSQL Database (Supabase)")]

    Browser -->|"HTTP JSON / Cookie + Bearer JWT"| API
    API --> App
    App --> Domain
    App --> Infra
    Infra -. implements .-> App
    Infra --> DB
```

### Architectural Principles Applied
- **SOLID**:
  - *Single Responsibility*: Feature-scoped modules under `server/presentation/http/api/v1/` (`system/`, `auth/`, `dashboard/`, `monthlyPlans/`, `incomes/`, `fixedExpenses/`, `variableExpenses/`, `monthlyReflections/`, `userSettings/`) co-locate `*.routes.ts`, thin `*.controller.ts` handlers, Zod `*.schemas.ts`, and OpenAPI `*.docs.ts` definitions composed in `api/v1/openapi.ts` (`buildV1Spec()`), Application services orchestrate workflows and transactions (`UnitOfWork`) using pure TypeScript DTO contracts (`application/dtos/`), Domain services (`financialCalculator`) perform pure financial math, and Infrastructure mappers translate Prisma models.
  - *Open/Closed*: Fixed Kakeibo pillars (`KAKEIBO_CATEGORIES`) and currency/date formatting registries allow extending display metadata without altering persistence logic.
  - *Dependency Inversion*: Application services depend on outbound port interfaces under `application/ports/` (`repositories/`, `logging/`, `security/`), implemented by `infrastructure/` and wired in the composition root (`server/dependencies.ts`) before being passed into `createExpressApp(dependencies)` (`server/presentation/http/app.ts`).
- **KISS / DRY / YAGNI**: Removed custom `Category`, `CategoryBudget`, `Note`, and generic `Transaction` abstractions in favor of the direct Kakeibo entities (`Income`, `FixedExpense`, `Expense`, `MonthlyPlan`, `MonthlyReflection`). Shared HTTP UUID and schema validation helpers live in `server/presentation/http/middlewares/validation.ts`, and formatting utilities live in `client/src/utils/formatters.ts`.

## 2. Data Flow Diagrams

### Level 0 Context DFD
```mermaid
flowchart LR
    User(["Authenticated User"])
    System["Kakeibo Personal Finance System"]
    DB[("PostgreSQL Ledger Store (Supabase)")]

    User -->|"Register / Login / Preferences"| System
    User -->|"Monthly Plan (Incomes, Fixed Expenses, Savings Goal, Pillar Budgets)"| System
    User -->|"Daily Variable Expenses (Needs, Wants, Culture, Unexpected)"| System
    User -->|"Month-End Reflection"| System
    System -->|"Dashboard Charts, Summaries, Expense Lists, Printable PDF Ledger, OpenAPI"| User
    System <-->|"ACID Read / Write via Prisma"| DB
```

### Level 1 Core Kakeibo Flow
```mermaid
flowchart TD
    P1["1.0 Auth & Session"] -->|"Verified userId"| P2["2.0 Monthly Plan Setup"]
    P1 -->|"Verified userId"| P3["3.0 Income & Fixed Expense Mgmt"]
    P1 -->|"Verified userId"| P4["4.0 Variable Expense Tracking"]
    P1 -->|"Verified userId"| P5["5.0 Dashboard & Summary Engine"]
    P1 -->|"Verified userId"| P6["6.0 Month-End Reflection"]

    P2 <-->|"MonthlyPlan"| DS1[("MonthlyPlans")]
    P3 <-->|"Income / FixedExpense"| DS2[("Incomes & FixedExpenses")]
    P4 <-->|"Expense (4 Pillars)"| DS3[("Expenses")]
    P6 <-->|"MonthlyReflection"| DS4[("MonthlyReflections")]

    DS1 --> P5
    DS2 --> P5
    DS3 --> P5
```

## 3. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ MonthlyPlan : "owns"
    User ||--|| UserSettings : "configures"
    MonthlyPlan ||--o{ Income : "receives"
    MonthlyPlan ||--o{ FixedExpense : "commits"
    MonthlyPlan ||--o{ VariableExpense : "tracks"
    MonthlyPlan ||--o| MonthlyReflection : "closes with"

    User {
        int id PK
        string firstName
        string lastName
        string email UK
        string password
        datetime lastLoginAt
        int loginCount
        int failLoginCount
        datetime createdAt
        datetime updatedAt
    }

    UserSettings {
        int id PK
        int userId FK, UK
        string currency
        string language
        string theme
        string dateFormat
        int firstDayOfWeek
    }

    MonthlyPlan {
        int id PK
        int userId FK
        int month
        int year
        decimal targetSavingsAmount
        decimal needsBudget
        decimal wantsBudget
        decimal cultureBudget
        decimal unexpectedBudget
        datetime createdAt
        datetime updatedAt
    }

    Income {
        int id PK
        int monthlyPlanId FK
        string source
        decimal amount
        datetime createdAt
        datetime updatedAt
    }

    FixedExpense {
        int id PK
        int monthlyPlanId FK
        string title
        decimal amount
        datetime createdAt
        datetime updatedAt
    }

    VariableExpense {
        int id PK
        int monthlyPlanId FK
        string title
        decimal amount
        string category "NEEDS | WANTS | CULTURE | UNEXPECTED"
        string date "YYYY-MM-DD"
        string notes "nullable"
        datetime createdAt
        datetime updatedAt
    }

    MonthlyReflection {
        int id PK
        int monthlyPlanId FK, UK
        string content
        datetime createdAt
        datetime updatedAt
    }
```

## 4. Typography & Light / Warm Dark Color System
Typography and theme tokens are defined via CSS custom properties in `client/src/index.css` (`:root, [data-theme="light"]` and `[data-theme="dark"]`), mapped to Tailwind v4 `@theme inline` tokens, and shared across ECharts palettes (`DashboardCharts.tsx`) and pillar appearance metadata (`PILLAR_COLORS` in `pillarAppearance.ts`):

- **Typography Stack**: `Zen Maru Gothic` (`--font-sans` / `--font-serif`) for UI, headings, and body text, `Nunito` (`--font-mono`) for tabular numeric figures, `Klee One` (`--font-hand`) for handwritten ruled notes and ledger highlights, and `Zen Antique` (`--font-stamp`) for the **振り返り済** hanko seals and circular pillar stamps.
- **Light Surfaces & Ink**: `surface-low` (`#F4F3EF`), `surface-medium` (`#EDEDEA`), `surface-high` (`#FFFFFF` / `#fffef9` paper, `#D9C4A7` brown kraft), `on-surface-high` (`#252422`), `on-surface-medium` (`#66615b`), `on-surface-low` (`#9a9a9a`), `primary` (`#403d39`).
- **Warm Dark Surfaces & Ink**: `surface-low` (`#161513`), `surface-medium` (`#262420`), `surface-high` (`#1E1D1A` dark paper, `#2B231A` dark kraft), `on-surface-high` (`#F4F3EF`), `on-surface-medium` (`#C6C1B8`), `on-surface-low` (`#969087`), `primary` (`#5E5850`, accent text `#D6CEC2`).
- **Semantic & Action**: `secondary` (`#51cbce`), `info` (`#51bcda`), `success` (`#6bd098`), `warning` (`#fbc658`), `danger` (`#ef8157`).
- **Kakeibo Pillar Accents**: `Needs` (`#3D5A80` / `#8FB0DA`), `Wants` (`#9A3F32` / `#E09185`), `Culture` (`#3F6B5A` / `#84BEAA`), `Unexpected` (`#B8892F` / `#DFBA72`).

