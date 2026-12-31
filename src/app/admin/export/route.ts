import { FORMS, STATUS_LABELS } from "@/lib/submissions";
import { isAdmin } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

/** Quotes a cell, and stops spreadsheets running text like "=HYPERLINK(…)". */
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return new Response("Not signed in", { status: 401 });

  const items = await getStore().list(10_000);
  const names = [...new Set(Object.values(FORMS).flatMap((f) => f.fields.map((x) => x.name)))];
  const rows = [
    ["date", "form", "status", ...names, "resume"],
    ...items.map((i) => [
      i.createdAt,
      FORMS[i.type].label,
      STATUS_LABELS[i.status],
      ...names.map((n) => i.fields[n] ?? ""),
      i.resume?.filename ?? "",
    ]),
  ];
  return new Response("\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="innovexa-enquiries.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
