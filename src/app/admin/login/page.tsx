import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin, isAdminConfigured } from "@/lib/server/auth";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
        <Image
          src="/images/logo.png"
          alt="Innovexa Systems"
          width={564}
          height={400}
          priority
          className="h-20 w-auto mx-auto"
        />
        <h1 className="text-xl font-bold text-slate-900 text-center">Admin sign in</h1>
        <Suspense fallback={<p className="text-sm text-slate-500 text-center">Loading…</p>}>
          <Login />
        </Suspense>
      </div>
    </main>
  );
}

async function Login() {
  if (await isAdmin()) redirect("/admin");
  if (!isAdminConfigured()) {
    return (
      <p className="text-sm text-slate-600 text-center">
        No admin account yet. Run <code className="font-mono">npm run admin:setup</code> in
        the project folder to create one.
      </p>
    );
  }
  return <LoginForm />;
}
