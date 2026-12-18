import { describe, expect, it } from 'vitest';
import { playReport } from './report';
import type { Chapter } from './types';

// A made-up chapter: a door that only opens once the guard has been asked.
const chapter: Chapter = {
  id: 'test', number: 99, title: 'Test', author: 'tests', era: 'now', place: 'here',
  brothers: ['rob'],
  start: { scene: 'room', brother: 'rob', inventory: { rob: ['key'] } },
  intro: [], ending: [], goal: 'open',
  items: { key: { name: 'Key', look: 'A key.' } },
  scenes: { room: { name: 'Room', description: 'A room.', placeholder: { top: '#000', bottom: '#111' }, stand: {}, hotspots: [
    { id: 'door', name: 'Door', rect: { x: 0, y: 0, w: 10, h: 10 }, look: 'A door.' },
    { id: 'guard', name: 'Guard', rect: { x: 20, y: 0, w: 10, h: 10 }, look: 'A guard.' },
  ] } },
  rules: [
    { on: 'guard', do: ['set:asked'] },
    { on: 'door', item: 'key', if: 'asked', do: ['set:open'] },
    { on: 'door', item: 'key', say: ['Not yet.'] },
  ],
  puzzles: [
    { id: 'p1', label: 'Puzzle 1', solved: 'asked' },
    { id: 'p2', label: 'Puzzle 2', solved: 'open' },
  ],
};

describe('playReport', () => {
  it('counts moves per puzzle and early tries of the solving move', () => {
    const key = { type: 'item' as const, item: 'key', target: 'door' };
    const report = playReport(chapter, [key, key, { type: 'look', target: 'door' }, { type: 'use', target: 'guard' }, key]);
    expect(report).toEqual([
      { label: 'Puzzle 1', solvedAt: 4, moves: 4, earlyTries: 0 },
      { label: 'Puzzle 2', solvedAt: 5, moves: 1, earlyTries: 2 },
    ]);
  });

  it('marks unsolved puzzles', () => {
    expect(playReport(chapter, [])[1]).toEqual({ label: 'Puzzle 2', solvedAt: null, moves: null, earlyTries: 0 });
  });
});
