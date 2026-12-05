import { describe, expect, it } from 'vitest';
import { analyse } from '../solver';
import { allChange } from './04-all-change';

// Deliberately prints no solutions: the output is safe for authors to read.
describe('all-change', () => {
  it('takes more than a stroll to finish', () => {
    expect(analyse(allChange).shortest).toBeGreaterThanOrEqual(30);
  }, 120_000);

  it('is marked in development until a brother has played it', () => {
    expect(allChange.inDevelopment).toBe(true);
  });
});
