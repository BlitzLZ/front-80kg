# Calorie Tracker Design

## Goal

Build a polished Next.js and TypeScript app for tracking daily calories, macronutrients, profile metrics, and progress against daily, weekly, and monthly targets.

## Product Scope

The first version is a single-user personal dashboard. It stores data locally in SQLite during development through Prisma. The schema and data access layer must be easy to migrate later to a hosted relational database such as Postgres for Vercel deployment.

SQLite will be used for local development only. Vercel serverless functions do not provide durable shared filesystem persistence, so production deployment will require a hosted database. The app should avoid SQLite-specific assumptions beyond Prisma configuration.

## Main User Flows

1. The user enters personal metrics: height, weight, age, sex, and activity level.
2. The app calculates basal metabolic rate using the Mifflin-St Jeor formula.
3. The app calculates estimated daily energy expenditure by multiplying BMR by the selected activity factor.
4. The user logs meals with name, calories, carbohydrates, protein, fat, date, and time.
5. The dashboard shows calories consumed versus target for today, the current week, and the current month.
6. The dashboard shows macro totals and compares consumed macros against target macro grams.
7. The user can review, edit, and delete logged meals.

## Data Model

`Profile`
- `id`
- `heightCm`
- `weightKg`
- `age`
- `sex`: `male` or `female`
- `activityLevel`: sedentary, light, moderate, active, very_active
- `createdAt`
- `updatedAt`

`Meal`
- `id`
- `name`
- `calories`
- `carbs`
- `protein`
- `fat`
- `eatenAt`
- `createdAt`
- `updatedAt`

The first version will store one profile row and many meal rows.

## Calorie And Macro Calculations

BMR formula:
- Male: `10 * weightKg + 6.25 * heightCm - 5 * age + 5`
- Female: `10 * weightKg + 6.25 * heightCm - 5 * age - 161`

Activity factors:
- Sedentary: `1.2`
- Light: `1.375`
- Moderate: `1.55`
- Active: `1.725`
- Very active: `1.9`

Daily target calories are `BMR * activityFactor`, rounded to the nearest integer.

Macro targets use a simple default split:
- Protein: 30% of calories, divided by 4 kcal/g
- Carbohydrates: 40% of calories, divided by 4 kcal/g
- Fat: 30% of calories, divided by 9 kcal/g

## UI Design

The first screen is the app itself, not a landing page. It should feel like a personal health dashboard: clean, modern, high contrast, and easy to scan.

Layout:
- Top area with app title, date context, and profile status.
- Center dashboard with a large daily circular gauge.
- Smaller left and right gauges for weekly and monthly progress.
- Macro chart section comparing target versus consumed protein, carbs, and fat.
- Meal entry form with compact numeric inputs.
- Meal history table/list grouped by date.
- Profile metrics panel for changing height, weight, age, sex, and activity level.

The daily gauge is the primary visual signal. Weekly and monthly gauges are secondary and should flank it on desktop, then stack cleanly on mobile.

## Architecture

Use Next.js App Router with TypeScript.

Key layers:
- Server actions for profile and meal mutations.
- Prisma as the data access layer.
- SQLite for local development.
- Pure utility functions for BMR, target calories, macro targets, and date range aggregation.
- Client components only where interactivity or charts require browser APIs.

This keeps calculations testable and keeps future database migration isolated to Prisma configuration and deployment environment variables.

## Validation And Error Handling

Forms validate positive numeric values before writing to the database. Meal calories and macros must be zero or positive. Profile metrics must be realistic enough for personal use:
- Height: 100-250 cm
- Weight: 30-300 kg
- Age: 13-100

If no profile exists, the dashboard still loads and asks for metrics before showing target-based gauges.

## Testing

Unit tests cover:
- BMR calculation
- Activity multiplier calculation
- Macro target calculation
- Date range aggregation for daily, weekly, and monthly totals

Build/type checks cover:
- Next.js compilation
- TypeScript correctness
- Prisma client generation

## Out Of Scope For First Version

- Authentication
- Multi-user accounts
- Barcode scanning
- External food databases
- Production database provisioning
- AI meal estimation
- Weight trend prediction
