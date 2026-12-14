# System Requirements Specification

## 1. Purpose & Scope
The **Kakeibo Personal Finance Web Application** implements the traditional Japanese household ledger method (**Kakeibo · 家計簿**). Rather than acting as an open-ended generic expense tracker with arbitrary user-defined categories, the system enforces the authentic Kakeibo cycle every month:

1. Record monthly **Incomes** (multiple monthly sources).
2. Deduct **Fixed Expenses** (monthly recurring commitments such as rent and utilities).
3. Commit to a **Savings Goal** up front.
4. Allocate the remaining variable spending allowance across the four fixed Kakeibo pillars:
   - **Needs (`NEEDS` · 必要なもの)**: Essential daily living expenses.
   - **Wants (`WANTS` · 欲しいもの)**: Discretionary lifestyle spending.
   - **Culture (`CULTURE` · 文化)**: Books, education, museums, and personal growth.
   - **Unexpected (`UNEXPECTED` · 予備費)**: Emergencies, repairs, and unplanned costs.
5. Track daily variable **Expenses** exclusively within those four pillars.
6. Close the month with a qualitative **Monthly Reflection** alongside computed financial outcomes.

## 2. Feasibility Analysis
- **Technical Feasibility**: Proven TypeScript full-stack architecture using React 19 + Redux Toolkit on the client and Express + Prisma ORM + PostgreSQL (Supabase) on the server, unified on port 3000.
- **Operational Feasibility**: Runs in local development (`npm run dev`), Node production (`npm run build && npm run start`), or Docker Compose connected to your Supabase PostgreSQL database.
- **Economic Feasibility**: Completely self-contained open-source stack with zero paid API or managed SaaS requirements.

## 3. Core Use Cases
- **UC-01 Account Onboarding & Authentication**: Users register, sign in, manage profile details (`firstName`, `lastName`, `email`), update passwords securely, export their account and ledger data as JSON from the **Data zone** section, and permanently delete their account and associated ledger data.
- **UC-02 Monthly Plan Creation & Maintenance**: For any `(month, year)` pair, users create or update a plan by managing multiple `Income` entries, multiple `FixedExpense` entries, a `savingsGoal`, and the four pillar budgets (`needsBudget`, `wantsBudget`, `cultureBudget`, `unexpectedBudget`).
- **UC-03 Daily Variable Expense Logging**: Users record, search, filter by pillar or date range, sort, edit, and delete variable expenses linked to an existing monthly plan.
- **UC-04 Monthly Dashboard Review**: Users inspect key financial metrics (`totalIncome`, `totalFixedExpenses`, `savingsGoal`, `actualSavings`, `totalAllocatedBudget`, `totalVariableExpenses`, `remainingBudget`) and four visual charts.
- **UC-05 Month-End Reflection**: Users write, update, or delete one reflection per monthly plan using optional Kakeibo prompts while reviewing month-end pillar variance.
- **UC-06 User Preferences**: Users customize display currency (`JPY`, `PHP`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`, `SGD`), language (`en`, `ja`, `fil`, `ceb`), theme (`system`, `light`, `dark`), date format (`YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY年M月D日`, and legacy `MMM D, YYYY`), and first day of week (`Monday`, `Sunday`, `Saturday`) from the Settings modal.
- **UC-07 Printable Monthly Report / PDF Export**: Users open the `/print` page to review a complete, print-formatted ledger of the selected month (overview, incomes, fixed expenses, four Kakeibo pillars, all variable expenses, and month-end reflection) and export it to paper or PDF via the browser print dialog.

## 4. Functional Requirements
- **FR-1 Authentication & Isolation**: Users authenticate via JWT (`Bearer` header or HTTP-only cookie `kakeibo_token`). Every resource query and mutation enforces strict ownership (`userId`).
- **FR-2 Monthly Plan Uniqueness**: At most one `MonthlyPlan` may exist per `(userId, month, year)`. Plans store `savingsGoal`, `needsBudget`, `wantsBudget`, `cultureBudget`, and `unexpectedBudget` (`>= 0`).
- **FR-3 Multiple Incomes**: Each `MonthlyPlan` supports 0..N `Income` entries with `source` (required string) and `amount` (`> 0`).
- **FR-4 Multiple Fixed Expenses**: Each `MonthlyPlan` supports 0..N `FixedExpense` entries with `title` (required string) and `amount` (`> 0`).
- **FR-5 Variable Expenses**: Each `Expense` belongs to a `MonthlyPlan`, has `category` constrained strictly to `NEEDS | WANTS | CULTURE | UNEXPECTED`, `amount > 0`, non-empty `title`, optional `notes`, and `date` strictly within the parent plan's `(month, year)`.
- **FR-6 Kakeibo Calculation Engine**:
  - `totalIncome = Σ incomes.amount`
  - `totalFixedExpenses = Σ fixedExpenses.amount`
  - `availableForVariables = totalIncome - totalFixedExpenses - savingsGoal`
  - `totalAllocatedBudget = needsBudget + wantsBudget + cultureBudget + unexpectedBudget`
  - `totalVariableExpenses = Σ expenses.amount`
  - `totalExpenses = totalFixedExpenses + totalVariableExpenses`
  - `actualSavings = totalIncome - totalExpenses`
  - `remainingBudget = totalAllocatedBudget - totalVariableExpenses`
- **FR-7 Month-End Reflections**: At most one `MonthlyReflection` per `MonthlyPlan`, storing 1–10,000 characters of reflection text.
- **FR-8 Pagination & Filtering**: `GET /api/v1/variable-expenses` supports filtering by `planId`, `category`, `startDate`, `endDate`, `search`, sorting (`date`/`amount`, `asc`/`desc`), and pagination (`page`, `limit`).
- **FR-9 Printable Monthly Report (`/print`)**: The `/print` route aggregates the selected month's plan, all paginated variable expenses for that plan, and its reflection into an A4 report card printed via `react-to-print` (`useReactToPrint`), preserving the active light or dark Kakeibo theme (`data-theme`, colors, borders, and `print-color-adjust: exact`) for printing or saving as PDF.

## 5. Non-Functional Requirements
- **NFR-1 Financial Precision**: All monetary domain entities and calculations use `server/domain/valueObjects/decimal.ts` (backed by `decimal.js`, persisted via `Prisma.Decimal`) on the server and integer-cents arithmetic for client-side live previews to prevent IEEE-754 floating-point drift.
- **NFR-2 Security**: Passwords hashed via `bcryptjs`, HTTP security headers via `helmet`, parameterized Prisma queries, and Zod schema validation at application boundaries.
- **NFR-3 Responsiveness**: Responsive layout supporting mobile and tablet (`< lg`, `>= 320px` including `sm`/`md` with slide-over drawer), compact desktop (`lg` icon-only side panel rail), and wide desktop (`xl+` expanded icon-and-label sidebar + 12-column grids).
- **NFR-4 Clean UI & Accessibility**: Semantic HTML, labeled inputs, accessible dialog roles, tabular monospace numerals, and light/dark theme tokens.
