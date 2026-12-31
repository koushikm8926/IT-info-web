"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { STATUSES, type Status } from "@/lib/submissions";
import { checkCredentials, endSession, isAdmin, startSession } from "@/lib/server/auth";
import { clientIp } from "@/lib/server/client-ip";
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
