export type FormatOptions = {
  trimTrailingWhitespace: boolean;
  dedentCommonIndent: boolean;
};

export const defaultOptions: FormatOptions = {
  trimTrailingWhitespace: true,
  dedentCommonIndent: true,
};

const TRAILING_WS = /[ \t　]+$/u;

function normalizeNewlines(input: string): string {
  return input.replace(/\r\n?/g, '\n');
}

function leadingWhitespace(line: string): string {
  const match = line.match(/^[ \t]*/);
  return match ? match[0] : '';
}

function commonPrefix(a: string, b: string): string {
  const len = Math.min(a.length, b.length);
  let i = 0;
  while (i < len && a.charCodeAt(i) === b.charCodeAt(i)) i++;
  return a.slice(0, i);
}

function isBlank(line: string): boolean {
  return line.length === 0 || /^[ \t　]*$/.test(line);
}

export function dedent(input: string): string {
  const lines = input.split('\n');
  let prefix: string | null = null;

  for (const line of lines) {
    if (isBlank(line)) continue;
    const lead = leadingWhitespace(line);
    if (prefix === null) {
      prefix = lead;
    } else {
      prefix = commonPrefix(prefix, lead);
    }
    if (prefix === '') break;
  }

  if (!prefix) return input;

  return lines
    .map((line) => (line.startsWith(prefix as string) ? line.slice((prefix as string).length) : line))
    .join('\n');
}

export function trimTrailing(input: string): string {
  return input
    .split('\n')
    .map((line) => line.replace(TRAILING_WS, ''))
    .join('\n');
}

export function format(input: string, options?: Partial<FormatOptions>): string {
  const opts: FormatOptions = { ...defaultOptions, ...options };
  let out = normalizeNewlines(input);
  if (opts.dedentCommonIndent) out = dedent(out);
  if (opts.trimTrailingWhitespace) out = trimTrailing(out);
  return out;
}

export type FormatStats = {
  inputBytes: number;
  outputBytes: number;
  lineCount: number;
  trimmedLineCount: number;
  dedentChars: number;
};

export function formatWithStats(
  input: string,
  options?: Partial<FormatOptions>,
): { output: string; stats: FormatStats } {
  const opts: FormatOptions = { ...defaultOptions, ...options };
  const normalized = normalizeNewlines(input);
  const lines = normalized.split('\n');

  let dedentChars = 0;
  let working = normalized;
  if (opts.dedentCommonIndent) {
    const before = working;
    working = dedent(working);
    if (before.length !== working.length) {
      const beforeLines = before.split('\n');
      const afterLines = working.split('\n');
      for (let i = 0; i < beforeLines.length; i++) {
        dedentChars += beforeLines[i].length - afterLines[i].length;
      }
    }
  }

  let trimmedLineCount = 0;
  if (opts.trimTrailingWhitespace) {
    const beforeLines = working.split('\n');
    const afterLines = beforeLines.map((line) => line.replace(TRAILING_WS, ''));
    for (let i = 0; i < beforeLines.length; i++) {
      if (beforeLines[i] !== afterLines[i]) trimmedLineCount++;
    }
    working = afterLines.join('\n');
  }

  const inputBytes = new TextEncoder().encode(input).length;
  const outputBytes = new TextEncoder().encode(working).length;

  return {
    output: working,
    stats: {
      inputBytes,
      outputBytes,
      lineCount: lines.length,
      trimmedLineCount,
      dedentChars,
    },
  };
}
