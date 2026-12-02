/**
 * Signed-cookie sessions with no external auth service.
 *
 * Token format: base64url(JSON payload) + "." + base64url(HMAC-SHA256 signature).
 * Uses Web Crypto only, so the same code runs in the proxy, in server
 * components, in server actions and in unit tests.
 */
import type { WorkspacePlanId } from "@/lib/plans";

export const SESSION_COOKIE = "pb_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

/** Used only when SESSION_SECRET is not set. Fine for local demos, not for real users. */
export const DEV_FALLBACK_SECRET = "pulseboard-dev-only-secret-change-me-in-env";

export interface SessionPayload {
  sub: string;
  name: string;
  email: string;
  title: string;
  timezone: string;
  plan: WorkspacePlanId;
  /** Issued at, seconds since epoch. */
  iat: number;
  /** Expires at, seconds since epoch. */
  exp: number;
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || DEV_FALLBACK_SECRET;
}

export function isUsingFallbackSecret(): boolean {
  return !process.env.SESSION_SECRET;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function signSession(payload: SessionPayload, secret: string = getSessionSecret()): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Returns the payload when the signature is valid and the token has not expired. */
export async function verifySession(
  token: string | undefined | null,
  secret: string = getSessionSecret(),
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, signature] = parts;
  try {
    // crypto.subtle.verify compares in constant time.
    const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromBase64Url(signature), encoder.encode(body));
    if (!valid) return null;
    const payload = JSON.parse(decoder.decode(fromBase64Url(body))) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return null;
    return payload;
  } catch {
    return null;
  }
}

export function newSessionPayload(
  fields: Omit<SessionPayload, "iat" | "exp">,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SessionPayload {
  return { ...fields, iat: nowSeconds, exp: nowSeconds + SESSION_TTL_SECONDS };
}

/** Only allow same-site relative paths as a post-login destination. */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string") return "/overview";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/overview";
  if (value.startsWith("/login")) return "/overview";
  return value;
}
