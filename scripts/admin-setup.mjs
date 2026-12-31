// Creates (or changes) the admin login: npm run admin:setup
// Only a salted hash of the password is written to .env.local (git-ignored).
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

let hidden = false;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const write = rl._writeToOutput?.bind(rl);
rl._writeToOutput = (text) => { if (!hidden) write?.(text); };
const lines = rl[Symbol.asyncIterator]();
async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  return value ?? "";
}

const email = (await ask("Admin email: ")).trim();
const password = await ask("New password (at least 12 characters, not shown): ", true);
const again = await ask("Repeat password: ", true);
rl.close();

const problem =
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "That email doesn't look right."
  : password.length < 12 ? "The password needs at least 12 characters."
  : password !== again ? "The passwords don't match."
  : null;
if (problem) {
  console.error(`${problem} Nothing was changed.`);
  process.exit(1);
}

const file = ".env.local";
const salt = randomBytes(16);
const values = {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`,
  SESSION_SECRET: randomBytes(32).toString("hex"),
};
const kept = existsSync(file)
  ? readFileSync(file, "utf8").split("\n").filter((l) => l && !Object.keys(values).some((k) => l.startsWith(`${k}=`)))
  : [];
writeFileSync(file, [...kept, ...Object.entries(values).map(([k, v]) => `${k}=${v}`), ""].join("\n"), { mode: 0o600 });
console.log(`Saved to ${file}. Sign in at /admin.`);
