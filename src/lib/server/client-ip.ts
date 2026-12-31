import "server-only";

/** Visitor address as reported by the hosting proxy; used only for rate limits. */
export function clientIp(headers: Headers) {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}
