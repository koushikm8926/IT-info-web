import { redirect } from "next/navigation";
import { finishGoogleSignIn } from "@/lib/server/auth";

export async function GET(request: Request) {
  const result = await finishGoogleSignIn(new URL(request.url).searchParams);
  redirect(result === "ok" ? "/admin" : `/admin/login?error=${result}`);
}
