# Testing & Validation Plan

## 1. Testing Strategy
Verification spans four complementary layers:
1. **Static Type-Checking & Linting**: `tsc` strict compilation on both `client/tsconfig.json` and `server/tsconfig.json` plus ESLint across client and server sources.
2. **Production Bundle Verification**: `vite build --config client/vite.config.ts` ensuring zero unresolved imports, unused dead routes, or bundling issues.
3. **Domain & API Functional Verification**: Exercising domain validation, financial summary math, auth isolation, and REST endpoints against the live Express + PostgreSQL (Supabase) database.
4. **End-to-End UI Workflow Checks**: Confirming responsive rendering and complete CRUD flows across Monthly Plan, Expenses, Dashboard, Reflections, Account, and Settings.

## 2. Specific Test Cases

### Domain & Financial Calculator
| ID | Test Case | Expected Result |
| --- | --- | --- |
| TC-FIN-01 | Plan with `incomes=[3000, 1500]`, `fixedExpenses=[1200, 250]`, `savingsGoal=800`, pillar budgets `1000+400+200+150` | `totalIncome=4500`, `totalFixedExpenses=1450`, `availableForVariables=2250`, `totalAllocatedBudget=1750`, `allocationDifference=-500`, `allocationExceedsAvailable=false` |
| TC-FIN-02 | Variable expenses `NEEDS=1100`, `WANTS=250` added to TC-FIN-01 | `totalVariableExpenses=1350`, `totalExpenses=2800`, `actualSavings=1700`, `remainingBudget=400`, `categoryBreakdown[NEEDS].isOverBudget=true` |
| TC-FIN-03 | `categoryBreakdown` ordering with zero expenses | Always returns 4 elements in order `NEEDS`, `WANTS`, `CULTURE`, `UNEXPECTED` |

### API & Validation
| ID | Endpoint / Flow | Expected Result |
| --- | --- | --- |
| TC-API-01 | `POST /api/v1/plans` duplicate `(month, year)` for same user | HTTP `409 Conflict` |
| TC-API-02 | `POST /api/v1/incomes` with `source` and positive `amount` vs. empty `source` or `amount <= 0` | Valid payload succeeds (`201`); invalid `source` or non-positive `amount` returns `400 ValidationError` |
| TC-API-03 | `POST /api/v1/fixed-expenses` with `amount <= 0` or empty `title` | HTTP `400 ValidationError` |
| TC-API-04 | `POST /api/v1/variable-expenses` with invalid category (e.g. `OTHER`) | HTTP `400 ValidationError`; only `NEEDS`, `WANTS`, `CULTURE`, `UNEXPECTED` accepted |
| TC-API-05 | `POST /api/v1/variable-expenses` with `date` outside plan month/year | HTTP `400 ValidationError` |
| TC-API-06 | `GET /api/v1/variable-expenses?category=CULTURE&search=book&sortBy=amount&sortOrder=desc` | Returns paginated expenses matching pillar and search filter |
| TC-API-07 | Cross-user access on `GET /api/v1/plans/:id` or `DELETE /api/v1/variable-expenses/:id` | HTTP `404 NotFoundError` (strict ownership isolation) |
| TC-API-08 | `POST /api/v1/monthly-reflections` twice for the same `monthlyPlanId` | Second request returns HTTP `409 Conflict` |
| TC-API-09 | `DELETE /api/v1/auth/account` as authenticated user | Deletes user, cascades plans, incomes, fixed expenses, variable expenses, reflections, and settings, clears `kakeibo_token` cookie, and returns `200` |

