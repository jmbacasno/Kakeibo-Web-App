# Technical Specification

## 1. Domain Rules & Financial Calculation Logic
All financial calculations live in `server/domain/services/financialCalculator.ts` (`FinancialCalculator`, constructed with a persisted `MonthlyPlan` and exposing `getTotalIncome()`, `getTotalFixedExpenses()`, `getSavingGoals()`, `getSpendableAmount()`, `getTotalBudgetAllocated()`, `getUnallocatedAmount()`, `getActualSavingsAmount()`, `getCategoryBreakdown()`, `getDailySpending()`, `getWeeklySpending(firstDayOfWeek)`, `getTopExpenses(limit, category?)`, `getRecentExpenses(limit, category?)`, and `getSummary()`) using `server/domain/valueObjects/decimal.ts` (`decimal.js`, `toNumber(value, decimalPlaces = 2)`), without any Prisma or infrastructure dependency in the domain layer.

### Kakeibo Formulas
Given a `MonthlyPlan` with `targetSavings`, `budgets` (`Record<KakeiboCategory, Decimal>`), associated `incomes[]`, `fixedExpenses[]`, and `variableExpenses[]`:

1. `totalIncome = Σ incomes[i].amount`
2. `totalFixedExpenses = Σ fixedExpenses[i].amount`
3. `availableForVariables = totalIncome - totalFixedExpenses - savingsGoal`
4. `totalAllocatedBudget = needsBudget + wantsBudget + cultureBudget + unexpectedBudget`
5. `totalVariableExpenses = Σ expenses[i].amount`
6. `totalExpenses = totalFixedExpenses + totalVariableExpenses`
7. `actualSavings = totalIncome - totalExpenses`
8. `remainingBudget = totalAllocatedBudget - totalVariableExpenses`
9. `allocationDifference = totalAllocatedBudget - availableForVariables` (`allocationExceedsAvailable = allocationDifference > 0`)
10. `savingsProgressPercent = savingsGoal > 0 ? round1(max(0, actualSavings) / savingsGoal * 100) : 0`
11. `categoryBreakdown`: Ordered fixed array `[NEEDS, WANTS, CULTURE, UNEXPECTED]`, each reporting:
    - `allocatedAmount`, `actualSpent`, `remainingBudget = allocatedAmount - actualSpent`
    - `utilizationPercent`, `isOverBudget = actualSpent > allocatedAmount`, `hasZeroAllocation = allocatedAmount <= 0`

### Date Boundary Enforcement & Value Objects
- **Value Objects**: Dates are modeled as immutable `CalendarDate` (`YYYY-MM-DD`) and monthly periods as `CalendarMonth` (`YYYY-MM`).
- **Database Storage**: `VariableExpense.date` is persisted as a strict `"YYYY-MM-DD"` string in PostgreSQL, while audit timestamps (`createdAt`, `updatedAt`, `lastLoginAt`) remain `DateTime`.
- **Expenses**: `date` (`CalendarDate`) must fall strictly within the parent `MonthlyPlan`'s `CalendarMonth`, enforced via `MonthlyPlan.containsDate(date)` and `MonthlyPlan.assertContainsDate(date)`.
- **Incomes & Fixed Expenses**: Scoped directly to their parent `MonthlyPlan` (`CalendarMonth`) with no per-entry date attribute, following the traditional monthly Kakeibo ledger model.
- **Reflection Completion Lock**: Each `MonthlyPlan` may have one `MonthlyReflection` with `status` (`DRAFT` | `COMPLETED`), four optional Kakeibo question notes (`incomeNote`, `savingsNote`, `spendingNote`, `improvementNote`), and seven snapshot metrics (`totalIncome`, `totalFixedExpenses`, `needsSpent`, `wantsSpent`, `cultureSpent`, `unexpectedSpent`, `actualSavings`) that stay `null` while `DRAFT` and are captured when `COMPLETED`. While a plan's reflection is `COMPLETED`, modifying the plan, incomes, fixed expenses, or variable expenses is blocked (`409 CONFLICT`) until the reflection is returned to `DRAFT` or deleted.

## 2. Algorithmic Flowcharts

### Monthly Plan Creation Workflow (`MonthlyPlanService.createPlan`)
```mermaid
flowchart TD
    A["POST /api/v1/plans"] --> B["Parse & Validate DTO (month, year, savingsGoal, 4 pillar budgets, optional incomes[], fixedExpenses[])"]
    B --> C{"Existing plan for (userId, month, year)?"}
    C -- Yes --> D["Throw ConflictError (409)"]
    C -- No --> E["Begin UnitOfWork Transaction"]
    E --> F["Insert MonthlyPlan + child Income[] + child FixedExpense[]"]
    F --> G["Commit Transaction & Compute PlanSummary"]
    G --> H["Return 201 { success: true, data: { plan } }"]
```

