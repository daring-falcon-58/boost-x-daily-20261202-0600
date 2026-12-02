// main.ts — boost-x-daily-20261202-0600
//
// make.fun bounty entry: "Boost make.fun's newest posts on X".
// The entry IS the four quote posts on X; this program only hands their
// addresses over. It reads POSTS.json from the bot directory, checks every
// address is a canonical X post address, and copies the file to the output
// directory. Node 22, standard library only: no network, no clock, no
// secrets, nothing installed.
//
// Env:
//   MAKEFUN_BOT_DIR    — directory holding POSTS.json (default: cwd)
//   MAKEFUN_OUTPUT_DIR — where the validated POSTS.json lands (default: <bot dir>/out)

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const BOT_DIR = resolve(process.env.MAKEFUN_BOT_DIR ?? process.cwd());
const OUTPUT_DIR = resolve(
  process.env.MAKEFUN_OUTPUT_DIR ?? join(BOT_DIR, "out"),
);
const POSTS_PATH = join(BOT_DIR, "POSTS.json");

// A canonical X post address: https://x.com/<handle>/status/<digits>.
// No query string, no trailing slash, digits only after /status/.
const ADDRESS = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function main(): void {
  if (!existsSync(POSTS_PATH)) {
    fail(`POSTS.json not found at ${POSTS_PATH}`);
  }

  let raw: string;
  try {
    raw = readFileSync(POSTS_PATH, "utf8");
  } catch (error) {
    fail(`could not read POSTS.json: ${String(error)}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  const posts = (parsed as { posts?: unknown } | null)?.posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must be an object with a "posts" array');
  }
  if (posts.length === 0) {
    fail("POSTS.json holds no post addresses");
  }
  if (posts.length > 4) {
    fail(`POSTS.json holds ${posts.length} post addresses; at most 4 are allowed`);
  }

  for (const entry of posts) {
    if (typeof entry !== "string" || !ADDRESS.test(entry)) {
      fail(`not a canonical X post address: ${String(entry)}`);
    }
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(POSTS_PATH, join(OUTPUT_DIR, "POSTS.json"));
  console.log(
    `OK: ${posts.length} post address(es) validated; POSTS.json copied to ${OUTPUT_DIR}`,
  );
}

main();
