import { createHash, randomBytes } from "node:crypto";

export const AUTH_COOKIE_NAME = "device_session";
export const ADMIN_USERNAME = "admin";
export const ADMIN_PASSWORD = "admin2026";

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isAdminCredentials(username: string, password: string): boolean {
  return normalizeUsername(username) === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
