import { randomUUID } from "node:crypto";
import {
  FORMS,
  MAX_RESUME_BYTES,
  isFormType,
  type FieldDef,
  type Submission,
} from "@/lib/submissions";
import { clientIp } from "@/lib/server/client-ip";
import { getStore } from "@/lib/server/store";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Checks the file's first bytes, not just its name. */
function resumeExtension(filename: string, bytes: Uint8Array) {
  const ext = filename.toLowerCase().match(/\.(pdf|docx?)$/)?.[1];
  const magic = Buffer.from(bytes.subarray(0, 4)).toString("hex");
  const expected = { pdf: "25504446", docx: "504b0304", doc: "d0cf11e0" };
  return ext && expected[ext as keyof typeof expected] === magic ? ext : null;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && URL.parse(origin)?.host !== host) return fail("Not allowed.", 403);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_RESUME_BYTES + 100_000) {
    return fail("Your resume is too large. Please upload a file under 4 MB.", 413);
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fail("Invalid form data.");
  }

  // Hidden field that people never see; bots fill it in. Pretend it worked.
  if (data.get("website")) return Response.json({ ok: true });

  const type = data.get("type");
  if (!isFormType(type)) return fail("Unknown form.");

  const fields: Record<string, string> = {};
  for (const field of FORMS[type].fields as FieldDef[]) {
    const raw = data.get(field.name);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
      if (field.optional) continue;
      return fail(`${field.label} is required.`);
    }
    if (value.length > field.max) return fail(`${field.label} is too long.`);
    if (field.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return fail("Please enter a valid email address.");
    }
    if (field.kind === "url" && !/^https?:\/\//i.test(value)) {
      return fail(`${field.label} must start with http:// or https://`);
    }
    fields[field.name] = value;
  }

  const createdAt = new Date().toISOString();
  const submission: Submission = {
    id: `${createdAt}_${randomUUID()}`,
    type,
    createdAt,
    status: "new",
    fields,
  };

  let resume: Uint8Array | undefined;
  if (type === "careers") {
    const file = data.get("resume");
    if (!(file instanceof File) || file.size === 0) return fail("Please attach your resume.");
    if (file.size > MAX_RESUME_BYTES) {
      return fail("Your resume is too large. Please upload a file under 4 MB.", 413);
    }
    resume = new Uint8Array(await file.arrayBuffer());
    const ext = resumeExtension(file.name, resume);
    if (!ext) return fail("Please upload your resume as a PDF, DOC or DOCX file.");
    submission.resume = {
      key: `resumes/${randomUUID()}.${ext}`,
      filename: file.name.slice(-150),
    };
  }

  try {
    const store = getStore();
    if ((await store.hit(`form:${clientIp(request.headers)}`, 600)) > 10) {
      return fail("Too many submissions. Please try again in a few minutes.", 429);
    }
    if (resume && submission.resume) await store.putFile(submission.resume.key, resume);
    await store.add(submission);
  } catch (error) {
    console.error("Could not save submission", error);
    return fail("Sorry, we couldn't send this. Please try again or call us.", 500);
  }
  return Response.json({ ok: true });
}
