import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function loadSentence(): string {
  // Resolve relative to this script file, never process.cwd().
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  return readFileSync(join(scriptDir, "sentence.txt"), "utf-8").trim();
}

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!dir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  return dir;
}

function validate(sentence: string): void {
  if (sentence.length < 1 || sentence.length > 200) {
    throw new Error(`sentence must be 1-200 characters, got ${sentence.length}`);
  }
  if (/\s/.test(sentence) === false && sentence.length === 0) {
    throw new Error("sentence must not be only whitespace");
  }
  // Exactly one sentence: a single terminal period and no other
  // sentence-ending punctuation inside.
  const terminators = sentence.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !sentence.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending with a period");
  }
}

function main(): void {
  const sentence = loadSentence();
  validate(sentence);
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "entry.txt"), sentence + "\n", "utf-8");
  console.log(`wrote entry.txt (${sentence.length} chars)`);
}

main();
