import { describe, expect, it } from "vitest";
import {
  aggregateMeals,
  calculateBmr,
  calculateDailyTarget,
  calculateMacroTargets,
  getActivityFactor,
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
