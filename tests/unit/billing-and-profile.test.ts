import { describe, expect, it } from "vitest";
import { getBillingMode } from "@/lib/stripe-config";
import { validateProfile } from "@/lib/profile";

const prices = { STRIPE_PRICE_SOLO: "price_a", STRIPE_PRICE_TEAM: "price_b", STRIPE_PRICE_COMPANY: "price_c" };

describe("billing mode", () => {
  it("uses demo mode with no env", () => {
    expect(getBillingMode({}).mode).toBe("demo");
  });

  it("refuses live keys", () => {
    expect(getBillingMode({ STRIPE_SECRET_KEY: "sk_live_123", ...prices }).mode).toBe("demo");
  });

  it("needs every price ID", () => {
    const mode = getBillingMode({ STRIPE_SECRET_KEY: "sk_test_123", STRIPE_PRICE_SOLO: "price_a" });
    expect(mode).toEqual({ mode: "demo", reason: "STRIPE_PRICE_TEAM is not set" });
  });

  it("uses Stripe test mode when the key and prices are set", () => {
    const mode = getBillingMode({ STRIPE_SECRET_KEY: "sk_test_123", ...prices });
    expect(mode).toEqual({ mode: "stripe", secretKey: "sk_test_123", prices: { solo: "price_a", team: "price_b", company: "price_c" } });
  });
});

describe("profile validation", () => {
  const valid = { name: "Robin Achterberg", email: "robin@fernway.example", title: "", timezone: "Europe/London" };

  it("accepts a valid profile", () => {
    expect(validateProfile(valid)).toEqual({});
  });

  it("flags each bad field with a specific message", () => {
    expect(validateProfile({ ...valid, name: "" }).name).toBe("Enter your name.");
    expect(validateProfile({ ...valid, name: "R" }).name).toMatch(/at least 2/);
    expect(validateProfile({ ...valid, email: "robin@" }).email).toMatch(/Enter an email like/);
    expect(validateProfile({ ...valid, title: "x".repeat(81) }).title).toMatch(/80 characters/);
    expect(validateProfile({ ...valid, timezone: "Mars/Olympus" }).timezone).toMatch(/time zone/);
  });
});
