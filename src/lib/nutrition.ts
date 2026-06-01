export type Sex = "male" | "female";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";

export type DietMode = "normal" | "keto";

export type ProfileMetrics = {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
};

export type TargetMetrics = ProfileMetrics & {
  activityLevel: ActivityLevel;
};

export type MacroTotals = {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
};

export type DietMacroTargets = Omit<MacroTotals, "calories"> & {
  mode: DietMode;
  carbLimit: number;
  proteinBasis: "calorie_split" | "lean_mass";
  fatBasis: "calorie_split" | "remaining_calories_cap";
};

export type DietMacroInput = {
  mode: DietMode;
  dailyCalories: number;
  weightKg: number;
  bodyFatPercent: number;
};

export type MealLike = MacroTotals & {
  eatenAt: Date;
};

export type DateRange = {
  start: Date;
  end: Date;
};

export type Period = "day" | "week" | "month";

export const activityFactors: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateBmr(metrics: ProfileMetrics): number {
  const base = 10 * metrics.weightKg + 6.25 * metrics.heightCm - 5 * metrics.age;
  return Math.round(metrics.sex === "male" ? base + 5 : base - 161);
}

export function getActivityFactor(activityLevel: ActivityLevel): number {
  return activityFactors[activityLevel];
}

export function calculateDailyTarget(metrics: TargetMetrics): number {
  return Math.round(calculateBmr(metrics) * getActivityFactor(metrics.activityLevel));
}

export function calculateMacroTargets(calories: number): Omit<MacroTotals, "calories"> {
  return {
    protein: Math.round((calories * 0.3) / 4),
    carbs: Math.round((calories * 0.4) / 4),
    fat: Math.round((calories * 0.3) / 9),
  };
}

export function calculateDietMacroTargets(input: DietMacroInput): DietMacroTargets {
  if (input.mode === "normal") {
    return {
      ...calculateMacroTargets(input.dailyCalories),
      mode: "normal",
      carbLimit: Math.round((input.dailyCalories * 0.4) / 4),
      proteinBasis: "calorie_split",
      fatBasis: "calorie_split",
    };
  }

  const leanMassKg = input.weightKg * (1 - input.bodyFatPercent / 100);
  const protein = Math.round(leanMassKg * 1.2);
  const carbs = 25;
  const remainingCalories = Math.max(0, input.dailyCalories - protein * 4 - carbs * 4);

  return {
    protein,
    carbs,
    fat: Math.round(remainingCalories / 9),
    mode: "keto",
    carbLimit: carbs,
    proteinBasis: "lean_mass",
    fatBasis: "remaining_calories_cap",
  };
}

export function aggregateMeals(meals: MealLike[], range: DateRange): MacroTotals {
  return meals
    .filter((meal) => meal.eatenAt >= range.start && meal.eatenAt < range.end)
    .reduce<MacroTotals>(
      (totals, meal) => ({
        calories: totals.calories + meal.calories,
        carbs: totals.carbs + meal.carbs,
        protein: totals.protein + meal.protein,
        fat: totals.fat + meal.fat,
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0 },
    );
}

export function parseDecimalInput(value: FormDataEntryValue | null): number {
  const normalized = String(value ?? "").trim().replace(",", ".");
  if (!normalized) {
    throw new Error("Invalid decimal number");
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    throw new Error("Invalid decimal number");
  }

  return parsed;
}

export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function calculatePeriodTarget(dailyTarget: number, period: Period, date: Date): number {
  if (period === "day") {
    return dailyTarget;
  }

  if (period === "week") {
    return dailyTarget * 7;
  }

  return dailyTarget * daysInMonth(date);
}

export function calculateDeficit(target: number, consumed: number): number {
  return Math.round(target - consumed);
}

export function countDaysInRange(range: DateRange): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((startOfDay(range.end).getTime() - startOfDay(range.start).getTime()) / millisecondsPerDay));
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfNextDay(date: Date): Date {
  const start = startOfDay(date);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
}

export function startOfWeek(date: Date): Date {
  const start = startOfDay(date);
  const day = start.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + mondayOffset);
}

export function startOfNextWeek(date: Date): Date {
  const start = startOfWeek(date);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function startOfNextMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

export function getDashboardRanges(date: Date) {
  return {
    day: { start: startOfDay(date), end: startOfNextDay(date) },
    week: { start: startOfWeek(date), end: startOfNextWeek(date) },
    month: { start: startOfMonth(date), end: startOfNextMonth(date) },
  };
}
