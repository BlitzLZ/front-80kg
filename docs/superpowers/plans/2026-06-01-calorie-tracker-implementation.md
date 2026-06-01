# Calorie Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js TypeScript calorie tracker with local SQLite persistence, profile metrics, meal logging, and daily/weekly/monthly calorie and macro dashboards.

**Architecture:** Use Next.js App Router for the UI, Prisma for persistence, server actions for mutations, and pure TypeScript utility functions for calorie and aggregation logic. SQLite is local development storage; Prisma keeps the production migration path open for Postgres on Vercel.

**Tech Stack:** Next.js, React, TypeScript, Prisma, SQLite, Vitest, Recharts, Lucide React.

---

## File Structure

- `package.json`: scripts and dependencies.
- `tsconfig.json`: TypeScript configuration.
- `next.config.mjs`: Next.js configuration.
- `vitest.config.ts`: unit test configuration.
- `prisma/schema.prisma`: Profile and Meal models.
- `src/app/layout.tsx`: app shell metadata.
- `src/app/page.tsx`: dashboard server component.
- `src/app/actions.ts`: server actions for profile and meals.
- `src/app/globals.css`: visual system and responsive layout.
- `src/components/*`: focused dashboard, form, chart, and list components.
- `src/lib/prisma.ts`: Prisma client singleton.
- `src/lib/nutrition.ts`: BMR, activity, calorie, macro, and aggregation utilities.
- `src/lib/nutrition.test.ts`: unit tests for nutrition logic.
- `.env`: local SQLite database URL.

## Tasks

### Task 1: Scaffold Project And Dependencies

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `vitest.config.ts`
- Create: `.gitignore`
- Create: `.env`

- [ ] Create a Next.js-compatible package with scripts for `dev`, `build`, `test`, `lint`, `prisma:generate`, and `prisma:push`.
- [ ] Install runtime dependencies: `next`, `react`, `react-dom`, `@prisma/client`, `recharts`, `lucide-react`.
- [ ] Install dev dependencies: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `prisma`, `vitest`.

### Task 2: Add Database Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/prisma.ts`

- [ ] Define `Profile` with one local user profile row fields from the spec.
- [ ] Define `Meal` with food name, calories, macros, and timestamps.
- [ ] Generate Prisma client.
- [ ] Push schema to local SQLite.

### Task 3: Add Tested Nutrition Logic

**Files:**
- Create: `src/lib/nutrition.test.ts`
- Create: `src/lib/nutrition.ts`

- [ ] Write failing tests for BMR, daily target, macro targets, and daily/weekly/monthly aggregation.
- [ ] Run Vitest and verify the tests fail because the implementation is missing.
- [ ] Implement the nutrition utilities.
- [ ] Run Vitest and verify the tests pass.

### Task 4: Add Server Actions And Data Fetching

**Files:**
- Create: `src/app/actions.ts`
- Modify: `src/lib/nutrition.ts`

- [ ] Implement profile upsert with validation.
- [ ] Implement meal create/update/delete with validation.
- [ ] Implement dashboard data loading by date range.
- [ ] Revalidate the dashboard after mutations.

### Task 5: Build Dashboard UI

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `src/components/Dashboard.tsx`
- Create: `src/components/Gauge.tsx`
- Create: `src/components/ProfileForm.tsx`
- Create: `src/components/MealForm.tsx`
- Create: `src/components/MacroChart.tsx`
- Create: `src/components/MealHistory.tsx`

- [ ] Build a responsive dashboard with the large daily gauge centered and weekly/monthly gauges beside it.
- [ ] Add profile metrics form.
- [ ] Add meal entry form.
- [ ] Add macro target versus consumed chart.
- [ ] Add editable/deletable meal history.
- [ ] Style the app as a polished personal health dashboard.

### Task 6: Verify And Run

**Files:**
- Modify as needed only for fixes discovered during verification.

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Start `npm run dev`.
- [ ] Report the local URL and any Vercel deployment note.