### Variable Expense Mutation Workflow (`VariableExpenseService.createVariableExpense`)
```mermaid
flowchart TD
    A["POST /api/v1/variable-expenses"] --> B["Validate DTO: category in [NEEDS,WANTS,CULTURE,UNEXPECTED], amount > 0, title, optional notes, date"]
    B --> C["Verify MonthlyPlan exists and plan.userId === authUserId"]
    C -- Missing --> D["Throw NotFoundError (404)"]
    C -- Owned --> E{"plan.containsDate(date)?"}
    E -- No --> F["Throw DomainError via assertContainsDate (400)"]
    E -- Yes --> G["Persist Expense date as YYYY-MM-DD string in Repository"]
    G --> H["Return 201 { success: true, data: { expense } }"]
```

## 3. REST API Specifications (`/api/v1`)
All endpoints return `{ success: true, data: ... }` on success or `{ success: false, code, message, error, details? }` on failure. Interactive OpenAPI 3.0 documentation is served at `/api/v1/docs` (`/api/v1/docs/openapi.json`) when `NODE_ENV !== "production"`.

| Group | Method & Path | Description | Auth |
| --- | --- | --- | --- |
| System | `GET /api/v1/health` | Service health check | Public |
| Auth | `POST /api/v1/auth/register` | Create account + default settings, issue JWT | Public |
| Auth | `POST /api/v1/auth/login` | Authenticate user, issue JWT + `kakeibo_token` cookie | Public |
| Auth | `POST /api/v1/auth/logout` | Clear session cookie | Public |
| Auth | `GET /api/v1/auth/me` | Fetch authenticated user profile | Required |
| Auth | `PUT /api/v1/auth/account` | Update `firstName`, `lastName`, `email` | Required |
| Auth | `PUT /api/v1/auth/password` | Change password with current password verification | Required |
| Auth | `DELETE /api/v1/auth/account` | Permanently delete user account, plans, incomes, expenses, reflections, and settings, and clear session cookie | Required |
| Plans | `GET /api/v1/plans` | List all monthly plans with incomes and fixed expenses | Required |
| Plans | `GET /api/v1/plans/current?month=&year=` | Fetch plan for specified or current month/year (`plan \| null`) | Required |
| Plans | `GET /api/v1/plans/:id` | Fetch single monthly plan by ID | Required |
| Plans | `GET /api/v1/plans/:id/summary` | Fetch computed `PlanSummary` for plan | Required |
| Plans | `POST /api/v1/plans` | Create monthly plan (with optional initial incomes & fixedExpenses) | Required |
| Plans | `PUT /api/v1/plans/:id` | Update `savingsGoal`, four pillar budgets, and optionally sync `incomes[]` & `fixedExpenses[]` | Required |
| Incomes | `GET /api/v1/incomes?planId=` | List incomes for a monthly plan | Required |
| Incomes | `GET /api/v1/incomes/:id` | Get single income entry | Required |
| Incomes | `POST /api/v1/incomes` | Add an income entry (`monthlyPlanId`, `source`, `amount`) | Required |
| Incomes | `PUT /api/v1/incomes/:id` | Update an income entry | Required |
| Incomes | `DELETE /api/v1/incomes/:id` | Delete an income entry | Required |
| FixedExpenses | `GET /api/v1/fixed-expenses?planId=` | List fixed expenses for a monthly plan | Required |
| FixedExpenses | `GET /api/v1/fixed-expenses/:id` | Get single fixed expense | Required |
| FixedExpenses | `POST /api/v1/fixed-expenses` | Add a fixed expense (`monthlyPlanId`, `title`, `amount`) | Required |
| FixedExpenses | `PUT /api/v1/fixed-expenses/:id` | Update a fixed expense | Required |
| FixedExpenses | `DELETE /api/v1/fixed-expenses/:id` | Delete a fixed expense | Required |
| VariableExpenses | `GET /api/v1/variable-expenses` | Paginated variable expenses (`planId`, `category`, `startDate`, `endDate`, `search`, `sortBy` [`date \| title \| amount`], `sortOrder`, `page`, `limit`) plus filtered aggregate `summary` (`totalAmount`, `byCategory`) | Required |
| VariableExpenses | `GET /api/v1/variable-expenses/:id` | Get single variable expense | Required |
| VariableExpenses | `POST /api/v1/variable-expenses` | Record expense in `NEEDS \| WANTS \| CULTURE \| UNEXPECTED` | Required |
| VariableExpenses | `PUT /api/v1/variable-expenses/:id` | Update an existing expense | Required |
| VariableExpenses | `DELETE /api/v1/variable-expenses/:id` | Delete a variable expense | Required |
| Reflections | `GET /api/v1/monthly-reflections` | List reflections (filterable by `planId`, `month`, `year`) | Required |
| Reflections | `GET /api/v1/monthly-reflections/:id` | Get reflection by ID | Required |
| Reflections | `POST /api/v1/monthly-reflections` | Create reflection (`DRAFT \| COMPLETED`, 4 question notes; one per `monthlyPlanId`) | Required |
| Reflections | `PUT /api/v1/monthly-reflections/:id` | Update reflection status and four question notes (captures/clears snapshot) | Required |
| Reflections | `DELETE /api/v1/monthly-reflections/:id` | Delete reflection | Required |
| Dashboard | `GET /api/v1/dashboard?year=&month=&include=` | Selective monthly dashboard (`plan`, `planSummary`, `categoryBreakdown`, `dailySpending`, `weeklySpending`, `topVariableExpenses`, `recentVariableExpenses`, `reflection`, `previousMonthReflection`, `previousMonthPlanSummary`, `availableMonths`) | Required |
| Settings | `GET /api/v1/settings` | Fetch user preferences (creates defaults if absent) | Required |
| Settings | `PUT /api/v1/settings` | Update `currency`, `language`, `theme`, `dateFormat`, `firstDayOfWeek` | Required |

