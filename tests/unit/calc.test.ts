import { describe, expect, it } from 'vitest';
import {
  EXAMPLE,
  commute,
  compareMoveIn,
  formatDays,
  formatINR,
  moveIn,
  parseField,
  workWeek,
} from '../../src/lib/calc';
import { commuteLines, moveInLines, weekLines } from '../../src/lib/views';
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

describe('explanations follow the figures on screen', () => {
  it('commute: the published example still reads as the brief has it', () => {
    const lines = commuteLines({ near: 18000, far: 20000, extra: 100, days: 26 }, en.commute);
    expect(lines['change']).toBe(
      'If the extra travel is ₹50 a working day instead of ₹100, it comes to ₹1,300 over 26 days, and the ₹2,000 raise leaves ₹700 more each month.',
    );
    expect(lines['time']).toContain('about 39 hours a month over 26 days');
  });
  it('commute: a ₹1,500 raise with ₹50 travel is explained with its own numbers, never ₹700', () => {
    const values = { near: 18000, far: 19500, extra: 50, days: 26 };
    for (const strings of [en.commute, ta.commute]) {
      const lines = commuteLines(values, strings);
      expect(lines['verdict']).toContain('₹200');
      expect(lines['change']).toContain('₹25');
      expect(lines['change']).toContain('₹650');
      expect(lines['change']).toContain('₹1,500');
      expect(lines['change']).toContain('₹850');
      expect(Object.values(lines).join(' ')).not.toContain('₹700');
    }
  });
  it('commute: when halving travel is still not enough, it says less, not more', () => {
    const lines = commuteLines({ near: 18000, far: 18500, extra: 100, days: 26 }, en.commute);
    expect(lines['change']).toBe(
      'If the extra travel is ₹50 a working day instead of ₹100, it comes to ₹1,300 over 26 days, and the farther job still leaves ₹800 less each month.',
    );
  });
  it('commute: with no extra travel entered it tries ₹50, and the hours follow the days', () => {
    const lines = commuteLines({ near: 18000, far: 20000, extra: 0, days: 20 }, en.commute);
    expect(lines['change']).toContain('₹50 a working day instead of ₹0');
    expect(lines['change']).toContain('₹1,000 over 20 days');
    expect(lines['change']).toContain('leaves ₹1,000 more');
    expect(lines['time']).toContain('about 30 hours a month over 20 days');
  });
  it('commute: break-even case', () => {
    const lines = commuteLines({ near: 18000, far: 19300, extra: 100, days: 26 }, en.commute);
    expect(lines['change']).toContain('both jobs leave the same amount each month');
  });

  const flats = { 'rent-a': 22000, 'months-a': 2, 'rent-b': 22000, 'months-b': 6 };
  it('move-in: the published example', () => {
    expect(moveInLines(flats, en.moveIn)['change']).toBe(
      'If Flat B’s deposit months were 3 instead of 6, the gap would fall from ₹88,000 to ₹22,000.',
    );
    expect(moveInLines(flats, ta.moveIn)['change']).toContain('₹88,000-இலிருந்து ₹22,000');
  });
  it('move-in: names the flat that needs more, with its own figures', () => {
    const lines = moveInLines({ ...flats, 'rent-a': 30000, 'months-a': 10 }, en.moveIn);
    // A: 3,00,000 + 30,000 = 3,30,000. B: 1,54,000. At 5 months A needs 1,80,000.
    expect(lines['change']).toBe(
      'If Flat A’s deposit months were 5 instead of 10, the gap would fall from ₹1,76,000 to ₹26,000.',
    );
  });
  it('move-in: says so when the change would reverse or close the gap', () => {
    // A 22,000 × 3 + 22,000 = 88,000; B 22,000 × 4 + 22,000 = 1,10,000. B at 2 months = 66,000.
    expect(moveInLines({ ...flats, 'months-a': 3, 'months-b': 4 }, en.moveIn)['change']).toBe(
      'If Flat B’s deposit months were 2 instead of 4, Flat B would need ₹22,000 less upfront than Flat A.',
    );
    // A 66,000; B 22,000 × 4 + 22,000 = 1,10,000; B at 2 months = 66,000.
    expect(moveInLines({ ...flats, 'months-b': 4 }, en.moveIn)['change']).toBe(
      'If Flat B’s deposit months were 2 instead of 4, both flats would need the same amount upfront.',
    );
  });
  it('move-in: falls back to the general rule when there is no deposit to cut or no gap', () => {
    expect(moveInLines({ ...flats, 'months-b': 2 }, en.moveIn)['change']).toBe(
      en.moveIn.changeGeneral,
    );
    expect(
      moveInLines({ 'rent-a': 50000, 'months-a': 0, 'rent-b': 20000, 'months-b': 1 }, en.moveIn)[
        'change'
      ],
    ).toBe(en.moveIn.changeGeneral);
  });
});

