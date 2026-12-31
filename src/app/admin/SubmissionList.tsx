"use client";

import { useState, useTransition } from "react";
import {
  FORMS,
  STATUSES,
  STATUS_LABELS,
  type FieldDef,
  type FormType,
  type Status,
  type Submission,
} from "@/lib/submissions";
import { deleteSubmission, setStatus } from "./actions";

const BADGE: Record<Status, string> = {
  new: "bg-blue-100 text-blue-800",
  "in-progress": "bg-amber-100 text-amber-800",
  closed: "bg-slate-200 text-slate-700",
};
const control =
  "px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:ring-2 focus:ring-blue-600 outline-none";

export function SubmissionList({ items }: { items: Submission[] }) {
  const [type, setType] = useState<FormType | "all">("all");
  const [status, setStatusFilter] = useState<Status | "all">("all");
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const shown = items.filter(
    (i) =>
      (type === "all" || i.type === type) &&
      (status === "all" || i.status === status) &&
      (!query || Object.values(i.fields).some((v) => v.toLowerCase().includes(query)))
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search"
          placeholder="Search name, email, message…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${control} flex-1 min-w-52`}
        />
        <select
          aria-label="Form"
          value={type}
          onChange={(e) => setType(e.target.value as FormType | "all")}
          className={control}
        >
          <option value="all">All forms</option>
          {Object.entries(FORMS).map(([key, form]) => (
            <option key={key} value={key}>
              {form.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          value={status}
          onChange={(e) => setStatusFilter(e.target.value as Status | "all")}
          className={control}
        >
          <option value="all">Any status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-slate-500" aria-live="polite">
        {shown.length} of {items.length} shown ·{" "}
        {items.filter((i) => i.status === "new").length} new
      </p>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
          {items.length ? "Nothing matches these filters." : "No enquiries yet."}
        </p>
      ) : (
        <ul className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {shown.map((item) => (
            <Row key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Row({ item }: { item: Submission }) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const f = item.fields;
  const about = f.job ?? f.course ?? f.subject ?? f.company ?? "";

  return (
    <li className={pending ? "opacity-50" : undefined}>
      <details>
        <summary className="cursor-pointer px-5 py-4 grid gap-x-4 gap-y-1 sm:grid-cols-[1fr_9rem_7rem_11rem] items-center text-sm hover:bg-slate-50">
          <span className="min-w-0">
            <span className="font-semibold text-slate-900">{f.name ?? f.email}</span>
            {about && <span className="text-slate-500"> · {about}</span>}
          </span>
          <span className="text-slate-600">{FORMS[item.type].label}</span>
          <span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE[item.status]}`}>
              {STATUS_LABELS[item.status]}
            </span>
          </span>
          <time dateTime={item.createdAt} className="text-slate-500 sm:text-right">
            {new Date(item.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            })}
          </time>
        </summary>

        <div className="px-5 pb-5 pt-1 space-y-5">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[12rem_1fr] text-sm">
            {(FORMS[item.type].fields as FieldDef[])
              .filter((field) => f[field.name])
              .map((field) => (
                <div key={field.name} className="contents">
                  <dt className="text-slate-500">{field.label}</dt>
                  <dd className="text-slate-900 whitespace-pre-wrap break-words min-w-0">
                    <Value field={field} value={f[field.name]} />
                  </dd>
                </div>
              ))}
            {item.resume && (
              <div className="contents">
                <dt className="text-slate-500">Resume</dt>
                <dd>
                  <a
                    href={`/admin/resume?id=${encodeURIComponent(item.id)}`}
                    className="text-blue-700 hover:underline break-all"
                  >
                    Download {item.resume.filename}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-slate-600 flex items-center gap-2">
              Status
              <select
                value={item.status}
                disabled={pending}
                onChange={(e) => {
                  const next = e.target.value as Status;
                  startTransition(() => setStatus(item.id, next));
                }}
                className={control}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
            {confirming ? (
              <span className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-slate-700">Delete permanently? This can&apos;t be undone.</span>
                <button
                  disabled={pending}
                  onClick={() => startTransition(() => deleteSubmission(item.id))}
                  className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                  Yes, delete
                </button>
                <button onClick={() => setConfirming(false)} className="font-medium text-slate-600">
                  Cancel
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirming(true)}
                className="text-sm font-medium text-red-600 hover:text-red-700"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </details>
    </li>
  );
}

function Value({ field, value }: { field: FieldDef; value: string }) {
  const link = "text-blue-700 hover:underline";
  if (field.kind === "email") return <a href={`mailto:${value}`} className={link}>{value}</a>;
  if (field.name === "phone") {
    return <a href={`tel:${value.replace(/[^\d+]/g, "")}`} className={link}>{value}</a>;
  }
  // The API only accepts http(s) links here.
  if (field.kind === "url") {
    return <a href={value} target="_blank" rel="noopener noreferrer" className={link}>{value}</a>;
  }
  return value;
}
