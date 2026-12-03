// One-Line Office Joke Laugh-Off
// Writes a single funny line about office life to entry.txt.
// Node 22, stdlib only. No dependencies.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one line, one sentence, concrete scene + surprise twist.
// Chosen by pairwise judging against the judge brief (see README.md).
// Winner: a full arc (farewell -> stay -> reclassified), a named human
// victim, and a twist noun ("cost") as the last word.
const JOKE =
  "Dave from Finance expensed his own farewell lunch, stayed anyway, and now Accounting lists him as a recurring cost.";

// Gate from the kit's RULES.txt: entry.txt must be UTF-8 text of 1 to 200
// characters, not only white space.
const MAX_CHARS = 200;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function validateJoke(joke: string): void {
  if (joke.length < 1) {
    fail("joke is empty");
  }
  if (joke.length > MAX_CHARS) {
    fail(`joke is ${joke.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (joke.trim().length === 0) {
    fail("joke is only white space");
  }
  if (joke.includes("\n") || joke.includes("\r")) {
    fail("joke must be exactly one line");
  }
}

validateJoke(JOKE);

// Audit the joke's shape against the winner-learnings rules, before it is
// written: it must end on a twist noun, never on a negation ("never",
// "not", "no"), and it must carry a named human (a capitalised name that
// is not the first word) so the punchline has a victim, not a concept.
function auditEntry(joke: string): void {
  const words = joke.split(/\s+/).filter((w) => w.length > 0);
  const lastWord = words[words.length - 1].replace(/[^A-Za-z]+$/, "");
  const bannedEndings = ["never", "not", "no"];
  if (bannedEndings.includes(lastWord.toLowerCase())) {
    fail(`joke ends on a negation ("${lastWord}"), not a twist noun`);
  }
  const namedHuman = words
    .slice(1)
    .some((w) => /^[A-Z][a-z]+$/.test(w));
  if (!namedHuman) {
    fail("joke has no named human after the first word");
  }
  console.log(
    `audit: ${words.length} words, last word "${lastWord}", named human present`,
  );
}

auditEntry(JOKE);

const rawOutDir = process.env.MAKEFUN_OUTPUT_DIR;
const outDir =
  rawOutDir !== undefined && rawOutDir.trim() !== ""
    ? rawOutDir
    : "/output";
const outPath = join(outDir, "entry.txt");

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JOKE, "utf8");

// Read the file back and verify it matches byte for byte, with no trailing
// newline added.
const written = readFileSync(outPath, "utf8");
if (written !== JOKE) {
  fail("read-back mismatch: entry.txt does not match the joke byte for byte");
}

console.log(`wrote ${JOKE.length} characters to ${outPath}`);
