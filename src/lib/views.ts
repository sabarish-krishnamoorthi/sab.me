// Turns figures into the lines shown on a page. Used twice: at build time, to print the
// worked example into the HTML, and in the browser, when the reader types their own figures.
import { commute, compareMoveIn, formatINR, moveIn } from './calc';

/** Fills {name} slots in a sentence. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');
}

export type Values = Record<string, number>;
export type Lines = Record<string, string>;

export interface MoveInStrings {
  flatA: string;
  flatB: string;
  sumMore: string;
  sumSame: string;
}

export function moveInLines(v: Values, s: MoveInStrings): Lines {
  const a = moveIn(v['rent-a']!, v['months-a']!);
  const b = moveIn(v['rent-b']!, v['months-b']!);
  const result = compareMoveIn(a, b);
  const amount = formatINR(result.difference);
  return {
    'a-deposit': `${formatINR(a.rent)} × ${a.months} = ${formatINR(a.deposit)}`,
    'a-first': formatINR(a.rent),
    'a-cash': `${formatINR(a.deposit)} + ${formatINR(a.rent)} = ${formatINR(a.cash)}`,
    'b-deposit': `${formatINR(b.rent)} × ${b.months} = ${formatINR(b.deposit)}`,
    'b-first': formatINR(b.rent),
    'b-cash': `${formatINR(b.deposit)} + ${formatINR(b.rent)} = ${formatINR(b.cash)}`,
    verdict:
      result.more === 'same'
        ? fill(s.sumSame, { amount: formatINR(a.cash) })
        : fill(s.sumMore, {
            amount,
            more: result.more === 'b' ? s.flatB : s.flatA,
            less: result.more === 'b' ? s.flatA : s.flatB,
          }),
  };
}

export interface CommuteStrings {
  sumLess: string;
  sumMore: string;
  sumSame: string;
  breakEven: string;
}

export function commuteLines(v: Values, s: CommuteStrings): Lines {
  const near = v['near']!;
  const far = v['far']!;
  const extra = v['extra']!;
  const days = v['days']!;
  const c = commute(near, far, extra, days);
  return {
    raise: `${formatINR(far)} − ${formatINR(near)} = ${formatINR(c.raise)}`,
    travel: `${formatINR(extra)} × ${days} = ${formatINR(c.travel)}`,
    left: `${formatINR(c.raise)} − ${formatINR(c.travel)} = ${formatINR(c.left)}`,
    verdict:
      c.left === 0
        ? s.sumSame
        : fill(c.left < 0 ? s.sumLess : s.sumMore, { amount: formatINR(Math.abs(c.left)) }),
    // Only meaningful when the farther job pays more.
    'break-even': c.raise > 0 ? fill(s.breakEven, { amount: formatINR(c.breakEvenPerDay) }) : '',
  };
}
