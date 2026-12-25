// Pure sums for the tools. No DOM, no network: the same code runs at build time (to render
// the worked example) and in the reader's browser (when they type their own figures).

/** ₹ with Indian digit grouping, one symbol, no decimals: 132000 -> "₹1,32,000". */
export function formatINR(value: number): string {
  const rounded = Math.round(value);
  const digits = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(
    Math.abs(rounded),
  );
  return `${rounded < 0 ? '−' : ''}₹${digits}`;
}

export interface FieldRule {
  min: number;
  max: number;
  /** Decimal places accepted. 0 means whole numbers only. */
  decimals: number;
}

export const RULES = {
  /** A monthly rent or salary, in whole rupees. */
  amount: { min: 1, max: 10_000_000, decimals: 0 },
  /** Extra travel cost per working day; zero is a real answer. */
  travel: { min: 0, max: 100_000, decimals: 0 },
  /** Deposit, as months of rent. Zero and half months happen. */
  months: { min: 0, max: 36, decimals: 2 },
  /** Working days in a month. */
  days: { min: 1, max: 31, decimals: 0 },
  /** Working days in a week. 5.5 is a real answer: alternate Saturdays. */
  weekdays: { min: 1, max: 7, decimals: 1 },
} as const satisfies Record<string, FieldRule>;

export type FieldKind = keyof typeof RULES;

/**
 * Reads what someone typed. Accepts "22000", "22,000", " ₹ 22 000 ". Rejects everything
 * else rather than guessing, so the result never rests on a misread figure.
 */
export function parseField(raw: string, kind: FieldKind): number | null {
  const rule: FieldRule = RULES[kind];
  const cleaned = raw.replace(/[₹,\s]/g, '');
  const pattern = rule.decimals > 0 ? new RegExp(`^\\d+(\\.\\d{1,${rule.decimals}})?$`) : /^\d+$/;
  if (!pattern.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < rule.min || value > rule.max) return null;
  return value;
}

export interface MoveIn {
  rent: number;
  months: number;
  /** Monthly rent × deposit months, to the nearest rupee. */
  deposit: number;
  /** Deposit plus the first month's rent, counted once. */
  cash: number;
}

export function moveIn(rent: number, months: number): MoveIn {
  const deposit = Math.round(rent * months);
  return { rent, months, deposit, cash: deposit + rent };
}

export interface MoveInComparison {
  a: MoveIn;
  b: MoveIn;
  /** Which flat needs more cash upfront, or 'same'. */
  more: 'a' | 'b' | 'same';
  /** How much more, always zero or positive. */
  difference: number;
}

export function compareMoveIn(a: MoveIn, b: MoveIn): MoveInComparison {
  const gap = b.cash - a.cash;
  return { a, b, more: gap > 0 ? 'b' : gap < 0 ? 'a' : 'same', difference: Math.abs(gap) };
}

export interface Commute {
  /** Farther take-home pay minus nearer take-home pay. */
  raise: number;
  /** Extra travel per working day × working days. */
  travel: number;
  /** What the farther job leaves compared with the nearer one. Negative means less. */
  left: number;
  /** Extra travel per working day at which the raise is exactly used up. */
  breakEvenPerDay: number;
}

export function commute(near: number, far: number, extraPerDay: number, days: number): Commute {
  const raise = far - near;
  const travel = extraPerDay * days;
  return { raise, travel, left: raise - travel, breakEvenPerDay: raise / days };
}

export const WEEKS_PER_MONTH = 52 / 12;

export interface WorkWeek {
  pay: number;
  daysPerWeek: number;
  /** Working days a week × 52 weeks ÷ 12 months. */
  daysPerMonth: number;
  /** Monthly take-home pay ÷ working days a month. */
  perDay: number;
}

export function workWeek(pay: number, daysPerWeek: number): WorkWeek {
  const daysPerMonth = daysPerWeek * WEEKS_PER_MONTH;
  return { pay, daysPerWeek, daysPerMonth, perDay: pay / daysPerMonth };
}

/** A count of days to one decimal place, without a trailing ".0": 21.666 -> "21.7", 26 -> "26". */
export function formatDays(value: number): string {
  return String(Number(value.toFixed(1)));
}

/** The examples the pages open with. Named so the tests and the copy cannot drift apart. */
export const EXAMPLE = {
  moveIn: { a: { rent: 22_000, months: 2 }, b: { rent: 22_000, months: 6 } },
  commute: { near: 18_000, far: 20_000, extraPerDay: 100, days: 26 },
  week: { a: { pay: 25_000, days: 5 }, b: { pay: 28_000, days: 6 } },
} as const;
