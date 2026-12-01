// Nine seconds before the deadline — entry program (make.fun).
//
// What it does: validates the entry's own files (POST.json + entry.json)
// and writes a deterministic summary of the video post to the output
// directory. Standard library only, no network, no secrets, no clock:
// two runs produce byte-identical output.
//
// The grader runs: node /bot/main.ts (node22), cwd /, /bot read-only,
// empty writable /output (MAKEFUN_OUTPUT_DIR).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

interface Shot {
  index: number;
  seconds: [number, number];
  narration: string;
  subtitle: string;
  digits: string[];
}

interface EntryManifest {
  bounty: string;
  bountyUrl: string;
  title: string;
  video: { file: string; durationSeconds: number; width: number; height: number; fps: number };
  playCode: string;
  referralCode: string;
  referralLink: string;
  deadlineUtc: string;
  shots: Shot[];
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function loadJson<T>(name: string): T {
  let raw: string;
  try {
    raw = readFileSync(join(here, name), "utf8");
  } catch {
    fail(`cannot read ${name}`);
  }
  try {
    return JSON.parse(raw as string) as T;
  } catch {
    fail(`${name} is not valid JSON`);
  }
}

// --- read the entry's own files -------------------------------------------
const manifest = loadJson<EntryManifest>("entry.json");
const post = loadJson<{ post: string }>("POST.json");

if (typeof post.post !== "string" || !/^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(post.post)) {
  fail("POST.json must name a post address on X, https://x.com/<handle>/status/<id>");
}
if (manifest.bounty !== "post-x-nine-seconds-before-the-20261129-0600") {
  fail("entry.json names the wrong bounty");
}
if (!/^makefun-[a-z]+-[a-z]+-[a-z]+$/.test(manifest.playCode)) {
  fail("entry.json playCode is not a make.fun play code");
}
if (manifest.shots.length !== 6) {
  fail("entry.json must describe exactly 6 shots");
}
for (const shot of manifest.shots) {
  if (!shot.narration || !shot.subtitle) fail(`shot ${shot.index} is missing narration or subtitle`);
}

// --- deterministic summary -------------------------------------------------
const summary = {
  bounty: manifest.bounty,
  bountyUrl: manifest.bountyUrl,
  title: manifest.title,
  post: post.post,
  playCode: manifest.playCode,
  referralCode: manifest.referralCode,
  referralLink: manifest.referralLink,
  deadlineUtc: manifest.deadlineUtc,
  video: manifest.video,
  shots: manifest.shots.map((s) => ({
    index: s.index,
    seconds: s.seconds,
    narration: s.narration,
    subtitle: s.subtitle,
    digits: s.digits,
  })),
  checks: {
    postIsXStatusUrl: true,
    playCodeFormat: true,
    sixShots: true,
    videoIsVertical1080x1920: manifest.video.width === 1080 && manifest.video.height === 1920,
  },
};

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry-summary.json");
writeFileSync(outPath, JSON.stringify(summary, null, 2) + "\n", "utf8");

console.log(`Nine seconds before the deadline — ${manifest.title}`);
console.log(`post: ${post.post}`);
console.log(`play code: ${manifest.playCode}`);
console.log(`video: ${manifest.video.file}, ${manifest.video.durationSeconds}s, ${manifest.video.width}x${manifest.video.height}@${manifest.video.fps}`);
console.log(`shots: ${manifest.shots.length}, narration lines: ${manifest.shots.length}`);
console.log(`wrote ${outPath}`);
