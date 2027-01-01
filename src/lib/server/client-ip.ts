import "server-only";

/** One IPv6 visitor can use any address in their /64 network, so count the network. */
function network(ip: string) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const end = tail ? tail.split(":") : [];
    groups.push(...Array(Math.max(0, 8 - groups.length - end.length)).fill("0"), ...end);
  }
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}

/**
 * Visitor address as reported by the hosting proxy; used only for rate limits.
 * Each host is trusted only for the header it overwrites: any other can be faked.
 */
export function clientIp(headers: Headers) {
  if (process.env.AMPLIFY_APP_NAME) {
    // "address:port", set by CloudFront. Amplify passes x-real-ip through unchecked.
    const viewer = headers.get("cloudfront-viewer-address");
    return viewer ? network(viewer.replace(/:\d+$/, "").replace(/^\[|\]$/g, "")) : "unknown";
  }
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim();
  return ip ? network(ip) : "unknown";
}
