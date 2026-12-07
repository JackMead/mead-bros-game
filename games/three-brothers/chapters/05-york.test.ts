import { describe, expect, it } from 'vitest';
import { analyse } from '../solver';
import { york } from './05-york';

// Deliberately prints no solutions: the output is safe for authors to read.
describe('york', () => {
  it('takes more than a stroll to finish', () => {
    expect(analyse(york).shortest).toBeGreaterThanOrEqual(45);
  }, 120_000);

  it('is marked in development until a brother has played it', () => {
    expect(york.inDevelopment).toBe(true);
  });
});
