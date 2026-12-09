import { describe, expect, it } from 'vitest';
import { analyse } from '../solver';
import { hull } from './03-hull';

// Deliberately prints no solutions: the output is safe for authors to read.
describe('hull', () => {
  it('takes more than a stroll to finish', () => {
    expect(analyse(hull).shortest).toBeGreaterThanOrEqual(28);
  }, 60_000);

  it('has been playtested by a brother, so carries no in-development sticker', () => {
    expect(hull.inDevelopment).toBeFalsy();
  });
});
