import { describe, expect, it } from 'vitest';
import { act, check, newGame, parseLines, type Action, type State } from './engine';
import type { Chapter } from './types';
import { analyse } from './solver';

/** A tiny made-up chapter, so these tests don't spoil (or depend on) the real ones. */
const chapter: Chapter = {
  id: 'test',
  number: 99,
  title: 'Test',
  author: 'tests',
  era: 'now',
  place: 'here',
  brothers: ['rob', 'jack'],
  start: { scene: 'room', brother: 'rob', inventory: { rob: ['key'], jack: ['coin'] } },
  extras: { guard: { name: 'Guard', colour: '#fff' } },
  intro: [],
  items: {
    key: { name: 'Key', look: 'A key.' },
    coin: { name: 'Coin', look: { jack: 'My coin.', any: "Jack's coin." } },
  },
  scenes: {
    room: {
      name: 'Room',
      description: 'A room.',
      placeholder: { top: '#000', bottom: '#111' },
      stand: {},
      hotspots: [
        { id: 'door', name: 'Door', rect: { x: 0, y: 0, w: 10, h: 10 }, look: 'A door.' },
        { id: 'guard', name: 'Guard', rect: { x: 20, y: 0, w: 10, h: 10 }, look: 'A guard.', if: '!bribed' },
      ],
    },
  },
  rules: [
    { on: 'door', item: 'key', if: 'bribed', say: ['The door opens.'], do: ['set:open'] },
    { on: 'door', item: 'key', say: ['Guard: Oi.'] },
    { on: 'guard', item: 'coin', by: 'jack', say: ['Guard: Ta.'], do: ['take:coin', 'set:bribed'] },
    {
      on: 'guard',
      say: ['Guard: What?'],
      choices: [
        { label: 'Nothing.', say: ['Guard: Right.'] },
        { label: 'Got a coin?', if: 'has:coin', say: ['Guard: Lovely.'], do: ['take:coin', 'set:bribed'] },
      ],
    },
  ],
  puzzles: [],
  goal: 'open',
  ending: ['The end.'],
};

const play = (actions: Action[], state: State = newGame(chapter)) =>
  actions.reduce((s, a) => act(chapter, s, a).state, state);

describe('check', () => {
  const s = newGame(chapter);
  it('reads flags, negation and held items', () => {
    expect(check(undefined, s)).toBe(true);
    expect(check('has:key', s)).toBe(true);
    expect(check('has:coin', s)).toBe(false);
    expect(check('!bribed has:key', s)).toBe(true);
    expect(check('bribed', s)).toBe(false);
  });
});

describe('act', () => {
  it('uses the first matching rule, honouring conditions', () => {
    const r = act(chapter, newGame(chapter), { type: 'item', item: 'key', target: 'door' });
    expect(r.lines).toEqual([{ speaker: 'guard', text: 'Oi.' }]);
    expect(r.state.flags).not.toContain('open');
  });

  it('adds the lines of later matching "also" rules after the first match', () => {
    const c = structuredClone(chapter);
    c.rules = [
      { on: 'rob', say: ['Jobs:'] },
      { on: 'rob', also: true, if: '!a', say: ['Job A.'] },
      { on: 'rob', also: true, if: '!b', say: ['Job B.'] },
      { on: 'rob', say: ['Never said.'] },
      ...c.rules,
    ];
    const s = newGame(c);
    expect(act(c, s, { type: 'use', target: 'rob' }).lines.map((l) => l.text)).toEqual(['Jobs:', 'Job A.', 'Job B.']);
    s.flags.push('a');
    expect(act(c, s, { type: 'use', target: 'rob' }).lines.map((l) => l.text)).toEqual(['Jobs:', 'Job B.']);
  });

  it('only lets the named brother use a "by" rule', () => {
    const asJack = play([{ type: 'switch', brother: 'jack' }]);
    expect(act(chapter, asJack, { type: 'item', item: 'coin', target: 'guard' }).state.flags).toContain('bribed');
  });

  it('hands items between brothers by default', () => {
    const s = play([{ type: 'item', item: 'key', target: 'jack' }]);
    expect(s.inventory.rob).toEqual([]);
    expect(s.inventory.jack).toContain('key');
  });

  it('offers only the choices whose conditions hold', () => {
    const asRob = act(chapter, newGame(chapter), { type: 'use', target: 'guard' });
    expect(asRob.choices).toEqual(['Nothing.']);
    const asJack = act(chapter, play([{ type: 'switch', brother: 'jack' }]), { type: 'use', target: 'guard' });
    expect(asJack.choices).toEqual(['Nothing.', 'Got a coin?']);
    const picked = act(chapter, asJack.state, { type: 'choose', index: 1 });
    expect(picked.state.flags).toContain('bribed');
    expect(picked.state.choosing).toBeNull();
  });

  it('finishes the chapter when the goal holds, and adds the ending', () => {
    const s = play([
      { type: 'switch', brother: 'jack' },
      { type: 'item', item: 'coin', target: 'guard' },
      { type: 'switch', brother: 'rob' },
    ]);
    const r = act(chapter, s, { type: 'item', item: 'key', target: 'door' });
    expect(r.state.done).toBe(true);
    expect(r.lines.at(-1)?.text).toBe('The end.');
  });

  it('cycles through fallback lines when nothing happens', () => {
    const a = act(chapter, newGame(chapter), { type: 'use', target: 'door' });
    const b = act(chapter, a.state, { type: 'use', target: 'door' });
    expect(a.lines[0].text).not.toBe(b.lines[0].text);
  });

  it('never changes the state it was given', () => {
    const s = newGame(chapter);
    const before = JSON.stringify(s);
    act(chapter, s, { type: 'item', item: 'key', target: 'jack' });
    expect(JSON.stringify(s)).toBe(before);
  });

  it('describes things differently depending on who looks', () => {
    const asRob = act(chapter, play([{ type: 'item', item: 'key', target: 'jack' }]), { type: 'look', target: 'jack' });
    expect(asRob.lines[0].speaker).toBe('rob');
    const jack = play([{ type: 'switch', brother: 'jack' }]);
    expect(act(chapter, jack, { type: 'look', target: 'coin' }).lines[0].text).toBe('My coin.');
  });
});

