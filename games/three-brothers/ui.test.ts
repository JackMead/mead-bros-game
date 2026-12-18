import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';
import {
  createUi,
  figureRect,
  hitTest,
  inventoryPage,
  layout,
  scrollTitle,
  shown,
  titleScrollMax,
  playCues,
  slotCount,
  startChapter,
  tap,
  update,
  type Store,
} from './ui';
import { parseLines } from './engine';

const memory = (): Store => {
  const saves = new Map<string, string>();
  return {
    load: (id) => (saves.has(id) ? JSON.parse(saves.get(id)!) : null),
    save: (id, h) => void saves.set(id, JSON.stringify(h)),
    clear: (id) => void saves.delete(id),
  };
};

describe('tapping in the scene', () => {
  it("passes through the brother you're playing, but not the others", () => {
    const ui = createUi(chapters);
    startChapter(ui, 0, memory());
    const game = ui.game!;
    const me = figureRect(ui.chapter!, game, game.active)!;
    const t = hitTest(ui, me.x + me.w / 2, me.y + me.h / 2);
    expect(t?.kind === 'brother' && t.id === game.active).toBe(false);
    const other = ui.chapter!.brothers.find((b) => b !== game.active)!;
    const r = figureRect(ui.chapter!, game, other)!;
    expect(hitTest(ui, r.x + r.w / 2, r.y + r.h / 2)).toMatchObject({ kind: 'brother', id: other });
  });
});

describe('cinematic cues', () => {
  it('play by themselves, hold up the next line, and leave spoken lines for a tap', () => {
    const ui = createUi(chapters);
    startChapter(ui, 0, memory());
    ui.queue = parseLines(ui.chapter!, ['[shake 1]', '[vortex 100 100]', 'Hello.'], 'rob');
    playCues(ui);
    expect(ui.cinema.effects.map((e) => e.name)).toEqual(['shake', 'vortex']);
    expect(ui.queue[0].cue).toBe('vortex 100 100');
    update(ui, 2);
    expect(ui.queue[0].text).toBe('Hello.');
  });
});

describe('the cut cue', () => {
  it('shows the scene the move went to from that line on', () => {
    const ui = createUi(chapters);
    startChapter(ui, 0, memory());
    const before = ui.game!;
    const other = Object.keys(ui.chapter!.scenes).find((id) => id !== before.scene)!;
    ui.view = before;
    ui.game = { ...before, scene: other };
    ui.queue = parseLines(ui.chapter!, ['Before.', '[cut]', 'After.'], 'rob');
    playCues(ui);
    expect(shown(ui).scene).toBe(before.scene);
    ui.queue.shift();
    playCues(ui);
    update(ui, 1);
    expect(ui.queue[0].text).toBe('After.');
    expect(shown(ui).scene).toBe(other);
  });
});

describe('inventory pages', () => {
  const items = (n: number) => Array.from({ length: n }, (_, i) => `thing${i}`);

  it('uses one page while everything fits, then gives up the last slot to turn the page', () => {
    expect(slotCount).toBeGreaterThanOrEqual(8);
    expect(inventoryPage(items(slotCount), 3)).toEqual({ items: items(slotCount), page: 0, pages: 1 });
    const per = slotCount - 1;
    const big = items(per * 2 + 1);
    expect(inventoryPage(big, 0).pages).toBe(3);
    expect(inventoryPage(big, 2).items).toEqual([`thing${per * 2}`]);
    expect(inventoryPage(big, 3).page).toBe(0);
  });

  it('turns the page on a tap, keeping an item picked up for use further along', () => {
    const ui = createUi(chapters);
    const store = memory();
    startChapter(ui, 0, store);
    ui.queue = [];
    const game = ui.game!;
    game.inventory[game.active] = items(slotCount + 2);
    const defs = Object.fromEntries(items(slotCount + 2).map((id) => [id, { name: id, look: id }]));
    ui.chapter = { ...ui.chapter!, items: { ...ui.chapter!.items, ...defs } };
    const centre = (i: number) => {
      const r = layout.slot(i);
      return [r.x + r.w / 2, r.y + r.h / 2] as const;
    };
    expect(hitTest(ui, ...centre(slotCount - 1))).toEqual({ kind: 'page' });
    tap(ui, ...centre(0), store);
    expect(ui.selected).toBe('thing0');
    tap(ui, ...centre(slotCount - 1), store);
    expect(ui.invPage).toBe(1);
    expect(ui.selected).toBe('thing0');
    expect(hitTest(ui, ...centre(0))).toEqual({ kind: 'item', id: `thing${slotCount - 1}` });
  });
});

describe('title screen', () => {
  it('scrolls the chapter list so the last chapter can be reached', () => {
    const ui = createUi(chapters);
    const last = chapters.length - 1;
    const card = (i: number) => layout.chapterCard(i, ui.titleScroll);
    const centre = (i: number) => [card(i).x + 20, card(i).y + card(i).h / 2] as const;
    if (titleScrollMax(ui) === 0) return; // everything fits: nothing to scroll
    expect(card(last).y + card(last).h).toBeGreaterThan(540);
    scrollTitle(ui, 10_000);
    expect(ui.titleScroll).toBe(titleScrollMax(ui));
    expect(card(last).y + card(last).h).toBeLessThanOrEqual(540);
    expect(hitTest(ui, ...centre(last))).toEqual({ kind: 'chapter', index: last });
    // Cards scrolled up under the heading can't be tapped through it.
    expect(hitTest(ui, 60, 150)).toBeNull();
    scrollTitle(ui, -10_000);
    expect(ui.titleScroll).toBe(0);
  });
});