## 4. Module Breakdown
- **Backend (`server/`)**:
  - `domain/valueObjects/`: `decimal.ts` (`Decimal` constructor/type cloned from `decimal.js` with `precision: 28`, `ROUND_HALF_UP`, and non-exponential `toString()`, plus `toDecimal`, `toDecimalOrZero`, `sumDecimals`, and `toNumber` helpers), `calendarDate.ts` (`CalendarDate` & `WeekOfMonth`, parsed via `fromString`), `calendarMonth.ts` (`CalendarMonth`, parsed via `fromString`), `kakeiboCategory.ts` (`KAKEIBO_CATEGORIES`, `KakeiboCategory` union, `KAKEIBO_CATEGORY_LABELS`, and `parseKakeiboCategory`), and `reflectionStatus.ts` (`REFLECTION_STATUSES`, `ReflectionStatus` union, and `parseReflectionStatus`).
  - `domain/entities/`: `user/`, `userSettings/`, `monthlyPlan/` (`MonthlyPlan` with `CalendarMonth`, `targetSavings`, `budgets: Record<KakeiboCategory, Decimal>`, and validation methods `validate`, `containsDate`, `assertContainsDate`), `income/` (`source`, `amount`), `fixedExpense/` (`title`, `amount`), `variableExpense/` (`CalendarDate`, `KakeiboCategory`), `monthlyReflection/` (`MonthlyReflection` with `ReflectionStatus`, four Kakeibo notes, and seven snapshot fields, plus domain error classes and validators).
  - `domain/services/`: `financialCalculator.ts`.
  - `application/ports/`:
    - `repositories/`: `fixedExpenseRepositoryInterface.ts`, `incomeRepositoryInterface.ts`, `monthlyPlanRepositoryInterface.ts`, `monthlyReflectionRepositoryInterface.ts`, `unitOfWorkInterface.ts`, `userRepositoryInterface.ts`, `userSettingsRepositoryInterface.ts`, `variableExpenseRepositoryInterface.ts`.
    - `logging/`: `loggerInterface.ts`.
    - `security/`: `passwordHasherInterface.ts`, `tokenServiceInterface.ts`.
  - `application/dtos/` & `application/services/`: Pure TypeScript input/output DTO contracts (`*InputDTO`, `*QueryDTO`, `*DTO` guarded by `ensurePersistedEntity` on `fromEntity`) and use-case orchestration services (framework- and Zod-free).
  - `infrastructure/`: `config/settings.ts` (Zod-validated, frozen `Settings` via `parseSettings(source)` and cached `getSettings()` with production `JWT_SECRET`/`CORS_ORIGIN` checks and per-process `crypto.randomBytes(32)` dev JWT fallback), Prisma ORM client, entity mappers, concrete repositories, `PrismaUnitOfWork`, `BcryptPasswordHasher` (`bcryptPasswordHasher.ts`), `JwtTokenService` (`jwtTokenService.ts`), `PinoLogger` (`pinoLogger.ts`).
  - `presentation/http/`: Express app factory (`app.ts` accepting `ExpressAppDependencies`), `docs/` (`mountDocs.ts` Swagger UI router + `commonResponses.ts` transport-generic OpenAPI schemas, error refs, and `extendZodWithOpenApi(z)`), `middlewares/`, and `api/v1/`:
    - `index.ts` (`createV1Routes(dependencies)` composing controllers, mounting system and resource routers, and exposing `/docs` only when `nodeEnv !== "production"`).
    - `openapi.ts` (`V1DocsContext`, `OpenAPIRegistry` setup, security schemes, and `buildV1Spec()` via `@asteasolutions/zod-to-openapi`).
    - Per-resource modules (`system/`, `auth/`, `dashboard/`, `monthlyPlans/`, `incomes/`, `fixedExpenses/`, `variableExpenses/`, `monthlyReflections/`, `userSettings/`), each co-locating `*.routes.ts`, `*.controller.ts`, `*.schemas.ts`, and `*.docs.ts` (except `system/`, which holds `system.routes.ts` and `system.docs.ts`).
  - `dependencies.ts` & `server.ts`: Top-level DI composition root (`createDependencies(settings)`) and HTTP/Vite bootstrap entrypoint (`startServer()` resolving `getSettings()`, attaching dev/prod/test client handling via `serveClient()`, awaiting socket bind, and coordinating graceful shutdown across Vite, HTTP connections, and Prisma).
