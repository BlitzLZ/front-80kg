import { Dashboard } from "@/components/Dashboard";
import { prisma } from "@/lib/prisma";
import {
  aggregateMeals,
  calculateDailyTarget,
  calculateMacroTargets,
  calculatePeriodTarget,
  countDaysInRange,
  getDashboardRanges,
  startOfDay,
  startOfNextDay,
  type ActivityLevel,
  type Sex,
} from "@/lib/nutrition";

export const dynamic = "force-dynamic";

export default async function Home() {
  const now = new Date();
  const ranges = getDashboardRanges(now);
  const [profile, meals, allMeals] = await Promise.all([
    prisma.profile.findUnique({ where: { id: 1 } }),
    prisma.meal.findMany({
      where: {
        eatenAt: {
          gte: ranges.month.start,
          lt: ranges.month.end,
        },
      },
      orderBy: { eatenAt: "desc" },
    }),
    prisma.meal.findMany({
      orderBy: { eatenAt: "desc" },
    }),
  ]);

  const targetCalories = profile
    ? calculateDailyTarget({
        sex: profile.sex as Sex,
        weightKg: profile.weightKg,
        heightCm: profile.heightCm,
        age: profile.age,
        activityLevel: profile.activityLevel as ActivityLevel,
      })
    : 0;
  const macroTargets = targetCalories
    ? calculateMacroTargets(targetCalories)
    : { protein: 0, carbs: 0, fat: 0 };

  const totals = {
    day: aggregateMeals(meals, ranges.day),
    week: aggregateMeals(meals, ranges.week),
    month: aggregateMeals(meals, ranges.month),
  };
  const totalRange = allMeals.length
    ? {
        start: startOfDay(allMeals[allMeals.length - 1].eatenAt),
        end: startOfNextDay(now),
      }
    : ranges.day;
  const totalDays = Math.max(1, countDaysInRange(totalRange));
  const allTimeTotal = aggregateMeals(allMeals, totalRange);
  const totalTarget = calculatePeriodTarget(targetCalories, "day", now) * totalDays;

  return (
    <Dashboard
      profile={profile}
      meals={meals}
      targetCalories={targetCalories}
      macroTargets={macroTargets}
      totals={totals}
      allTimeTotal={allTimeTotal}
      totalTarget={totalTarget}
      today={now.toISOString()}
    />
  );
}
