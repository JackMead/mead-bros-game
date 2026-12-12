import { describe, expect, it } from 'vitest';
import { act, newGame, type State } from './engine';
import { decodeSaves, encodeSaves } from './savelink';
import { analyse } from './solver';
import { run } from './text';
import type { Chapter } from './types';
import { createUi, layout, PAD_KEYS, startChapter, tap, type Store } from './ui';
import { validate } from './validate';

/** A tiny made-up chapter with a combination lock, so these tests spoil nothing. */
const chapter: Chapter = {
  id: 'pad-test',
  number: 98,
  title: 'Pad test',
  author: 'tests',
  era: 'now',
  place: 'here',
  brothers: ['rob'],
  start: { scene: 'room', brother: 'rob' },
  intro: [],
  items: {},
  scenes: {
    room: {
      name: 'Room',
      description: 'A room with a safe.',
      placeholder: { top: '#000', bottom: '#111' },
      stand: {},
      hotspots: [{ id: 'safe', name: 'Safe', rect: { x: 100, y: 100, w: 50, h: 50 }, look: 'A safe with two dials.' }],
    },
  },
  rules: [
    { on: 'safe', if: 'open', say: ['Already open.'] },
    {
      on: 'safe',
      say: ['Two dials.'],
      entry: { prompt: 'Set the dials', answer: [12, 7], max: 99, right: { say: ['Click.'], do: ['set:open'] }, wrong: ['{n} of 2 right.'] },
    },
  ],
  puzzles: [{ id: 'p1', label: 'Puzzle 1', solved: 'open' }],
  goal: 'open',
  ending: ['The end.'],
};

const opened = (): State => act(chapter, newGame(chapter), { type: 'use', target: 'safe' }).state;

describe('number pad', () => {
  it('opens after the rule and offers the right number of boxes', () => {
    const r = act(chapter, newGame(chapter), { type: 'use', target: 'safe' });
    expect(r.entry).toEqual({ prompt: 'Set the dials', boxes: 2, max: 99 });
  });

  it('says how many numbers are right, and changes nothing, when wrong', () => {
    const r = act(chapter, opened(), { type: 'enter', values: [12, 8] });
    expect(r.lines.map((l) => l.text)).toEqual(['1 of 2 right.']);
    expect(r.state.flags).not.toContain('open');
    expect(r.entry).toBeNull();
  });

  it('runs the right answer, which can finish the chapter', () => {
    const r = act(chapter, opened(), { type: 'enter', values: [12, 7] });
    expect(r.state.done).toBe(true);
    expect(r.lines.map((l) => l.text)).toEqual(['Click.', 'The end.']);
  });

  it('closes when the player does something else', () => {
    const r = act(chapter, opened(), { type: 'look', target: 'safe' });
    expect(r.entry).toBeNull();
    expect(act(chapter, r.state, { type: 'enter', values: [12, 7] }).state.flags).not.toContain('open');
  });

  it('is understood by the checks and the solver', () => {
    expect(validate(chapter)).toEqual([]);
    const a = analyse(chapter);
    expect(a.solvable).toBe(true);
    expect(a.deadEnds).toBe(0);
  });

  it('flags an answer that does not fit the boxes', () => {
    const bad: Chapter = { ...chapter, rules: [{ ...chapter.rules[1], entry: { ...chapter.rules[1].entry!, answer: [120] } }] };
    expect(validate(bad).join()).toContain('entry answer');
  });

  it('works from the text version', () => {
    let s = run(chapter, newGame(chapter), 'use safe');
    expect(s.output).toContain('answer');
    expect(run(chapter, newGame(chapter), 'answer 12 7').output).toBe('Nothing is asking for numbers.');
    s = run(chapter, s.state, 'answer 12 7');
    expect(s.state.done).toBe(true);
  });

  it('survives a save link', async () => {
    const saves = { 'pad-test': [{ type: 'use' as const, target: 'safe' }, { type: 'enter' as const, values: [12, 7] }] };
    expect(await decodeSaves(await encodeSaves(saves))).toEqual(saves);
  });

  it('can be typed on the touch screen', () => {
    const store: Store = { load: () => null, save: () => {}, clear: () => {} };
    const ui = createUi([chapter]);
    startChapter(ui, 0, store, true);
    const centre = (r: { x: number; y: number; w: number; h: number }) => [r.x + r.w / 2, r.y + r.h / 2] as const;
    tap(ui, ...centre({ x: 100, y: 100, w: 50, h: 50 }), store);
    while (ui.queue.length) tap(ui, 10, 10, store);
    expect(ui.entry?.values).toEqual(['', '']);
    const press = (label: string) => tap(ui, ...centre(layout.padKey(PAD_KEYS.indexOf(label))), store);
    press('1');
    press('2');
    press('7');
    expect(ui.entry?.values).toEqual(['12', '7']);
    press('Done');
    expect(ui.game?.done).toBe(true);
  });
});
