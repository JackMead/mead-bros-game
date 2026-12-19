import { act, newGame, type Action } from './engine';
import type { Chapter } from './types';

/**
 * A spoiler-free summary of a human playtest, from a save: for each puzzle, when it
 * was solved, how long it took, and how often the move that solved it had been tried
 * before, when the game wasn't ready for it. Lots of early tries means the game said
 * "no" where it meant "not yet"; a long gap means the need, or the way to it, was unclear.
 */
export interface PuzzleReport {
  label: string;
  /** Move number (1-based) that solved it, or null if unsolved. */
  solvedAt: number | null;
  /** Moves since the previous puzzle was solved (or the start). */
  moves: number | null;
  /** Times the exact solving move was made earlier, without solving it. */
  earlyTries: number;
}

const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function playReport(chapter: Chapter, history: Action[]): PuzzleReport[] {
  const solved = new Map<string, { at: number; action: Action }>();
  let state = newGame(chapter);
  history.forEach((a, i) => {
    const before = new Set(state.flags);
    state = act(chapter, state, a).state;
    for (const p of chapter.puzzles) {
      if (!before.has(p.solved) && state.flags.includes(p.solved) && !solved.has(p.id)) solved.set(p.id, { at: i + 1, action: a });
    }
  });
  const order = [...solved.values()].map((s) => s.at).sort((x, y) => x - y);
  return chapter.puzzles.map((p) => {
    const s = solved.get(p.id);
    if (!s) return { label: p.label, solvedAt: null, moves: null, earlyTries: 0 };
    const prev = order.filter((at) => at < s.at).pop() ?? 0;
    const earlyTries = history.slice(0, s.at - 1).filter((a) => same(a, s.action)).length;
    return { label: p.label, solvedAt: s.at, moves: s.at - prev, earlyTries };
  });
}
