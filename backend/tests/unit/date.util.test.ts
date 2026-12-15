import { describe, expect, it } from 'vitest';
import { isValidDateOnly, isValidDateRange } from '../../src/utils/date.util';

describe('date validation', () => {
  it('accepts valid date-only values and rejects impossible calendar dates', () => {
    expect(isValidDateOnly('2028-02-29')).toBe(true);
    expect(isValidDateOnly('2027-02-29')).toBe(false);
    expect(isValidDateOnly('2027-2-03')).toBe(false);
  });

  it('requires checkout to be a valid date after check-in', () => {
    expect(isValidDateRange('2027-04-10', '2027-04-11')).toBe(true);
    expect(isValidDateRange('2027-04-10', '2027-04-10')).toBe(false);
    expect(isValidDateRange('2027-04-12', '2027-04-11')).toBe(false);
  });
});
