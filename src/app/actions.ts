"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_USERNAME,
  AUTH_COOKIE_NAME,
  generateSessionToken,
  hashSessionToken,
  isAdminCredentials,
} from "@/lib/auth";
import { parseDecimalInput, type ActivityLevel, type DietMode, type Sex } from "@/lib/nutrition";

const activityLevels = ["sedentary", "light", "moderate", "active", "very_active"] as const;
const sexes = ["male", "female"] as const;
const dietModes = ["normal", "keto"] as const;

function readNumber(formData: FormData, key: string): number {
  return parseDecimalInput(formData.get(key));
}

function validateRange(value: number, min: number, max: number, label: string) {
  if (value < min || value > max) {
    throw new Error(`${label} must be between ${min} and ${max}`);
  }
}

function parseSex(value: FormDataEntryValue | null): Sex {
  if (typeof value === "string" && sexes.includes(value as Sex)) {
    return value as Sex;
  }
  throw new Error("Invalid sex");
}

function parseActivity(value: FormDataEntryValue | null): ActivityLevel {
  if (typeof value === "string" && activityLevels.includes(value as ActivityLevel)) {
    return value as ActivityLevel;
  }
  throw new Error("Invalid activity level");
}

function parseDietMode(value: FormDataEntryValue | null): DietMode {
  if (typeof value === "string" && dietModes.includes(value as DietMode)) {
    return value as DietMode;
  }
  throw new Error("Invalid diet mode");
}

function parseMealDate(formData: FormData): Date {
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const eatenAt = new Date(`${date}T${time || "12:00"}`);
  if (Number.isNaN(eatenAt.getTime())) {
    throw new Error("Invalid meal date");
  }
  return eatenAt;
}

export async function login(formData: FormData) {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!isAdminCredentials(username, password)) {
    redirect("/?login=invalid");
  }

  const requestHeaders = await headers();
  const deviceLabel = requestHeaders.get("user-agent")?.slice(0, 180) ?? "Unknown device";
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);

  const user = await prisma.user.upsert({
    where: { username: ADMIN_USERNAME },
    create: { username: ADMIN_USERNAME },
    update: {},
  });

  await prisma.deviceSession.create({
    data: {
      userId: user.id,
      tokenHash,
      deviceLabel,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (token) {
    await prisma.deviceSession.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }

  cookieStore.delete(AUTH_COOKIE_NAME);
  redirect("/");
}

async function requireAuthenticatedSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    redirect("/");
  }

  const session = await prisma.deviceSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
  });

  if (!session) {
    cookieStore.delete(AUTH_COOKIE_NAME);
    redirect("/");
  }

  await prisma.deviceSession.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date() },
  });
}

export async function saveProfile(formData: FormData) {
  await requireAuthenticatedSession();

  const heightCm = readNumber(formData, "heightCm");
  const weightKg = readNumber(formData, "weightKg");
  const age = Math.round(readNumber(formData, "age"));
  const sex = parseSex(formData.get("sex"));
  const activityLevel = parseActivity(formData.get("activityLevel"));
  const dietMode = parseDietMode(formData.get("dietMode"));
  const bodyFatPercent = readNumber(formData, "bodyFatPercent");

  validateRange(heightCm, 100, 250, "Height");
  validateRange(weightKg, 30, 300, "Weight");
  validateRange(age, 13, 100, "Age");
  validateRange(bodyFatPercent, 3, 70, "Body fat");

  await prisma.profile.upsert({
    where: { id: 1 },
    create: { id: 1, heightCm, weightKg, age, sex, activityLevel, dietMode, bodyFatPercent },
    update: { heightCm, weightKg, age, sex, activityLevel, dietMode, bodyFatPercent },
  });

  revalidatePath("/");
}

export async function createMeal(formData: FormData) {
  await requireAuthenticatedSession();

  const name = String(formData.get("name") ?? "").trim();
  const calories = readNumber(formData, "calories");
  const carbs = readNumber(formData, "carbs");
  const protein = readNumber(formData, "protein");
  const fat = readNumber(formData, "fat");

  if (name.length < 2) {
    throw new Error("Meal name is required");
  }

  for (const [label, value] of Object.entries({ calories, carbs, protein, fat })) {
    if (value < 0) {
      throw new Error(`${label} cannot be negative`);
    }
  }

  await prisma.meal.create({
    data: {
      name,
      calories,
      carbs,
      protein,
      fat,
      eatenAt: parseMealDate(formData),
    },
  });

  revalidatePath("/");
}

export async function updateMeal(formData: FormData) {
  await requireAuthenticatedSession();

  const id = Math.round(readNumber(formData, "id"));
  const name = String(formData.get("name") ?? "").trim();
  const calories = readNumber(formData, "calories");
  const carbs = readNumber(formData, "carbs");
  const protein = readNumber(formData, "protein");
  const fat = readNumber(formData, "fat");

  if (name.length < 2) {
    throw new Error("Meal name is required");
  }

  for (const [label, value] of Object.entries({ calories, carbs, protein, fat })) {
    if (value < 0) {
      throw new Error(`${label} cannot be negative`);
    }
  }

  await prisma.meal.update({
    where: { id },
    data: {
      name,
      calories,
      carbs,
      protein,
      fat,
      eatenAt: parseMealDate(formData),
    },
  });

  revalidatePath("/");
}

export async function deleteMeal(formData: FormData) {
  await requireAuthenticatedSession();

  const id = Math.round(readNumber(formData, "id"));
  await prisma.meal.delete({ where: { id } });
  revalidatePath("/");
}
