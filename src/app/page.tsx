import { Dashboard } from "@/components/Dashboard";
import { prisma } from "@/lib/prisma";
import {
  aggregateMeals,
  calculateDailyTarget,
  calculateMacroTargets,
  getDashboardRanges,
  type ActivityLevel,
  type Sex,
} from "@/lib/nutrition";

export const dynamic = "force-dynamic";

export default async function Home() {
  const now = new Date();
  const ranges = getDashboardRanges(now);
  const [profile, meals] = await Promise.all([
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

  return (
    <Dashboard
      profile={profile}
      meals={meals}
      targetCalories={targetCalories}
      macroTargets={macroTargets}
      totals={totals}
      today={now.toISOString()}
    />
  );
}
