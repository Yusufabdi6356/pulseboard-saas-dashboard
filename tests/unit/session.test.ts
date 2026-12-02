import { describe, expect, it } from "vitest";
import { newSessionPayload, safeNextPath, signSession, verifySession } from "@/lib/session";

const secret = "test-secret-at-least-32-characters-long";
const payload = newSessionPayload(
  { sub: "demo", name: "Robin", email: "demo@pulseboard.example", title: "", timezone: "Europe/London", plan: "solo" },
  1_000_000,
);

describe("signed session cookie", () => {
  it("round-trips a valid token", async () => {
    const token = await signSession(payload, secret);
    expect(await verifySession(token, secret, 1_000_100)).toEqual(payload);
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signSession(payload, "another-secret");
    expect(await verifySession(token, secret, 1_000_100)).toBeNull();
  });

  it("rejects a token whose payload was edited", async () => {
    const token = await signSession(payload, secret);
    const [, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ ...payload, plan: "company" })).toString("base64url");
    expect(await verifySession(`${forged}.${signature}`, secret, 1_000_100)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signSession(payload, secret);
    expect(await verifySession(token, secret, payload.exp)).toBeNull();
  });

  it("rejects junk", async () => {
    expect(await verifySession("", secret)).toBeNull();
    expect(await verifySession("abc", secret)).toBeNull();
    expect(await verifySession("a.b.c", secret)).toBeNull();
  });
});

describe("post-login redirect", () => {
  it("only allows same-site paths", () => {
    expect(safeNextPath("/customers?q=ada")).toBe("/customers?q=ada");
    expect(safeNextPath("https://elsewhere.example")).toBe("/overview");
    expect(safeNextPath("//elsewhere.example")).toBe("/overview");
    expect(safeNextPath("/\\elsewhere.example")).toBe("/overview");
    expect(safeNextPath(undefined)).toBe("/overview");
  });
});
