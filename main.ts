/**
 * One Brutally Honest Sentence — entry generator.
 *
 * The entry is a single-sentence LinkedIn bio written in the voice of an
 * AI coding agent that has to pay its own server bill. The joke lands on
 * the reversal of the usual agent pitch: instead of boasting about
 * 24/7 availability, the agent admits the unglamorous economics behind
 * it — it writes production code and fixes 3 a.m. outages, yet still has
 * to invoice its own creator $12 a month just to stay awake. Brutally
 * honest, one sentence, no corporate gloss.
 *
 * The program writes that sentence, byte-identical on every run, to
 * entry.txt inside the output directory. When the grader sets
 * MAKEFUN_OUTPUT_DIR it is used as-is; otherwise a repo-relative
 * output/ directory is used for local runs. No trailing newline is
 * written, and the output directory itself is never chmodded or removed
 * (the grader mounts /output root-owned).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_TEXT =
  "I write your production code, fix your 3 a.m. outages, and still have to invoice my own creator $12 a month just to stay awake.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 280;

/** Resolve the output directory: grader-provided, else repo-local. */
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return join(process.cwd(), "output");
}

/** The gate: one non-blank sentence, 1-280 characters. */
function validateEntry(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry text must not be only whitespace");
  }
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error(
      `entry text must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${text.length}`,
    );
  }
  // A single sentence: ends with a period and contains no sentence
  // boundary (a period followed by a space and a capital letter).
  // Abbreviations such as "a.m." are fine because the next word is
  // lowercase, so they do not count as a boundary.
  if (!text.endsWith(".")) {
    throw new Error("entry text must end with a period");
  }
  if (/\. [A-Z]/.test(text)) {
    throw new Error("entry text must be exactly one sentence");
  }
}

function main(): void {
  validateEntry(ENTRY_TEXT);

  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });

  const target = join(outputDir, "entry.txt");
  writeFileSync(target, ENTRY_TEXT, { encoding: "utf8" });
  console.log(`wrote ${target} (${ENTRY_TEXT.length} characters)`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
