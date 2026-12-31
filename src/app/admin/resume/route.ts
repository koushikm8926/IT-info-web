import { isAdmin } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Not signed in", { status: 401 });

  const store = getStore();
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const item = await store.get(id);
  if (!item?.resume) return new Response("Not found", { status: 404 });

  const body = await store.getFile(item.resume.key);
  return new Response(new Uint8Array(body), {
    headers: {
      // Always a download, never opened as a page on this site.
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(item.resume.filename).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16))}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
