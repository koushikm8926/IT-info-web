import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin, isAdminConfigured } from "@/lib/server/auth";

const ERRORS: Record<string, string> = {
  denied: "That Google account doesn't have admin access.",
  failed: "Google sign-in didn't finish. Please try again.",
};

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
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
          <Login searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Login({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  if (await isAdmin()) redirect("/admin");
  if (!isAdminConfigured()) {
    return (
      <p className="text-sm text-slate-600 text-center">
        Google sign-in isn&apos;t set up yet. Run{" "}
        <code className="font-mono">npm run admin:setup</code> in the project folder.
      </p>
    );
  }
  const error = ERRORS[String((await searchParams).error)];
  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 text-center">
          {error}
        </p>
      )}
      {/* A plain link: this must be a full page load, never a prefetch. */}
      <a
        href="/admin/login/google"
        className="block w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm text-center"
      >
        Sign in with Google
      </a>
    </div>
  );
}
