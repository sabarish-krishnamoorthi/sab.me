// Turns figures into the lines shown on a page. Used twice: at build time, to print the
// worked example into the HTML, and in the browser, when the reader types their own figures.
import { commute, compareMoveIn, formatDays, formatINR, moveIn, workWeek } from './calc';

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
  changeFalls: string;
  changeFlips: string;
  changeEqual: string;
  changeGeneral: string;
}

/**
 * "What could change the answer", worked from the figures on screen: halve the deposit months
 * of the flat that needs more, and say what happens to the gap.
 */
function moveInChange(result: ReturnType<typeof compareMoveIn>, s: MoveInStrings): string {
  if (result.more === 'same') return s.changeGeneral;
  const [big, small] = result.more === 'b' ? [result.b, result.a] : [result.a, result.b];
  const [flat, other] = result.more === 'b' ? [s.flatB, s.flatA] : [s.flatA, s.flatB];
  if (big.months === 0) return s.changeGeneral;
  const alt = big.months >= 2 ? Math.floor(big.months / 2) : 0;
  const newGap = moveIn(big.rent, alt).cash - small.cash;
  const template = newGap > 0 ? s.changeFalls : newGap < 0 ? s.changeFlips : s.changeEqual;
  return fill(template, {
    flat,
    other,
    alt: String(alt),
    months: String(big.months),
    gap: formatINR(result.difference),
    newGap: formatINR(Math.abs(newGap)),
  });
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
    change: moveInChange(result, s),
  };
}

export interface CommuteStrings {
  sumLess: string;
  sumMore: string;
  sumSame: string;
  breakEven: string;
  changeMore: string;
  changeLess: string;
  changeSame: string;
  time: string;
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
    change: commuteChange(near, far, extra, days, s),
    // An extra 45 minutes each way is 1.5 hours a working day.
    time: fill(s.time, { hours: formatDays(1.5 * days), days: String(days) }),
  };
}

/**
 * "What could change the answer", worked from the figures on screen: the same jobs with half
 * the extra travel (or ₹50 a day, when the reader entered none).
 */
function commuteChange(near: number, far: number, extra: number, days: number, s: CommuteStrings) {
  const alt = extra > 0 ? Math.floor(extra / 2) : 50;
  const c = commute(near, far, alt, days);
  const template = c.left > 0 ? s.changeMore : c.left < 0 ? s.changeLess : s.changeSame;
  return fill(template, {
    alt: formatINR(alt),
    extra: formatINR(extra),
    travel: formatINR(c.travel),
    days: String(days),
    raise: formatINR(c.raise),
    amount: formatINR(Math.abs(c.left)),
  });
}

export interface WeekStrings {
  jobA: string;
  jobB: string;
  sumMore: string;
  sumSame: string;
  extra: string;
  change: string;
}

export function weekLines(v: Values, s: WeekStrings): Lines {
  const a = workWeek(v['pay-a']!, v['days-a']!);
  const b = workWeek(v['pay-b']!, v['days-b']!);
  // Compare what the reader sees: pay for a working day, to the rupee.
  const gap = Math.round(b.perDay) - Math.round(a.perDay);
  const [high, low] = gap > 0 ? [b, a] : [a, b];
  const [highName, lowName] = gap > 0 ? [s.jobB, s.jobA] : [s.jobA, s.jobB];

  // The job with more working days, when it also pays more each month.
  const [long, short] = b.daysPerWeek > a.daysPerWeek ? [b, a] : [a, b];
  const longName = long === b ? s.jobB : s.jobA;
  const extraDays = long.daysPerMonth - short.daysPerMonth;
  const extraPay = long.pay - short.pay;

  const row = (j: typeof a) => ({
    days: `${formatDays(j.daysPerWeek)} × 52 ÷ 12 = ${formatDays(j.daysPerMonth)}`,
    perDay: `${formatINR(j.pay)} ÷ ${formatDays(j.daysPerMonth)} = ${formatINR(j.perDay)}`,
  });
  return {
    'a-days': row(a).days,
    'a-perday': row(a).perDay,
    'b-days': row(b).days,
    'b-perday': row(b).perDay,
    verdict:
      gap === 0
        ? s.sumSame
        : fill(s.sumMore, { more: highName, less: lowName, amount: formatINR(Math.abs(gap)) }),
    extra:
      extraDays > 0 && extraPay > 0
        ? fill(s.extra, {
            more: longName,
            days: formatDays(extraDays),
            pay: formatINR(extraPay),
            each: formatINR(extraPay / extraDays),
          })
        : '',
    // The monthly pay at which the lower-paying day would match the other job's.
    change:
      gap === 0
        ? ''
        : fill(s.change, {
            job: lowName,
            other: highName,
            amount: formatINR((high.pay * low.daysPerWeek) / high.daysPerWeek),
          }),
  };
}
