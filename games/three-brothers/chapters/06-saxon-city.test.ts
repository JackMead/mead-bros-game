import { describe, expect, it } from 'vitest';
import { analyse } from '../solver';
import { saxonCity } from './06-saxon-city';

// Deliberately prints no solutions: the output is safe for authors to read.
describe('saxon-city', () => {
  it('takes more than a stroll to finish', () => {
    expect(analyse(saxonCity).shortest).toBeGreaterThanOrEqual(45);
  }, 120_000);

  it('has not been playtested by a brother yet, so carries the in-development sticker', () => {
    expect(saxonCity.inDevelopment).toBe(true);
  });
});