describe('parseLines', () => {
  it('works out speakers', () => {
    expect(parseLines(chapter, ['Me: Hi', 'Guard: Oi', 'Jack: Yo', 'Note: not a speaker', 'Plain'], 'rob')).toEqual([
      { speaker: 'rob', text: 'Hi' },
      { speaker: 'guard', text: 'Oi' },
      { speaker: 'jack', text: 'Yo' },
      { speaker: null, text: 'Note: not a speaker' },
      { speaker: null, text: 'Plain' },
    ]);
  });
});

describe('talking to brothers', () => {
  it('gets an in-character answer from the other brother when no rule says otherwise', () => {
    const r = act(chapter, newGame(chapter), { type: 'use', target: 'jack' });
    expect(r.lines[0].speaker).toBe('jack');
    expect(r.state.active).toBe('rob');
  });
});

describe('nested conversations', () => {
  /** A guard with a conversation that goes two levels deep and loops back. */
  const talky: Chapter = {
    ...chapter,
    rules: [
      {
        on: 'guard',
        say: ['Guard: What?'],
        choices: [
          {
            label: 'About the weather...',
            say: ['Guard: Go on.'],
            choices: [
              { label: 'Nice, isn\'t it?', say: ['Guard: No.'], then: 'again' },
              { label: 'Never mind.', say: ['Guard: Right.'], then: 'back' },
              { label: 'Here, a coin.', if: 'has:coin', say: ['Guard: Ta.'], do: ['take:coin', 'set:bribed'] },
            ],
          },
          { label: 'Told a joke?', if: '!joked', say: ['Guard: Once.'], do: ['set:joked'], then: 'top' },
          { label: 'Bye.' },
        ],
      },
      { on: 'door', item: 'key', if: 'bribed', say: ['The door opens.'], do: ['set:open'] },
    ],
  };
  const asJack = act(talky, newGame(talky), { type: 'switch', brother: 'jack' }).state;
  const pick = (s: State, index: number) => act(talky, s, { type: 'choose', index });

  it('opens a deeper menu, repeats it, and goes back up', () => {
    const top = act(talky, asJack, { type: 'use', target: 'guard' });
    expect(top.choices).toEqual(['About the weather...', 'Told a joke?', 'Bye.']);
    const deeper = pick(top.state, 0);
    expect(deeper.choices).toEqual(["Nice, isn't it?", 'Never mind.', 'Here, a coin.']);
    const again = pick(deeper.state, 0);
    expect(again.lines.map((l) => l.text)).toEqual(["Nice, isn't it?", 'No.']);
    expect(again.choices).toEqual(deeper.choices);
    expect(pick(again.state, 1).choices).toEqual(top.choices);
  });

  it("returns to the first menu with 'top', dropping options whose conditions now fail", () => {
    const top = act(talky, asJack, { type: 'use', target: 'guard' });
    const joked = pick(top.state, 1);
    expect(joked.choices).toEqual(['About the weather...', 'Bye.']);
  });

  it('ends the conversation on a choice with no "then", or when walking off', () => {
    const top = act(talky, asJack, { type: 'use', target: 'guard' });
    const bye = pick(top.state, 2);
    expect(bye.state.choosing).toBeNull();
    expect(bye.choices).toEqual([]);
    const deeper = pick(top.state, 0).state;
    const walked = act(talky, deeper, { type: 'look', target: 'door' }).state;
    expect(walked.choosing).toBeNull();
    expect(walked.menu).toEqual([]);
  });

  it('lets the solver find an answer hidden two menus down', () => {
    const r = analyse(talky);
    expect(r.solvable).toBe(true);
    expect(r.solution.filter((a) => a.type === 'choose').length).toBe(2);
  });
});

