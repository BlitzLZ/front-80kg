import { describe, expect, it } from "vitest";
import { hashSessionToken, isAdminCredentials, normalizeUsername } from "./auth";

describe("auth utilities", () => {
  it("accepts the configured admin credentials", () => {
    expect(isAdminCredentials("admin", "admin2026")).toBe(true);
    expect(isAdminCredentials(" Admin ", "admin2026")).toBe(true);
  });

  it("rejects invalid admin credentials", () => {
    expect(isAdminCredentials("admin", "wrong")).toBe(false);
    expect(isAdminCredentials("ivan", "admin2026")).toBe(false);
  });

  it("normalizes usernames for lookup", () => {
    expect(normalizeUsername(" Admin ")).toBe("admin");
  });

  it("hashes session tokens deterministically without keeping the raw token", () => {
    const hash = hashSessionToken("raw-device-token");

    expect(hash).toBe(hashSessionToken("raw-device-token"));
    expect(hash).not.toContain("raw-device-token");
    expect(hash).toHaveLength(64);
  });
}
);