### Frontend & UX
| ID | Scenario | Expected Result |
| --- | --- | --- |
| TC-UI-01 | Create new Monthly Plan with draft incomes, fixed expenses, savings goal, and 4 pillar budgets | Plan persists in a single request and appears in `/history` |
| TC-UI-02 | Add/Edit/Delete inline Income or Fixed Expense rows on existing Monthly Plan and click **Update monthly plan** | Sections display column headers (`Income Source` / `Fixed Expense` and `Amount ({currency})`) and always end with a ready empty row; amounts auto-format on blur; the last row shows a right-side `✓` button (enabled only when both fields are filled; clicking adds a new row below and turns the previous row's `✓` into `×`); saving/updating ignores empty rows in the payload while removing only middle blank rows and always leaving one trailing empty row at the bottom ready to be filled, syncing changes atomically and updating Plan Review |
| TC-UI-03 | Record Expense from Dashboard or Expenses page | Expense modal constrains date picker to selected month bounds and updates dashboard metrics |
| TC-UI-04 | Legacy paths (`/categories`, `/notes`, `/transactions`) | Removed from sidebar navigation and routes |
| TC-UI-05 | Open `/print` for a month with incomes, fixed expenses, >100 variable expenses, and a reflection, then trigger Print / Save as PDF | Loads all paginated expenses for the month, hides sidebar/header chrome in print mode, and forces high-contrast white paper styling |
| TC-UI-06 | Open **History** (`/history`) from the sidebar or click **Show all expenses** on Expenses | **History** displays the yearly timeline with **All**, **Sealed**, **Drafts**, **Goal met**, and **Goal not met** filters, year selector, ruled reflection cards with vermilion **振り返り済** stamps (or subtle dashed **振り返り済** stamps when draft), Dashboard-style underlined **Go to month's reflection →** links on every card, and the sticky right-hand **{year} so far** kraft envelope summary card (**Total income**, **Fixed expenses**, **Total spent**, **Total saved**, **Goal met**, and **Reflections sealed**) matching Reflections' **This month at a glance**; **Expenses** bottom link opens `/expenses/all` with a back button returning to Expenses, period filter chips (**All**, **This month**, **Last month**, **This year**, **Custom** date range), and a sticky kraft envelope side panel showing **Total spending for {period}**, entry count, horizontal pillar breakdown bar, and per-pillar totals (**Needs**, **Wants**, **Culture**, **Unexpected**) |
| TC-UI-07 | Filter expenses via pillar chips, inspect receipt-stub expense slips, and use list/slip triple-dot menus (`Search`, `Sort by`, `Group by`, `Select`; `Edit`, `Duplicate`, `Delete`) | Filters by pillar, searches title/notes, sorts by Date/Amount/Title, groups by Day/Week/Category/None with consistent `{Group} ({count})` (including `Expenses ({count})` for None) underlined headers and subtotals; each slip renders a 64px dashed stub with a tilted circular hanko stamp (`必`/`欲`/`文`/`急`), truncated title, `Pillar · Short date · Note…` meta line (omitting date when grouped by Day and omitting missing notes), 96px+ right-aligned serif amount column, and 32px vertical three-dot menu (`Edit`, `Duplicate`, divider, danger `Delete`) |
| TC-UI-08 | Open Monthly Plan for a month with/without an existing plan and with/without a previous month plan | No **Plan another month** button appears in the header; **Copy from Last Month** sits inside the sticky **Plan Review** side panel above **Save monthly plan**, is hidden when the selected month already has a plan, disabled when the previous month lacks a plan, and pre-fills the draft form when clicked |
| TC-UI-09 | Open Reflections page for a planned month and click **Save as Draft**, **Seal the Month**, or **Reopen Month** | **Reflection for {month}** (with the **振り返り済** hanko stamp slot in the header) and the 4 ruled-line questions render in the 8-column left panel; a single **This month at a glance** kraft envelope (`Total Income`, `Fixed Expenses`, `Spent Amount`, `Target Savings`, `Actual Savings`, dashed motivational note, and side-by-side **Save as Draft** / **Seal the Month** buttons) renders in the 4-column right panel; sealing plays the center-screen **振り返り済** stamping animation, presses the vermilion **振り返り済** stamp onto the paper header, locks the 4 reflection textareas, disables **Seal the Month**, and switches the draft button to **Reopen Month**, which unlocks everything when clicked |
| TC-UI-10 | Seal a month and navigate across Dashboard, Monthly Plan, Expenses, and Reflections | Full-width `SealedMonthBanner` (`BookmarkCheck` icon + `{Month} is sealed. Your plan, expenses, and reflection are now kept as they were. Reopen the month if you'd like to edit.`) appears directly below the page header on all 4 pages; right-aligned **View Reflection** link appears on Dashboard, Monthly Plan, and Expenses and is omitted on Reflections |
| TC-UI-11 | Switch to a month with no Monthly Plan on Dashboard and Expenses pages | On **Expenses**, pillar filters, controls, three-dot menu, and the top-right **Create monthly plan** button are hidden, leaving the empty state; on **Dashboard**, the top-right **Create monthly plan** button, summary grid, and **From last month** card are hidden, leaving only the empty state |
| TC-UI-12 | View Dashboard for a month with >5 variable expenses across pillars and a previous-month plan/reflection | The top section displays the 2×2 summary grid (`Income` from `{count}` source(s), `Fixed expenses` kept separate, `Spent amount` of `{total budget}` planned, `Savings so far` with goal of `{savingsGoal}`) beside the 50%-width **From last month** card (showing the **振り返り済** hanko stamp, 3-line ruled *"what I'll do differently"* note, `Savings: {result} of {goal}`, and **Read last month's reflection** navigation); **Budget vs. Actual** and both **Largest Expenses** and **Recent Expenses** display colored circular kanji hanko stamps (`必`/`欲`/`文`/`急`), and the expense lists cap at 5 divider-separated rows (`DEFAULT_EXPENSE_LIST_LIMIT = 5`) showing title, `{Pillar} · {Date}`, and right-aligned monospace amount without action buttons |
| TC-UI-13 | Open **Help** (`/help`) at desktop and `390px` mobile width, search topics, jump via **On this page**, and toggle **Common questions** | Desktop shows title, subtitle, rounded search input, sticky `210px` **On this page** index (5 active sections with first item highlighted + 5 upcoming topics marked `Soon`), and 5 stacked content cards (**What is kakeibo?** 4 numbered loop steps, **The four categories** 2×2 clean-bordered grid with `PillarStamp` kanji stamps, **Fixed expenses**, **Month-end reflection** ruled prompts with **振り返り済** stamp, and collapsed-by-default **Common questions** accordions); mobile (`390px`) shows full-width search, horizontally scrolling index chips, 2×2 categories grid, and `>= 44px` interactive controls |
| TC-UI-14 | Click the side-nav profile block, open **Settings**, verify **Account** tab at desktop and `390px` mobile width, edit Profile, validate Password errors, and expand/confirm **Danger zone** | Sidebar shows only main nav items above a bottom-pinned profile block (initials, name, truncated email, up-chevron); clicking opens an upward menu (`email` label, **Settings**, divider, **Log out**, all items `>= 44px`); desktop **Settings** opens a centered `max-w-[920px]` modal (`220px` muted left rail with close icon + **Account**/**Preferences** tabs; fixed tab title + internally scrolling `300px` right-aligned field rows and right-aligned save buttons); `390px` mobile shows a full-screen sheet (`56px` top bar, underline tabs, stacked `>= 44px` controls, full-width buttons, zero horizontal overflow) and inline **Danger zone** email confirmation deletes account |
| TC-UI-15 | Switch to **Preferences** tab inside **Settings** modal at desktop and `390px` mobile width, toggle Theme (`Light` / `Dark` / `System`), change selects, and save | Displays **Display** group with 3-option segmented **Theme** control (`arrow` key navigable), `Currency` (`JPY`, `PHP`, `USD`, `EUR`), `Language` (`English`, `日本語`, `Filipino`, `Cebuano`), `Date format` (`2026-12-02`, `02/12/2026`, `12/02/2026`, `2026年12月2日`), `First day of the week` (`Monday`, `Sunday`, `Saturday`), live formatted amount & date **Preview**, and right-aligned **Save preferences** button (full-width on mobile) |

## 3. Validation Commands & Report
Run the following commands to validate the codebase:

```bash
npm run lint
npm run build
```

- **TypeScript (`client` + `server`)**: Verified via `npm run lint` (`tsc -p client/tsconfig.json --noEmit && tsc -p server/tsconfig.json --noEmit`).
- **ESLint**: Verified via `eslint client/src server/domain server/application server/infrastructure server/presentation server/dependencies.ts server/server.ts`.
- **Production Build**: Verified via `npm run build` (`vite build --config client/vite.config.ts`).
- **Prisma Schema & Migration**: Switched Prisma provider to `postgresql` (`directUrl = env("DIRECT_URL")`) with baseline migration `20261127000000_init` and `@prisma/client` regenerated.
