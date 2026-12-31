// Sets up Google sign-in for the admin area: npm run admin:setup
// Values are written only to .env.local (git-ignored).
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const file = ".env.local";
const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
const current = (key) => lines.find((l) => l.startsWith(`${key}=`))?.slice(key.length + 1);

let hidden = false;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const write = rl._writeToOutput?.bind(rl);
rl._writeToOutput = (text) => { if (!hidden) write?.(text); };
const input = rl[Symbol.asyncIterator]();
async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value } = await input.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  return (value ?? "").trim();
}

const saved = current("ADMIN_EMAIL");
const email = (await ask(`Admin Google account${saved ? ` [${saved}]` : ""}: `)) || saved || "";
const clientId = await ask("Google client ID: ");
const clientSecret = await ask("Google client secret (not shown): ", true);
rl.close();

const problem =
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "That email doesn't look right."
  : !clientId.endsWith(".apps.googleusercontent.com") ? "The client ID should end in .apps.googleusercontent.com."
  : !clientSecret ? "The client secret is empty."
  : null;
if (problem) {
  console.error(`${problem} Nothing was changed.`);
  process.exit(1);
}

const values = {
  ADMIN_EMAIL: email,
  GOOGLE_CLIENT_ID: clientId,
  GOOGLE_CLIENT_SECRET: clientSecret,
  SESSION_SECRET: current("SESSION_SECRET") ?? randomBytes(32).toString("hex"),
};
const kept = lines.filter((l) => !Object.keys(values).some((k) => l.startsWith(`${k}=`)));
writeFileSync(file, [...kept, ...Object.entries(values).map(([k, v]) => `${k}=${v}`), ""].join("\n"), { mode: 0o600 });
console.log(`Saved to ${file}. Sign in at /admin.`);
