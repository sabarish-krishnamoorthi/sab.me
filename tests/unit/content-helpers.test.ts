import { describe, it, expect } from 'vitest';
import { yearsOfExperience, formatRange, formatYearMonth } from '../../src/lib/dates';

describe('yearsOfExperience', () => {
  it('counts whole years from June 2010', () => {
    expect(yearsOfExperience(new Date(Date.UTC(2026, 11, 6)))).toBe('16+');
    expect(yearsOfExperience(new Date(Date.UTC(2027, 5, 1)))).toBe('17+');
    expect(yearsOfExperience(new Date(Date.UTC(2027, 4, 31)))).toBe('16+');
  });
});

describe('date formatting', () => {
  it('formats year-month', () => {
    expect(formatYearMonth('2018-05')).toBe('May 2018');
  });
  it('formats ranges with Present for open roles', () => {
    expect(formatRange('2023-07', null)).toBe('Jul 2023 – Present');
    expect(formatRange('2015-07', '2017-04')).toBe('Jul 2015 – Apr 2017');
  });
});
