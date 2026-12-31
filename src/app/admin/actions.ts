"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { COURSE_CATALOG } from "@/data/courses";
import { STATUSES, type Status } from "@/lib/submissions";
import { checkCredentials, endSession, isAdmin, startSession } from "@/lib/server/auth";
import { clientIp } from "@/lib/server/client-ip";
import { COURSES_TAG } from "@/lib/server/courses";
import { getStore } from "@/lib/server/store";

export async function login(_prev: string | null, data: FormData): Promise<string | null> {
  const tries = await getStore().hit(`login:${clientIp(await headers())}`, 900);
  if (tries > 10) return "Too many attempts. Please wait 15 minutes and try again.";

  const email = String(data.get("email") ?? "");
  const password = String(data.get("password") ?? "").slice(0, 500);
  if (!(await checkCredentials(email, password))) return "Wrong email or password.";

  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function setStatus(id: string, status: Status) {
  if (!(await isAdmin())) redirect("/admin/login");
  if (!STATUSES.includes(status)) return;
  await getStore().setStatus(String(id), status);
  refresh();
}

export async function deleteSubmission(id: string) {
  if (!(await isAdmin())) redirect("/admin/login");
  const store = getStore();
  const item = await store.get(String(id));
  if (!item) return refresh();
  if (item.resume) await store.removeFile(item.resume.key);
  await store.remove(item.id);
  refresh();
}

export type PriceResult = { ok: boolean; message: string } | null;

/** Empty means "no price"; otherwise whole rupees. Accepts "30,000" and "₹30000". */
function parseRupees(value: FormDataEntryValue | null) {
  const text = String(value ?? "").replace(/[₹,\s]/g, "");
  if (!text) return null;
  const amount = Number(text);
  return /^\d+$/.test(text) && amount >= 1 && amount <= 10_000_000 ? amount : NaN;
}

export async function savePrice(
  courseId: string,
  _prev: PriceResult,
  data: FormData
): Promise<PriceResult> {
  if (!(await isAdmin())) redirect("/admin/login");
  if (!COURSE_CATALOG.some((c) => c.id === courseId)) {
    return { ok: false, message: "Unknown course." };
  }

  const price = parseRupees(data.get("price"));
  const originalPrice = parseRupees(data.get("originalPrice"));
  if (Number.isNaN(price) || Number.isNaN(originalPrice)) {
    return { ok: false, message: "Enter whole rupees, for example 30000." };
  }
  if (originalPrice !== null && (price === null || originalPrice <= price)) {
    return { ok: false, message: "The crossed-out price must be higher than the price." };
  }

  try {
    await getStore().setPrice(courseId, { price, originalPrice });
  } catch (error) {
    console.error("Could not save price", error);
    return { ok: false, message: "Couldn't save. Please try again." };
  }
  updateTag(COURSES_TAG);
  return { ok: true, message: "Saved" };
}
