# User Manual

## 1. Installation & First Launch
1. Install Node.js (v20+) and npm.
2. Install project dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration and prepare the database:
   ```bash
   cp server/.env.example server/.env
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
4. Start the application:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser. You can register a new account or sign in with the seeded demo account (`john.doe@gmail.com` / `johndoe1234`).

## 2. Managing Your Monthly Plan
1. Select the target month and year using the **Month/Year Picker** in the top header.
2. Open **Monthly Plan** from the sidebar. All four planning steps—**Income**, **Fixed Expense**, **Savings Goal**, and **Budget**—sit together inside one unified punched-paper ledger sheet with handwritten, color-highlighted subsection headers, full-height vertical binder holes, a tight red margin line, aligned right-hand amount inputs, and borderless paper-line rows. If no plan exists yet for the selected month, click **Copy from Last Month** inside the right-hand **Plan Review** envelope card (enabled whenever the previous month has a saved plan) to pre-fill all sections.
3. **How much money do you have?**: Enter each income source and amount under the **Income Source** and **Amount** columns (the first empty row is ready by default). Amounts auto-format when leaving the field. On the right side of the last row, click the **✓** check button (enabled once both fields are filled) to add another row below—converting the previous row's check into a **`×`** delete button. Any blank intermediate rows are ignored when saving, while a single empty row is always kept at the bottom ready for adding more items.
4. **What has to be paid no matter what?**: Enter fixed monthly obligations such as Rent, Internet, or Insurance under the **Fixed Expense** and **Amount** columns (starting with a ready empty row), using the same blur auto-formatting, right-side **✓** / **`×`** row controls, and keeping a trailing empty row ready after saving.
5. **How much would you like to save?**: Enter your **Monthly savings goal** up front in the aligned right-hand amount column before allocating remaining funds, or click **`×`** beside it to clear the value.
6. **Split what's left across the four pillars**: Enter budgets in the aligned amount column (with **`×`** clear buttons beside each field) for the four Kakeibo pillars:
   - **Needs (必要なもの)**: Essential living costs (groceries, transit, medical).
   - **Wants (欲しいもの)**: Discretionary purchases, dining out, hobbies.
   - **Culture (文化)**: Books, classes, museums, personal enrichment.
   - **Unexpected (予備費)**: Unplanned repairs, gifts, or surprises.
7. **Review Your Plan**: On desktop, inspect the live calculation (`Total income - Fixed expenses - Savings goal = Available for pillars`), stacked pillar allocation bar, **Total budgeted**, and **Unassigned** (or **Over by** if allocations exceed what is available) in the sticky kraft allocation envelope card taped on the right (on tablet and mobile, a docked kraft bar at the bottom shows live **unassigned** / **Over by** status, the allocation bar, **Details** drawer trigger, and save button), optionally click **Copy from Last Month** when drafting a new month, and click **Save monthly plan** (or **Update monthly plan**) to save incomes, fixed expenses, savings goal, and pillar budgets together.

## 3. Recording & Reviewing Variable Expenses
1. Use the pinned paper expense slip on the right side of the **Expenses** page (on tablet and mobile, tap the lower-right floating **+ Add expense** / **+** button; or open it from the **Dashboard**).
2. Enter the **Title** on the underlined field and select one of the four Kakeibo pillars (**Needs**, **Wants**, **Culture**, or **Unexpected**) to circle it in ink directly on the slip.
3. Enter the **Amount**, **Date** (must belong to the active plan's month and year), and optional **Notes**, then submit.
4. On the **Expenses** page:
   - Use the **pillar filter chips** (**All**, **Needs**, **Wants**, **Culture**, **Unexpected** with color-filled circle indicators) above the list to filter entries by pillar.
   - Click the **triple-dot menu** (`⋮`) on the right side of the chip row to **Search** by title/notes, **Sort by** (**Date**, **Amount**, or **Title**), **Group by** (**Day**, **Week**, **Category**, or **None**), or toggle **Select** for multi-selecting and deleting unlocked expenses.
   - Each group header displays the group name with its entry count (e.g., `Nov 11, 2026 (16)`) on the left and its subtotal on the right, and each expense appears as a subtle-shadowed paper card (`sm` corners) with a category-colored left edge, title, pillar label, optional note, amount, and a right-aligned three-dot menu (`⋮`) containing **Edit** (loads the item into the right-hand paper slip), **Duplicate** (pre-fills the paper slip with today's default date), and **Delete**.
   - Click **Show all expenses** at the bottom (`/expenses/all`) to browse historical entries across all months (with a back button to return), filter by **period chips** (**All**, **This month**, **Last month**, **This year**, **Custom** date range) as well as pillar and search/sort/group controls, and review the sticky kraft paper summary envelope showing **Total spending for {period}**, total matching entry count, a horizontal stacked breakdown bar across the four pillars, and per-pillar totals (**Needs**, **Wants**, **Culture**, **Unexpected**).

## 4. Dashboard Overview
- Review the contextual **Next Step** banner at the top of the page—highlighting when the viewed month is sealed (**Plan {next month}**), when month-end is within 3 days (**Start reflection**), or how many days remain to keep logging expenses (**Add expense**).
- View the 2×2 paper-textured financial summary grid (`Income`, `Fixed expenses`, `Spent amount`, `Savings so far`) on the left paired with the **From last month** reflection card on the right—showing the **振り返り済** hanko stamp, last month's ruled *"what I'll do differently"* note, actual savings vs. goal, and a direct **Read last month's reflection** link.
- Inspect the five paper chart cards: **Budget vs. Actual** (featuring colored kanji stamps per pillar), **Spending Share**, **Spending Pace**, **Daily Spending**, and **Weekly Breakdown**.
- Monitor **Largest Expenses** and **Recent Expenses** (up to five table-like rows each with colored kanji pillar stamps matching the Expenses ledger, row dividers, and click-through **View all** to the full ledger) inside matching paper-textured cards.

## 5. Month-End Reflections & Sealing a Month
1. Navigate to **Reflections** in the sidebar.
2. On the left (**Reflection for {month}**), view the **振り返り済** hanko stamp slot in the top-right corner of the punched-paper sheet (faint dashed outline while draft, vermilion ink-pressed when sealed) and answer the four quiet questions (**About your income**, **About your savings**, **About your spending**, and **What will you do differently?**) inside borderless, underlined inputs that start at three ruled lines and expand automatically as you write.
3. On desktop, review **This month at a glance** (**Total Income**, **Fixed Expenses**, **Spent Amount**, **Target Savings**, and **Actual Savings**) alongside a dashed motivational note and the **Save as Draft** / **Seal the Month** action buttons inside a single kraft paper envelope card taped with light-red washi tape (on tablet and mobile, a docked kraft bar at the bottom shows live **saved** status, a **Details** drawer trigger for the full breakdown, and both action buttons):
   - While in draft, click **Save as Draft** to save while keeping the month editable, or **Seal the Month** to trigger the center-screen **振り返り済** stamping animation, press the vermilion **振り返り済** seal onto the reflection paper, and lock the monthly plan, expenses, and reflection fields with a month-end snapshot.
   - When sealed, all four reflection text fields are locked, a full-width `{Month} is sealed` banner (`This month is read-only.` + **Plan {next month}**) appears directly below the page header across **Dashboard**, **Monthly Plan**, **Expenses**, and **Reflections**, and the left button switches to **Reopen Month** so you can unlock the month for edits whenever needed.

## 6. Printing & Saving as PDF
1. Select the desired month and year using the **Month/Year Picker** in the top header.
2. Open **Print** (`/print`) from the sidebar navigation.
3. If a monthly plan exists for the selected period, inspect the single-column monthly report containing:
   - **How much money do I have?** (`Income`, `Amount`, `Total Income`)
   - **What has to be paid no matter what?** (`Fix Expense`, `Amount`, `Total Fixed Expenses`)
   - **How much would I like to save?** (`Saving Goals`, `Actual Savings`)
   - **The Four Pillars** (`Pillar`, `Budget`, `Spent`, `Left`, `Total`)
   - **How much am I spending?** (`Expense`, `Pillar`, `Date`, `Amount`, `Total Expenses`)
   - **Month-End Reflection**
4. Click **Print PDF** (shown when the monthly report is ready) to open the browser print dialog—pre-titled `kakeibo-YYYY-MM` and styled to match your active light or dark theme—where you can send it to a printer or choose **Save as PDF**.

## 7. History & Yearly Timeline
1. Open **History** (`/history`) from the sidebar navigation.
2. Filter the selected year's months using **All**, **Sealed**, **Drafts**, **Goal met**, or **Goal not met**, or switch years with the year selector.
3. Inspect each month's paper card on the vertical timeline—showing its vermilion **振り返り済** seal stamp when sealed (or subtle dashed **振り返り済** outline while draft), ruled reflection note highlight, savings progress vs. goal, and an underlined **Go to month's reflection →** link matching the Dashboard card style.
4. Review the sticky right-hand **{year} so far** kraft envelope card (matching the **This month at a glance** envelope on Reflections) for yearly totals (**Total income**, **Fixed expenses**, **Total spent**, **Total saved** with monthly average, **Goal met**, and **Reflections sealed**).

## 8. Account, Preferences & Help
- **Header & Month Switcher**: Use the top sticky bar to step between months with `‹` / `›` or click the center Month and Year pill (`December 2026` on desktop, `Dec 2026` on mobile) to open the 3×4 year-and-month grid popover (or bottom sheet on narrow mobile screens), where sealed months have a red rounded border, unsealed planned months have a grey rounded border, unplanned months have no border, and the footer provides a **This month** button. The switcher stays visible but disabled on Help, Account, and Settings views so the header does not shift.
- **Profile Menu**: Click the pill profile button in the top-right header to view your name and email and access **Account**, **Settings**, **Help**, or **Log out**.
- **Settings Modal — Account Tab**: Click **Settings** from the profile menu to open the modal on the **Account** tab (centered dialog on desktop; full-screen sheet with top tabs on mobile). Update **First name**, **Last name**, and **Email address** under **Profile**, change your password under **Password**, download a complete JSON backup (`kakeibo-export-YYYY-MM-DD.json`) under **Data zone** → **Export data**, or expand **Danger zone** inline to confirm your email and permanently delete your account and all ledger data.
- **Settings Modal — Preferences Tab**: Switch to **Preferences** inside the Settings modal to configure **Theme** (`Light`, `Dark`, or `System`), **Currency** (`Japanese yen (¥)`, `Philippine peso (₱)`, `US dollar ($)`, `Euro (€)`), **Language** (`English`, `日本語`, `Filipino`, `Cebuano`), **Date format** (`2026-12-02`, `02/12/2026`, `12/02/2026`, `2026年12月2日`), and **First day of the week** (`Monday`, `Sunday`, `Saturday`).
- **Help**: Open **Help** (`/help`) from the sidebar to search the guide, jump via the sticky **On this page** index (or horizontal scroll bar on tablet/mobile), and read all ten active sections: **What is kakeibo?**, **The four categories**, **Fixed expenses**, **Month-end reflection**, **Common questions**, **Getting started**, **Recording expenses**, **Reading your dashboard**, **Printing**, and **Account and settings**.

## 9. Troubleshooting
- **"No monthly plan found for this period" when logging expenses**: Create and save the Monthly Plan for that month first; daily expenses must belong to an existing monthly plan.
- **"Expense date must belong to the selected monthly plan"**: Ensure the expense date is within the first and last day of the plan's month and year.
- **Database issues in local setup**: Ensure `DATABASE_URL` and `DIRECT_URL` are set in `.env`, then run `npm run prisma:migrate` and `npm run prisma:seed` from the project root.
