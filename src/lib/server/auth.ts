import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE = "admin_session";
const MAX_AGE = 8 * 60 * 60; // 8 hours
const FLOW_COOKIE = "admin_google";
const FLOW_PATH = "/admin/login";
const FLOW_MAX_AGE = 10 * 60; // 10 minutes to finish signing in with Google

function config() {
  const { ADMIN_EMAIL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET } = process.env;
  // Set explicitly: behind a proxy the request's own host can't be trusted.
  const siteUrl =
    process.env.SITE_URL ||
    (process.env.NODE_ENV !== "production" ? "http://localhost:3000" : undefined);
  if (!ADMIN_EMAIL || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !SESSION_SECRET || !siteUrl) {
    return null;
  }
  return {
    email: ADMIN_EMAIL.trim().toLowerCase(),
    clientId: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    secret: SESSION_SECRET,
    redirectUri: new URL("/admin/login/callback", siteUrl).href,
  };
}

type Config = NonNullable<ReturnType<typeof config>>;

export const isAdminConfigured = () => config() !== null;

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
} as const;

/* ------------------------------------------------------ Google sign-in -- */

/** Remembers this sign-in attempt in a cookie and returns Google's sign-in URL. */
export async function beginGoogleSignIn(): Promise<string | null> {
  await connection();
  const c = config();
  if (!c) return null;
  const [state, nonce, verifier] = [0, 1, 2].map(() => randomBytes(32).toString("base64url"));
  (await cookies()).set(FLOW_COOKIE, `${state}.${nonce}.${verifier}`, {
    ...cookieOptions,
    path: FLOW_PATH,
    maxAge: FLOW_MAX_AGE,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: c.clientId,
    redirect_uri: c.redirectUri,
    response_type: "code",
    scope: "openid email",
    state,
    nonce,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  })}`;
}

export type SignInResult = "ok" | "denied" | "failed";

/** Checks Google's answer and starts a session only for ADMIN_EMAIL. */
export async function finishGoogleSignIn(params: URLSearchParams): Promise<SignInResult> {
  const jar = await cookies();
  const flow = jar.get(FLOW_COOKIE)?.value.split(".");
  jar.delete({ name: FLOW_COOKIE, path: FLOW_PATH }); // one use only

  const c = config();
  const code = params.get("code");
  if (!c || !code || flow?.length !== 3) return "failed";
  const [state, nonce, verifier] = flow;
  if (!same(Buffer.from(params.get("state") ?? ""), Buffer.from(state))) return "failed";

  const claims = await exchangeCode(c, code, verifier);
  if (
    !claims ||
    claims.aud !== c.clientId ||
    !["https://accounts.google.com", "accounts.google.com"].includes(String(claims.iss)) ||
    !(Number(claims.exp) * 1000 > Date.now()) ||
    claims.nonce !== nonce
  ) {
    return "failed";
  }
  if (claims.email_verified !== true || String(claims.email).toLowerCase() !== c.email) {
    return "denied";
  }
  await startSession(c);
  return "ok";
}

/**
 * Swaps the code for the ID token's claims. The token comes straight from Google
 * over HTTPS, so (per OpenID Connect) its signature needs no separate check.
 */
async function exchangeCode(
  c: Config,
  code: string,
  verifier: string
): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        code_verifier: verifier,
        client_id: c.clientId,
        client_secret: c.clientSecret,
        redirect_uri: c.redirectUri,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.json();
    if (!res.ok) {
      console.error("Google sign-in failed:", res.status, body.error);
      return null;
    }
    return JSON.parse(Buffer.from(body.id_token.split(".")[1], "base64url").toString());
  } catch (error) {
    console.error("Google sign-in failed:", error);
    return null;
  }
}

/* ------------------------------------------------------------- Session -- */

/** The email is part of the key, so changing the admin signs everyone out. */
function sign(payload: string, c: Config) {
  return createHmac("sha256", `${c.secret}:${c.email}`).update(payload).digest();
}

async function startSession(c: Config) {
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, c).toString("hex")}`, {
    ...cookieOptions,
    path: "/admin",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** Call this in every admin page, action and route handler. */
export async function isAdmin() {
  await connection(); // expiry depends on the current time, so never prerender
  const value = (await cookies()).get(COOKIE)?.value;
  const c = config();
  if (!value || !c) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature) return false;
  return (
    same(Buffer.from(signature, "hex"), sign(expires, c)) &&
    Number(expires) > Date.now()
  );
}
