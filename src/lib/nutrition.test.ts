import { describe, expect, it } from "vitest";
import {
  aggregateMeals,
  calculateBmr,
  calculateDailyTarget,
  calculateDeficit,
  calculateDietMacroTargets,
  calculateMacroTargets,
  calculatePeriodTarget,
  countDaysInRange,
  getActivityFactor,
  parseDecimalInput,
  type MealLike,
} from "./nutrition";

describe("nutrition calculations", () => {
  it("calculates male and female BMR with Mifflin-St Jeor", () => {
    expect(calculateBmr({ sex: "male", weightKg: 80, heightCm: 180, age: 30 })).toBe(1780);
    expect(calculateBmr({ sex: "female", weightKg: 65, heightCm: 165, age: 28 })).toBe(1380);
  });

  it("maps activity levels to calorie multipliers", () => {
    expect(getActivityFactor("sedentary")).toBe(1.2);
    expect(getActivityFactor("light")).toBe(1.375);
    expect(getActivityFactor("moderate")).toBe(1.55);
    expect(getActivityFactor("active")).toBe(1.725);
    expect(getActivityFactor("very_active")).toBe(1.9);
  });

  it("calculates rounded daily calorie target from BMR and activity", () => {
    expect(
      calculateDailyTarget({
        sex: "male",
        weightKg: 80,
        heightCm: 180,
        age: 30,
        activityLevel: "moderate",
      }),
    ).toBe(2759);
  });

  it("calculates macro targets from calorie split", () => {
    expect(calculateMacroTargets(2400)).toEqual({
      protein: 180,
      carbs: 240,
      fat: 80,
    });
  });

  it("calculates normal diet macro targets", () => {
    expect(
      calculateDietMacroTargets({
        mode: "normal",
        dailyCalories: 2400,
        weightKg: 80,
        bodyFatPercent: 30,
      }),
    ).toEqual({
      protein: 180,
      carbs: 240,
      fat: 80,
      mode: "normal",
      carbLimit: 240,
      proteinBasis: "calorie_split",
      fatBasis: "calorie_split",
    });
  });

  it("calculates keto targets with low carbs and lean-mass protein", () => {
    expect(
      calculateDietMacroTargets({
        mode: "keto",
        dailyCalories: 2400,
        weightKg: 80,
        bodyFatPercent: 30,
      }),
    ).toEqual({
      protein: 67,
      carbs: 25,
      fat: 226,
      mode: "keto",
      carbLimit: 25,
      proteinBasis: "lean_mass",
      fatBasis: "remaining_calories_cap",
    });
  });

  it("calculates period targets for full day, week, and month", () => {
    const date = new Date("2026-06-15T12:00:00.000Z");

    expect(calculatePeriodTarget(2500, "day", date)).toBe(2500);
    expect(calculatePeriodTarget(2500, "week", date)).toBe(17500);
    expect(calculatePeriodTarget(2500, "month", date)).toBe(75000);
  });

  it("calculates calorie deficit as target minus consumed", () => {
    expect(calculateDeficit(2500, 1900)).toBe(600);
    expect(calculateDeficit(2500, 2700)).toBe(-200);
  });

  it("counts calendar days in an inclusive/exclusive range", () => {
    expect(
      countDaysInRange({
        start: new Date("2026-06-01T00:00:00.000Z"),
        end: new Date("2026-06-04T00:00:00.000Z"),
      }),
    ).toBe(3);
  });

  it("parses decimal inputs with dot or comma separators", () => {
    expect(parseDecimalInput("67.5")).toBe(67.5);
    expect(parseDecimalInput("67,5")).toBe(67.5);
  });

  it("rejects empty decimal inputs", () => {
    expect(() => parseDecimalInput("")).toThrow("Invalid decimal number");
  });
});

describe("meal aggregation", () => {
  const meals: MealLike[] = [
    {
      calories: 500,
      carbs: 50,
      protein: 30,
      fat: 20,
      eatenAt: new Date("2026-06-01T08:00:00.000Z"),
    },
    {
      calories: 700,
      carbs: 80,
      protein: 40,
      fat: 25,
      eatenAt: new Date("2026-06-01T20:00:00.000Z"),
    },
    {
      calories: 900,
      carbs: 90,
      protein: 60,
      fat: 30,
      eatenAt: new Date("2026-05-30T12:00:00.000Z"),
    },
  ];

  it("aggregates meals inside an inclusive/exclusive date range", () => {
    expect(
      aggregateMeals(meals, {
        start: new Date("2026-06-01T00:00:00.000Z"),
        end: new Date("2026-06-02T00:00:00.000Z"),
      }),
    ).toEqual({
      calories: 1200,
      carbs: 130,
      protein: 70,
      fat: 45,
    });
  });
});
