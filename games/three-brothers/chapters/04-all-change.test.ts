import { describe, expect, it } from 'vitest';
import { analyse } from '../solver';
import { allChange } from './04-all-change';

// Deliberately prints no solutions: the output is safe for authors to read.
describe('all-change', () => {
  it('takes more than a stroll to finish', () => {
    expect(analyse(allChange).shortest).toBeGreaterThanOrEqual(34);
  }, 120_000);

  it('has been playtested by a brother, so carries no in-development sticker', () => {
    expect(allChange.inDevelopment).toBeFalsy();
  });
});