- **Frontend (`client/src/`)**:
  - `app/`: Redux `store.ts` & typed `hooks.ts`.
  - `features/`: `auth`, `dashboard` (includes `nextStep.ts` priority resolver), `plans` (includes atomic plan, income, & fixed-expense sync), `expenses` (`expenseService.fetchAllForUser` paginated full-ledger fetch), `reflections`, `settings` (includes `SettingsModal`, `AccountTabContent` with **Data zone** aggregate JSON export via `exportAccountData` bundling `account.settings`, `overview`, and `monthlyPlans[]` aggregates with `budgets`, `summary`, `incomes`, `fixedExpenses`, `variableExpenses`, and `reflection`, `PreferencesTabContent`, `SettingsGroup`, `SettingsFieldRow`, `ThemeSegmentedControl`, `LanguageSwitcher`), `theme`.
  - `components/`: shared UI primitives (`ui/common/`, including React Aria `Button`, `Dialog`, `ListBox`, `Menu`, `Popover`, `Sheet`, and responsive `Image` with skeleton loading + fallback), `AppHeader` (desktop 3-column header + mobile 64px bar with controlled `ListBox` grid Popover/Bottom Sheet month picker and profile menu showing user name and email), `NextStepBanner` & `SealedNextStepBanner` (contextual status banner supporting `reflectLastMonth`, `sealed`, `readyToReflect`, and `recording` with optional `useDismissedBanner` persistence), `ToastProvider`, `LoadingSkeleton`, `FurikaeriHankoStamp`, `PillarStamp`.
  - `hooks/`: `useMediaQuery` responsive breakpoint hook used by `AppHeader` to switch between desktop Popover and mobile Bottom Sheet; `useDismissedBanner` `localStorage`-persisted banner dismissal hook (`useSyncExternalStore`) keyed per user and period and reset on month reopen/re-seal.
  - `pages/`: `LandingPage`, `SignInPage`, `CreateAccountPage`, `DashboardPage`, `MonthlyPlanPage`, `ExpensesPage`, `ReflectionsPage`, `HistoryPage` (`/history`), `PrintPage` (compiles full month data across `/plans/current`, paginated `/variable-expenses`, and `/monthly-reflections` and prints/exports to PDF via `react-to-print` with synchronized `data-theme` and exact theme colors), `HelpPage`, `NotFoundPage` (catch-all `*` stationery 404 page). Direct visits to `/account` or `/settings` redirect to `/dashboard` and open `SettingsModal` on the corresponding tab.
  - `services/`: `api.ts` (Axios API client + unauthorized handler), `dayjs/` (`index.ts` configuring `dayjs` with `localeData`, `ja`, `tl-ph`, and custom `locales/ceb.ts` Cebuano locale plus timezone-safe calendar date/short-date/month/weekday helpers), `i18n/` (`index.ts` initializing `i18next`/`react-i18next` with custom `{...}` delimiters, `translate()`, `useTranslation()` synced to `preferencesStore.language`, and `locales/en.json`, `locales/ja.json`, `locales/fil.json`, `locales/ceb.json`).
  - `utils/formatters.ts`: Public currency, date & short-date (delegating to `services/dayjs`), weekday ordering, month bounds, and `KAKEIBO_PILLARS` metadata.
