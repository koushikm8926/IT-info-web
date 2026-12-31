"use client";

import { useState, useTransition } from "react";
import type { CatalogCourse } from "@/data/courses";
import { savePrice, type PriceResult } from "../actions";

const input =
  "mt-1 block w-36 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 outline-none";

export function PriceRow({ course }: { course: CatalogCourse }) {
  const [result, setResult] = useState<PriceResult>(null);
  const [pending, startTransition] = useTransition();

  return (
    <li>
      <form
        // onSubmit rather than `action`, so a rejected value stays in the box to be corrected.
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(async () => {
            const next = await savePrice(course.id, null, data);
            startTransition(() => setResult(next));
          });
        }}
        onChange={() => setResult(null)}
        className="px-5 py-4 flex flex-wrap items-end gap-4"
      >
        <span className="basis-full lg:basis-0 lg:flex-1 self-center font-semibold text-sm text-slate-900">
          {course.title}
        </span>
        <label className="text-xs font-medium text-slate-600">
          Price (₹)
          <input
            name="price"
            inputMode="numeric"
            defaultValue={course.price ?? ""}
            placeholder="Enquire for fees"
            className={input}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Crossed-out price (₹)
          <input
            name="originalPrice"
            inputMode="numeric"
            defaultValue={course.originalPrice ?? ""}
            placeholder="None"
            className={input}
          />
        </label>
        <button
          disabled={pending}
          aria-label={`Save price for ${course.title}`}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <p
          role="status"
          className={`basis-full lg:basis-44 self-center text-sm font-medium ${
            result?.ok ? "text-green-700" : "text-red-600"
          }`}
        >
          {result?.message}
        </p>
      </form>
    </li>
  );
}
