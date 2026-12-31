/** Every public form, shared by the browser, the API and the admin portal. */

export interface FieldDef {
  name: string;
  label: string;
  max: number;
  optional?: boolean;
  kind?: "email" | "url";
}

const name: FieldDef = { name: "name", label: "Name", max: 120 };
const email: FieldDef = { name: "email", label: "Email", max: 200, kind: "email" };
const phone: FieldDef = { name: "phone", label: "Phone", max: 40 };
const company: FieldDef = { name: "company", label: "Company", max: 200 };

export const FORMS = {
  contact: {
    label: "Contact",
    fields: [
      name,
      email,
      phone,
      { name: "division", label: "Enquiry for", max: 100 },
      { name: "subject", label: "Subject", max: 200 },
      { name: "message", label: "Message", max: 5000 },
    ],
  },
  services: {
    label: "IT Services",
    fields: [
      name,
      email,
      company,
      { name: "service", label: "Service required", max: 100 },
      { name: "message", label: "Project description", max: 5000 },
    ],
  },
  consulting: {
    label: "Consulting",
    fields: [
      name,
      email,
      phone,
      company,
      { name: "service", label: "Consulting service", max: 100 },
      { name: "timeline", label: "Expected timeline", max: 100 },
      { name: "message", label: "Challenge", max: 5000 },
    ],
  },
  staffing: {
    label: "Staffing",
    fields: [
      name,
      email,
      company,
      { name: "model", label: "Staffing model", max: 100 },
      { name: "message", label: "Role & skill requirements", max: 5000 },
    ],
  },
  careers: {
    label: "Job application",
    fields: [
      name,
      email,
      phone,
      { name: "job", label: "Applied for", max: 200 },
      { name: "experience", label: "Total experience", max: 100 },
      { name: "link", label: "LinkedIn / portfolio", max: 500, optional: true, kind: "url" },
    ],
  },
  edutech: {
    label: "Course enquiry",
    fields: [
      name,
      email,
      phone,
      { name: "course", label: "Course", max: 200 },
      { name: "message", label: "Question", max: 2000, optional: true },
    ],
  },
  newsletter: { label: "Newsletter", fields: [email] },
} satisfies Record<string, { label: string; fields: FieldDef[] }>;

export type FormType = keyof typeof FORMS;

export function isFormType(value: unknown): value is FormType {
  return typeof value === "string" && Object.hasOwn(FORMS, value);
}

export const STATUSES = ["new", "in-progress", "closed"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABELS: Record<Status, string> = {
  new: "New",
  "in-progress": "In progress",
  closed: "Closed",
};

export interface Submission {
  /** `<ISO time>_<uuid>`: unique, and sorts by date. */
  id: string;
  type: FormType;
  createdAt: string;
  status: Status;
  fields: Record<string, string>;
  resume?: { key: string; filename: string };
}

/** Kept under the 4.5 MB request limit of Vercel Functions. */
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;
