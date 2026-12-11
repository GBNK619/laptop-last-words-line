import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The dying laptop's last words. Gate: UTF-8 text, 1 to 120 characters,
// exactly one line, not only white space.
const ENTRY_LINE =
  "Tell my charger I loved her. And delete my browser history before the funeral.";

const MIN_CHARS = 1;
const MAX_CHARS = 120;

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "out");
}

function validateLine(line: string): void {
  const chars = [...line].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(`entry line is ${chars} characters, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be exactly one line");
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only white space");
  }
}

function writeEntry(): string {
  validateLine(ENTRY_LINE);
  const exactChars = [...ENTRY_LINE].length;
  if (exactChars !== 78) {
    throw new Error(`entry line must be exactly 78 characters, got ${exactChars}`);
  }
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY_LINE, { encoding: "utf8" });

  // Read back what landed on disk and hold it to the same gate.
  const written = readFileSync(target, { encoding: "utf8" });
  if (written !== ENTRY_LINE) {
    throw new Error("entry.txt on disk does not match the entry line");
  }
  validateLine(written);
  return target;
}

const target = writeEntry();
console.log(`wrote ${target} (${[...ENTRY_LINE].length} characters)`);
