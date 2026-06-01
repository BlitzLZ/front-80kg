import { cookies } from "next/headers";
import { Dashboard } from "@/components/Dashboard";
import { LoginScreen } from "@/components/LoginScreen";
import { AUTH_COOKIE_NAME, hashSessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  aggregateMeals,
  calculateDailyTarget,
  calculateDietMacroTargets,
  calculateMacroTargets,
  calculatePeriodTarget,
  countDaysInRange,
  getDashboardRanges,
  startOfDay,
  startOfNextDay,
  type ActivityLevel,
  type DietMode,
  type Sex,
} from "@/lib/nutrition";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams?: Promise<{
    login?: string;
  }>;
};

async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await prisma.deviceSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  });

  if (!session) {
    return null;
  }

  await prisma.deviceSession.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date() },
  });

  return session.user;
}

export default async function Home({ searchParams }: HomeProps) {
  const user = await getAuthenticatedUser();
  const params = await searchParams;

  if (!user) {
    return <LoginScreen invalid={params?.login === "invalid"} />;
  }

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
  const macroTargets = profile && targetCalories
    ? calculateDietMacroTargets({
        mode: (profile.dietMode ?? "normal") as DietMode,
        dailyCalories: targetCalories,
        weightKg: profile.weightKg,
        bodyFatPercent: profile.bodyFatPercent ?? 30,
      })
    : { ...calculateMacroTargets(0), mode: "normal" as const, carbLimit: 0, proteinBasis: "calorie_split" as const, fatBasis: "calorie_split" as const };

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
