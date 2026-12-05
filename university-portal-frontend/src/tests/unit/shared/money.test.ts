import { describe, expect, it } from 'vitest';
import { parseMoney, toDecimalString } from '@/shared/domain/value-objects/money';

describe('parseMoney', () => {
  it('converts whole and fractional amounts to minor units without float error', () => {
    expect(parseMoney('1500')).toBe(150000);
    expect(parseMoney('1500.5')).toBe(150050);
    expect(parseMoney(' 0.07 ')).toBe(7);
    expect(parseMoney('19.99')).toBe(1999);
  });
  it('rejects negatives, junk, separators and more than two decimals', () => {
    for (const bad of ['', '-5', 'abc', '1,500', '1.234', '1.']) expect(parseMoney(bad)).toBeNull();
  });
  it('round-trips through toDecimalString', () => {
    expect(toDecimalString(150050)).toBe('1500.50');
    expect(toDecimalString(7)).toBe('0.07');
  });
});
