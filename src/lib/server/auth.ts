import "server-only";
import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE = "admin_session";
const MAX_AGE = 8 * 60 * 60; // 8 hours
const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  length: number
) => Promise<Buffer>;

function config() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH, SESSION_SECRET } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || !SESSION_SECRET) return null;
  return { email: ADMIN_EMAIL, hash: ADMIN_PASSWORD_HASH, secret: SESSION_SECRET };
}

export const isAdminConfigured = () => config() !== null;

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

/** The password hash is part of the key, so a new password signs everyone out. */
function sign(payload: string, c: NonNullable<ReturnType<typeof config>>) {
  return createHmac("sha256", `${c.secret}:${c.hash}`).update(payload).digest();
}

export async function checkCredentials(email: string, password: string) {
  const c = config();
  if (!c) return false;
  const [salt, hash] = c.hash.split(":").map((part) => Buffer.from(part, "hex"));
  // Always do the slow hash, so timing doesn't reveal whether the email is right.
  const passwordOk = same(await scryptAsync(password, salt, 64), hash);
  return passwordOk && email.trim().toLowerCase() === c.email.toLowerCase();
}

export async function startSession() {
  const c = config();
  if (!c) throw new Error("Admin login is not configured.");
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, c).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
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
