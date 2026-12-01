// main.ts — entrypoint for the make.fun "agent builds a game from one prompt" bounty.
//
// The entry is the X post itself: a short video of an AI agent building the tiny
// browser game in game/index.html from one prompt, ending on make.fun's referral
// end card. This program's only job is to hand the gate the post's address: it
// reads POST.json from the repository root and writes it, byte-for-byte
// deterministic, to the output directory. No network, no wall clock, no files
// outside the repository; two runs write the same bytes.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const POST_FILE = "POST.json";

// An X post address looks like https://x.com/<handle>/status/<digits>
// (twitter.com passes too). Anything else is not a post the gate can read.
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const raw = (() => {
  try {
    return readFileSync(join(BOT_DIR, POST_FILE), "utf8");
  } catch (err) {
    fail(`could not read ${join(BOT_DIR, POST_FILE)}: ${(err as Error).message}`);
  }
})();

let post: unknown;
try {
  post = JSON.parse(raw as string);
} catch {
  fail(`${POST_FILE} is not valid JSON`);
}

if (typeof post !== "object" || post === null || typeof (post as { url?: unknown }).url !== "string") {
  fail(`${POST_FILE} must be an object with a string "url" field`);
}

const url = (post as { url: string }).url;
if (!POST_URL.test(url)) {
  // The placeholder ships until the video is posted; the gate refuses it as it
  // stands, so say so loudly instead of silently handing in a bad address.
  console.error(`main.ts: warning: ${url} is not a real X post address yet — replace the placeholder in ${POST_FILE} with the posted video's address before submitting.`);
}

// Canonical bytes, every run: one object, one line, one trailing newline.
const out = `${JSON.stringify({ url })}\n`;
mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, POST_FILE);
writeFileSync(outPath, out, "utf8");
// Read it back: the gate reads this file, so prove it round-trips before
// reporting success — a half-written file must fail loudly, not silently.
const back = readFileSync(outPath, "utf8");
if (back !== out || (JSON.parse(back) as { url: string }).url !== url) {
  fail(`wrote ${outPath} but it did not read back as expected`);
}
console.log(`main.ts: wrote ${outPath} for ${url}`);
