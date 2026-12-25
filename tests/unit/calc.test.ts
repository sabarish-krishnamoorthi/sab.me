import { describe, expect, it } from 'vitest';
import { EXAMPLE, commute, compareMoveIn, formatINR, moveIn, parseField } from '../../src/lib/calc';
import { commuteLines, moveInLines } from '../../src/lib/views';
import { en } from '../../src/i18n/en';
import { ta } from '../../src/i18n/ta';

describe('formatINR', () => {
  it('uses Indian digit grouping and one rupee symbol', () => {
    expect(formatINR(132000)).toBe('₹1,32,000');
    expect(formatINR(154000)).toBe('₹1,54,000');
    expect(formatINR(10000000)).toBe('₹1,00,00,000');
    expect(formatINR(600)).toBe('₹600');
    expect(formatINR(0)).toBe('₹0');
  });
  it('puts the minus before the symbol and rounds to whole rupees', () => {
    expect(formatINR(-600)).toBe('−₹600');
    expect(formatINR(76.92)).toBe('₹77');
  });
});

describe('parseField', () => {
  it('reads plain digits, commas, spaces and a rupee sign', () => {
    expect(parseField('22000', 'amount')).toBe(22000);
    expect(parseField('22,000', 'amount')).toBe(22000);
    expect(parseField(' ₹ 1,32,000 ', 'amount')).toBe(132000);
  });
  it.each(['', '   ', 'abc', '-5', '22000.50', '1e5', '22k', '٢٢', '0', '10000001'])(
    'rejects %j as a rent',
    (raw) => expect(parseField(raw, 'amount')).toBeNull(),
  );
  it('accepts zero and half months of deposit, within 0 to 36', () => {
    expect(parseField('0', 'months')).toBe(0);
    expect(parseField('1.5', 'months')).toBe(1.5);
    expect(parseField('36', 'months')).toBe(36);
    expect(parseField('37', 'months')).toBeNull();
    expect(parseField('-1', 'months')).toBeNull();
    expect(parseField('1.555', 'months')).toBeNull();
  });
  it('accepts zero extra travel, and 1 to 31 whole working days', () => {
    expect(parseField('0', 'travel')).toBe(0);
    expect(parseField('26', 'days')).toBe(26);
    expect(parseField('0', 'days')).toBeNull();
    expect(parseField('32', 'days')).toBeNull();
    expect(parseField('2.5', 'days')).toBeNull();
  });
});

describe('move-in costs', () => {
  const { a, b } = EXAMPLE.moveIn;

  it('works the published example: ₹66,000 against ₹1,54,000, ₹88,000 apart', () => {
    const flatA = moveIn(a.rent, a.months);
    const flatB = moveIn(b.rent, b.months);
    expect(flatA).toMatchObject({ deposit: 44000, cash: 66000 });
    expect(flatB).toMatchObject({ deposit: 132000, cash: 154000 });
    expect(compareMoveIn(flatA, flatB)).toMatchObject({ more: 'b', difference: 88000 });
  });
  it('counts the first month once, so zero deposit needs exactly one month of rent', () => {
    expect(moveIn(22000, 0)).toMatchObject({ deposit: 0, cash: 22000 });
  });
  it('reports equal flats as the same', () => {
    expect(compareMoveIn(moveIn(22000, 2), moveIn(22000, 2))).toMatchObject({
      more: 'same',
      difference: 0,
    });
    // Different rent and deposit, same cash: 30,000 × 1 + 30,000 = 20,000 × 2 + 20,000.
    expect(compareMoveIn(moveIn(30000, 1), moveIn(20000, 2)).more).toBe('same');
  });
  it('names flat A when the inputs are reversed', () => {
    expect(compareMoveIn(moveIn(22000, 6), moveIn(22000, 2))).toMatchObject({
      more: 'a',
      difference: 88000,
    });
  });
  it('treats the flats independently', () => {
    expect(compareMoveIn(moveIn(15000, 10), moveIn(40000, 1))).toMatchObject({
      more: 'a',
      difference: 165000 - 80000,
    });
  });
  it('rounds a half-month deposit to the rupee', () => {
    expect(moveIn(22001, 1.5).deposit).toBe(33002);
  });

  const values = { 'rent-a': 22000, 'months-a': 2, 'rent-b': 22000, 'months-b': 6 };
  it('prints the arithmetic, labelled per flat, in English', () => {
    const lines = moveInLines(values, en.moveIn);
    expect(lines['a-deposit']).toBe('₹22,000 × 2 = ₹44,000');
    expect(lines['a-cash']).toBe('₹44,000 + ₹22,000 = ₹66,000');
    expect(lines['b-deposit']).toBe('₹22,000 × 6 = ₹1,32,000');
    expect(lines['b-cash']).toBe('₹1,32,000 + ₹22,000 = ₹1,54,000');
    expect(lines['verdict']).toBe('Flat B needs ₹88,000 more upfront than Flat A.');
  });
  it('prints the same figures in Tamil', () => {
    const lines = moveInLines(values, ta.moveIn);
    expect(lines['b-cash']).toBe('₹1,32,000 + ₹22,000 = ₹1,54,000');
    expect(lines['verdict']).toBe('வீடு A-ஐ விட வீடு B-க்கு ₹88,000 கூடுதலாகத் தேவை.');
  });
  it('says so when both flats need the same', () => {
    const same = moveInLines({ ...values, 'months-b': 2 }, en.moveIn);
    expect(same['verdict']).toBe('Both flats need the same amount upfront: ₹66,000.');
  });
});

describe('raise against commute', () => {
  const e = EXAMPLE.commute;

  it('works the published example: ₹2,600 of travel leaves ₹600 less', () => {
    expect(commute(e.near, e.far, e.extraPerDay, e.days)).toMatchObject({
      raise: 2000,
      travel: 2600,
      left: -600,
    });
  });
  it('at ₹50 a day the same raise leaves ₹700 more', () => {
    expect(commute(18000, 20000, 50, 26)).toMatchObject({ travel: 1300, left: 700 });
  });
  it('finds the break-even travel cost per working day', () => {
    expect(commute(18000, 20000, 100, 26).breakEvenPerDay).toBeCloseTo(76.92, 2);
    expect(commute(18000, 20600, 100, 26).left).toBe(0);
  });

  const values = { near: 18000, far: 20000, extra: 100, days: 26 };
  it('prints the arithmetic and the conclusion', () => {
    const lines = commuteLines(values, en.commute);
    expect(lines['raise']).toBe('₹20,000 − ₹18,000 = ₹2,000');
    expect(lines['travel']).toBe('₹100 × 26 = ₹2,600');
    expect(lines['left']).toBe('₹2,000 − ₹2,600 = −₹600');
    expect(lines['verdict']).toBe('The farther job leaves ₹600 less each month.');
    expect(lines['break-even']).toContain('₹77');
  });
  it('covers more, the same, and a farther job that pays less', () => {
    expect(commuteLines({ ...values, extra: 50 }, en.commute)['verdict']).toBe(
      'The farther job leaves ₹700 more each month.',
    );
    expect(commuteLines({ ...values, far: 20600 }, en.commute)['verdict']).toBe(
      'Both jobs leave the same amount each month.',
    );
    const lower = commuteLines({ ...values, far: 17000 }, en.commute);
    expect(lower['verdict']).toBe('The farther job leaves ₹3,600 less each month.');
    expect(lower['break-even']).toBe('');
  });
});
