import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";
import { AdminHeader } from "./AdminHeader";
import { SubmissionList } from "./SubmissionList";

const LIMIT = 1000;

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-500">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const items = await getStore().list(LIMIT);

  return (
    <>
      <AdminHeader current="enquiries" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Enquiries &amp; applications</h1>
          <a
            href="/admin/export"
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:border-blue-400"
          >
            Download CSV
          </a>
        </div>
        {items.length === LIMIT && (
          <p className="text-sm text-amber-700">Showing the latest {LIMIT} entries.</p>
        )}
        <SubmissionList items={items} />
      </main>
    </>
  );
}