describe('five-day against six-day week', () => {
  const { a, b } = EXAMPLE.week;
  const values = { 'pay-a': a.pay, 'days-a': a.days, 'pay-b': b.pay, 'days-b': b.days };

  it('counts working days a month as days a week × 52 ÷ 12', () => {
    expect(workWeek(25000, 5).daysPerMonth).toBeCloseTo(21.667, 3);
    expect(workWeek(28000, 6).daysPerMonth).toBe(26);
    expect(formatDays(21.6667)).toBe('21.7');
    expect(formatDays(26)).toBe('26');
    expect(parseField('5.5', 'weekdays')).toBe(5.5);
    expect(parseField('0', 'weekdays')).toBeNull();
    expect(parseField('8', 'weekdays')).toBeNull();
  });
  it('works the published example: ₹1,154 a day against ₹1,077', () => {
    const lines = weekLines(values, en.week);
    expect(lines['a-days']).toBe('5 × 52 ÷ 12 = 21.7');
    expect(lines['a-perday']).toBe('₹25,000 ÷ 21.7 = ₹1,154');
    expect(lines['b-days']).toBe('6 × 52 ÷ 12 = 26');
    expect(lines['b-perday']).toBe('₹28,000 ÷ 26 = ₹1,077');
    expect(lines['verdict']).toBe('For each working day, Job A pays ₹77 more than Job B.');
    expect(lines['extra']).toBe(
      'Job B’s extra 4.3 days a month bring in ₹3,000 more: ₹692 for each extra day.',
    );
    expect(lines['change']).toBe(
      'At ₹30,000 a month, Job B would pay the same for each working day as Job A.',
    );
  });
  it('the story on the page quotes the same figures the sums give', () => {
    const story = en.week.story.join(' ');
    for (const figure of [
      '₹25,000',
      '₹28,000',
      '₹3,000',
      '21.7',
      '₹1,154',
      '₹1,077',
      '4.3',
      '₹692',
    ])
      expect(story, figure).toContain(figure);
  });
  it('at the break-even pay both jobs pay the same for a day', () => {
    const lines = weekLines({ ...values, 'pay-b': 30000 }, en.week);
    expect(lines['verdict']).toBe('Both jobs pay the same for each working day.');
    expect(lines['change']).toBe('');
  });
  it('names job B when it pays more for a day, and drops the extra-days line when it does not apply', () => {
    const lines = weekLines({ ...values, 'pay-b': 36000 }, en.week);
    expect(lines['verdict']).toBe('For each working day, Job B pays ₹231 more than Job A.');
    expect(lines['change']).toBe(
      'At ₹30,000 a month, Job A would pay the same for each working day as Job B.',
    );
    const fewerDaysMorePay = weekLines({ ...values, 'days-b': 4 }, en.week);
    expect(fewerDaysMorePay['extra']).toBe('');
  });
  it('Tamil gives the same figures', () => {
    const lines = weekLines(values, ta.week);
    expect(lines['b-perday']).toBe('₹28,000 ÷ 26 = ₹1,077');
    expect(lines['verdict']).toContain('₹77');
    expect(lines['change']).toContain('₹30,000');
  });
});
