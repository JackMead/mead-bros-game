import { describe, expect, it } from 'vitest';
import type { Chapter } from './types';
import { validate } from './validate';

// A tiny made-up chapter, so the checks can be tested without touching real ones.
const base: Chapter = {
  id: 'test',
  number: 99,
  title: 'Test',
  author: 'Test',
  era: 'Now',
  place: 'Here',
  brothers: ['phil'],
  start: { scene: 'room', brother: 'phil' },
  intro: [],
  items: {},
  scenes: {
    room: { name: 'Room', description: 'A room.', placeholder: { top: '#000', bottom: '#111' }, hotspots: [], stand: { phil: [{ x: 100, y: 400 }] } },
  },
  rules: [],
  puzzles: [],
  goal: '',
  ending: [],
};

describe('validate', () => {
  it('accepts an outfit the brother has', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.stand.phil = [{ x: 100, y: 400, outfit: '1890' }];
    expect(validate(chapter)).toEqual([]);
  });

  it('flags an outfit the brother does not have', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.stand.phil = [{ x: 100, y: 400, outfit: 'spacesuit' }];
    expect(validate(chapter).join()).toContain('unknown outfit "spacesuit"');
  });

  const spot = (id: string, x: number, y: number, w: number, h: number, cond?: string) => ({ id, name: id, look: 'x', rect: { x, y, w, h }, if: cond });

  it('flags a hotspot wholly covered by one listed after it', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.hotspots = [spot('small', 100, 100, 50, 50), spot('big', 50, 50, 300, 300)];
    expect(validate(chapter).join()).toContain('hotspot small: is hidden under "big"');
  });

  it('flags a hotspot covered all but a thin strip', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.hotspots = [spot('small', 100, 100, 50, 100), spot('big', 50, 50, 300, 140)];
    expect(validate(chapter).join()).toContain('hotspot small: is hidden under "big"');
  });

  it('allows a hotspot that only overlaps a little', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.hotspots = [spot('small', 100, 100, 50, 100), spot('big', 50, 50, 300, 80)];
    expect(validate(chapter)).toEqual([]);
  });

  it('allows a small hotspot listed after the big one around it', () => {
    const chapter = structuredClone(base);
    chapter.scenes.room.hotspots = [spot('big', 50, 50, 300, 300), spot('small', 100, 100, 50, 50)];
    expect(validate(chapter)).toEqual([]);
  });

  it('allows a covered hotspot when the cover is not always there with it', () => {
    const chapter = structuredClone(base);
    chapter.start.flags = ['open'];
    chapter.scenes.room.hotspots = [spot('small', 100, 100, 50, 50), spot('big', 50, 50, 300, 300, '!open')];
    expect(validate(chapter).filter((p) => p.includes('hidden under'))).toEqual([]);
  });
});
