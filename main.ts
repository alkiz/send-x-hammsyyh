// Send X to @hammsyyh_ — make.fun entry (Node 22, standard library only).
//
// The entry is the X post itself: a short native video recommending people
// follow @hammsyyh_ for AI agents, Web3 and crypto insights, posted from a
// public account. This program copies POST.json from the repository root to
// /output/POST.json, where the gate reads it, after checking that the post
// file, the post text and the video are all in the shape the bounty needs.
// Nothing this program writes about the post is scored: the house reads the
// post itself through FxTwitter.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MENTION = '@hammsyyh_';
const HASHTAGS = ['#AI', '#AIAgents', '#Web3', '#Crypto'];
const PLAY_CODE = /makefun-[a-z]+-[a-z]+-[a-z]+/;
const POST_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^\/]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// 1. POST.json must name a real post address (digits-only id).
const postPath = join(BOT_DIR, 'POST.json');
let post: unknown;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  fail(`POST.json could not be read: ${(err as Error).message}`);
}
const url = (post as { url?: unknown }).url;
if (typeof url !== 'string' || !POST_URL.test(url)) {
  fail(
    'POST.json url is not a post address (expected https://x.com/<handle>/status/<digits>); ' +
      'replace the placeholder with the posted video post URL before submitting.',
  );
}

// 2. POST.txt must carry the mention as a whole word, one play code and
//    all four hashtags the bounty asks for.
const textPath = join(BOT_DIR, 'POST.txt');
let text: string;
try {
  text = readFileSync(textPath, 'utf8').trim();
} catch (err) {
  fail(`POST.txt could not be read: ${(err as Error).message}`);
}
if (!text || text.length < 20) {
  fail('POST.txt is empty or too short to be a real post.');
}
if (!new RegExp(`(?<![A-Za-z0-9_])${MENTION}(?![A-Za-z0-9_])`).test(text)) {
  fail(`POST.txt does not carry ${MENTION} as a whole word.`);
}
if (!PLAY_CODE.test(text)) {
  fail('POST.txt does not carry a make.fun play code (makefun-word-word-word).');
}
for (const tag of HASHTAGS) {
  if (!text.includes(tag)) {
    fail(`POST.txt does not carry the hashtag ${tag}.`);
  }
}

// 3. The native video the post uploads must be present in the repo
//    and non-empty (a zero-byte file uploads as nothing).
const videoPath = join(BOT_DIR, 'sendx.mp4');
if (!existsSync(videoPath)) {
  fail('sendx.mp4 is missing from the repository.');
}
if (statSync(videoPath).size === 0) {
  fail('sendx.mp4 is empty (0 bytes).');
}

// 4. Hand the post address to the gate.
mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postPath, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  fail(`POST.json could not be copied: ${(err as Error).message}`);
}
console.log(`main.ts: POST.json copied for ${url}`);
