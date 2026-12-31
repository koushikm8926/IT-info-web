import { redirect } from "next/navigation";
import { beginGoogleSignIn } from "@/lib/server/auth";

export async function GET() {
  redirect((await beginGoogleSignIn()) ?? "/admin/login");
}
