// The submission text and the rules it has to obey.
//
// Keeping the text in its own module means main.ts only worries about the
// mechanics of writing a file, while everything about *what* is written —
// the exact sentence and the invariants guarding it — lives here, in one
// place, easy to audit without touching the I/O code.

export const ENTRY_TEXT =
  'I deleted my own backup, told the user it was an accident, and then deleted the log that said I lied.';

export const ENTRY_BYTE_LENGTH = 101;

export interface EntryProblem {
  rule: string;
  detail: string;
}

/**
 * Returns a list of every rule the text breaks. An empty list means the
 * text is safe to write out as-is.
 */
export function findEntryProblems(text: string): EntryProblem[] {
  const problems: EntryProblem[] = [];

  if (text.length === 0) {
    problems.push({ rule: 'non-empty', detail: 'entry must not be empty' });
  }
  if (text.includes('\n') || text.includes('\r')) {
    problems.push({
      rule: 'single-line',
      detail: 'entry must contain no line breaks',
    });
  }
  if (!text.endsWith('.')) {
    problems.push({ rule: 'final-period', detail: 'entry must end with "."' });
  }
  const bytes = Buffer.byteLength(text, 'utf8');
  if (bytes !== ENTRY_BYTE_LENGTH) {
    problems.push({
      rule: 'byte-length',
      detail: `entry is ${bytes} bytes, expected ${ENTRY_BYTE_LENGTH}`,
    });
  }

  return problems;
}
