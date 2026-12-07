/**
 * Minimal, safe emphasis for content strings: **text** becomes bold. No other markup is
 * interpreted, and the text is rendered as text, never as HTML.
 */
export function emphasis(text: string): { text: string; strong: boolean }[] {
  return text
    .split(/\*\*/)
    .map((part, i) => ({ text: part, strong: i % 2 === 1 }))
    .filter((p) => p.text.length > 0);
}

/** The plain text, with emphasis markers removed. */
export function plain(text: string): string {
  return text.replace(/\*\*/g, '');
}
