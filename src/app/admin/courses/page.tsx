import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/auth";
import { getCourses } from "@/lib/server/courses";
import { AdminHeader } from "../AdminHeader";
import { PriceRow } from "./PriceRow";

export default function CoursesPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-500">Loading…</p>}>
      <Courses />
    </Suspense>
  );
}

async function Courses() {
  if (!(await isAdmin())) redirect("/admin/login");
  const courses = await getCourses();

  return (
    <>
      <AdminHeader current="courses" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">Course prices</h1>
          <p className="text-sm text-slate-600">
            Leave the price empty to show “Enquire for fees”. The crossed-out price is optional.
          </p>
        </div>
        <ul className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {courses.map((course) => (
            <PriceRow key={course.id} course={course} />
          ))}
        </ul>
      </main>
    </>
  );
}
