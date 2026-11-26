// Writes the bounty entry to /output/entry.txt, exactly as-is.
//
// The entry text and its validation rules live in entry.ts; this file only
// handles the filesystem side: make the directory, write the bytes, then
// read the file back and confirm it matches before declaring success.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ENTRY_TEXT, findEntryProblems } from './entry.ts';

const OUTPUT_PATH = '/output/entry.txt';

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function emit(text: string): void {
  const problems = findEntryProblems(text);
  if (problems.length > 0) {
    for (const { rule, detail } of problems) {
      console.error(`invalid entry [${rule}]: ${detail}`);
    }
    fail('entry failed validation, nothing written');
  }

  mkdirSync('/output', { recursive: true });
  writeFileSync(OUTPUT_PATH, text, 'utf8');

  // Read-back: the file on disk must be byte-identical to the entry text.
  // A trailing newline snuck in by any formatting step would fail here.
  const written = readFileSync(OUTPUT_PATH);
  if (!written.equals(Buffer.from(text, 'utf8'))) {
    fail(`${OUTPUT_PATH} does not match the entry text after writing`);
  }

  console.log(`wrote ${OUTPUT_PATH} (${written.length} bytes, no trailing newline)`);
  console.log(text);
}

try {
  emit(ENTRY_TEXT);
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}
