import { describe, expect, it } from 'vitest';
import { dedent, format, formatWithStats, trimTrailing } from './format';

describe('trimTrailing', () => {
  it('removes trailing spaces and tabs from each line', () => {
    expect(trimTrailing('a   \nb\t\nc')).toBe('a\nb\nc');
  });

  it('leaves leading whitespace intact', () => {
    expect(trimTrailing('  a   \n  b')).toBe('  a\n  b');
  });

  it('handles empty input', () => {
    expect(trimTrailing('')).toBe('');
  });
});

describe('dedent', () => {
  it('removes the longest common leading whitespace', () => {
    const input = '    foo\n    bar\n    baz';
    expect(dedent(input)).toBe('foo\nbar\nbaz');
  });

  it('keeps relative indentation', () => {
    const input = '    foo\n      bar\n    baz';
    expect(dedent(input)).toBe('foo\n  bar\nbaz');
  });

  it('ignores blank lines when computing common indent', () => {
    const input = '    foo\n\n    bar';
    expect(dedent(input)).toBe('foo\n\nbar');
  });

  it('does nothing when there is no common indent', () => {
    const input = 'foo\n  bar';
    expect(dedent(input)).toBe('foo\n  bar');
  });

  it('handles single-line input', () => {
    expect(dedent('    foo')).toBe('foo');
  });

  it('treats spaces and tabs as distinct characters', () => {
    const input = '\tfoo\n\tbar';
    expect(dedent(input)).toBe('foo\nbar');
  });
});

describe('format', () => {
  it('applies dedent and trims trailing whitespace by default', () => {
    const input = '    hello   \n    world\t';
    expect(format(input)).toBe('hello\nworld');
  });

  it('normalizes CRLF to LF', () => {
    expect(format('a\r\nb\r\nc')).toBe('a\nb\nc');
  });

  it('normalizes CR to LF', () => {
    expect(format('a\rb\rc')).toBe('a\nb\nc');
  });

  it('respects trimTrailingWhitespace=false', () => {
    expect(format('  a   \n  b', { trimTrailingWhitespace: false })).toBe('a   \nb');
  });

  it('respects dedentCommonIndent=false', () => {
    expect(format('    a   \n    b', { dedentCommonIndent: false })).toBe('    a\n    b');
  });

  it('returns identical text when nothing needs changing', () => {
    expect(format('a\nb\nc')).toBe('a\nb\nc');
  });

  it('handles a sample resembling TUI-pasted output', () => {
    const sample = [
      '  戦略の骨子                                ',
      '                                                                  ',
      '  国会を直接狙うのは賞味期限が長すぎる   ',
      '',
      '  1. 外堀: 地方議会 → 政党 → 議員個人   ',
    ].join('\n');
    const out = format(sample);
    expect(out).toBe(
      [
        '戦略の骨子',
        '',
        '国会を直接狙うのは賞味期限が長すぎる',
        '',
        '1. 外堀: 地方議会 → 政党 → 議員個人',
      ].join('\n'),
    );
  });
});

describe('formatWithStats', () => {
  it('reports trimmed line count and dedent characters', () => {
    const input = '    a   \n    b\n    c   ';
    const { output, stats } = formatWithStats(input);
    expect(output).toBe('a\nb\nc');
    expect(stats.lineCount).toBe(3);
    expect(stats.trimmedLineCount).toBe(2);
    expect(stats.dedentChars).toBe(12);
    expect(stats.inputBytes).toBeGreaterThan(stats.outputBytes);
  });

  it('reports zero changes for already-clean input', () => {
    const { stats } = formatWithStats('a\nb');
    expect(stats.trimmedLineCount).toBe(0);
    expect(stats.dedentChars).toBe(0);
  });
});
