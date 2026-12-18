import { cast } from './cast';
import { config } from './config';
import { CUES, parseCue } from './cues';
import { act, check, newGame, parseLines, visibleHotspots, type Action, type Line, type State } from './engine';
import { BROTHERS, type BrotherId, type Chapter, type Rect, type Stand } from './types';

/**
 * Screen layout, hit testing and what taps do. No DOM or canvas here, so it's
 * testable; `main.ts` feeds in pointer events and `render.ts` draws the result.
 */

export type Screen = 'title' | 'play' | 'end';
export type Progress = 'new' | 'started' | 'done';

/** Where progress is kept between visits (localStorage in the browser). */
export interface Store {
  load(chapterId: string): Action[] | null;
  save(chapterId: string, history: Action[]): void;
  clear(chapterId: string): void;
  /** Send every chapter's progress to another device (a link; see savelink.ts). Browser only. */
  share?(): void;
}

export interface Ui {
  screen: Screen;
  chapters: Chapter[];
  /** How far each chapter has got, for the title screen. */
  progress: Progress[];
  chapter: Chapter | null;
  game: State | null;
  /**
   * What the screen shows while lines are still being read: the scene as it was before the
   * last action, so nobody vanishes mid-sentence. Null once the lines are done.
   */
  view: State | null;
  /** Seconds left of "Show": every tappable thing glints and shows its name. */
  reveal: number;
  /** A short message on the title screen (e.g. "Link copied"), and how long it stays. */
  notice: { text: string; t: number } | null;
  /** Every action so far this chapter. Saved, and replayed to resume. */
  history: Action[];
  /** Lines waiting to be read, one at a time. */
  queue: Line[];
  choices: string[];
  /** An open number pad: what each box holds so far, and which box is being typed in. */
  entry: { prompt: string; max: number; values: string[]; at: number } | null;
  /** Inventory item picked up, waiting for a target. */
  selected: string | null;
  /** Which page of the inventory bar is showing, when there are too many items for one. */
  invPage: number;
  /** How far the title screen's chapter list is scrolled, in game pixels. */
  titleScroll: number;
  lookMode: boolean;
  /** Name flashed up where you tapped. */
  label: { text: string; x: number; y: number; t: number } | null;
  /** Mouse-over text (desktop only, never the only way to learn something). */
  hover: string | null;
  /** Conversation option under the mouse (desktop only). */
  hoverChoice: number | null;
  /** Seconds since the game started, for animation. */
  time: number;
  /** 1 = black, fading to 0 when a chapter opens. */
  fade: number;
  /** What cinematic cues have set going (see cues.ts, drawn by cinema.ts). */
  cinema: Cinema;
}

export interface Effect {
  name: string;
  args: string[];
  /** `ui.time` when it started. */
  start: number;
}

export interface Cinema {
  effects: Effect[];
  /** Time at which animated scenery froze, or null. */
  frozenAt: number | null;
  /** While a cue is holding up the next line: when it lets go. */
  holdUntil: number | null;
}

const noCinema = (): Cinema => ({ effects: [], frozenAt: null, holdUntil: null });

export type Target =
  | { kind: 'hotspot'; id: string; name: string }
  /** A brother's portrait in the bar (play as him) or his figure in the scene (talk to him). */
  | { kind: 'brother'; id: BrotherId; where: 'portrait' | 'scene' }
  | { kind: 'item'; id: string }
  /** The last inventory slot, when it turns the page. */
  | { kind: 'page' }
  | { kind: 'look' }
  | { kind: 'show' }
  | { kind: 'share' }
  | { kind: 'menu' }
  | { kind: 'skip' }
  | { kind: 'chapter'; index: number }
  | { kind: 'restart'; index: number };

export function createUi(chapters: Chapter[]): Ui {
  return {
    screen: 'title',
    chapters,
    progress: chapters.map(() => 'new'),
    chapter: null,
    game: null,
    view: null,
    reveal: 0,
    notice: null,
    history: [],
    queue: [],
    choices: [],
    entry: null,
    selected: null,
    invPage: 0,
    titleScroll: 0,
    lookMode: false,
    label: null,
    hover: null,
    hoverChoice: null,
    time: 0,
    fade: 0,
    cinema: noCinema(),
  };
}

// ---- Layout ----

const { width, height, sceneHeight, bar } = config;
const barTop = sceneHeight + (height - sceneHeight - bar.portrait) / 2;

const slotsX0 = bar.gap + 4 * (bar.portrait + bar.gap) + 24;
/** How many inventory slots fit in the bar. */
export const slotCount = Math.floor((width - slotsX0) / (bar.slot + bar.gap));

/**
 * The items on the inventory page showing. With more items than slots, the last slot
 * turns the page instead of holding an item.
 */
export function inventoryPage(items: string[], page: number): { items: string[]; page: number; pages: number } {
  if (items.length <= slotCount) return { items, page: 0, pages: 1 };
  const per = slotCount - 1;
  const pages = Math.ceil(items.length / per);
  const p = ((page % pages) + pages) % pages;
  return { items: items.slice(p * per, (p + 1) * per), page: p, pages };
}

export const layout = {
  portrait: (i: number): Rect => ({ x: bar.gap + i * (bar.portrait + bar.gap), y: barTop, w: bar.portrait, h: bar.portrait }),
  lookButton: (): Rect => ({ x: bar.gap + 3 * (bar.portrait + bar.gap) + 6, y: barTop, w: bar.portrait, h: bar.portrait }),
  slot: (i: number): Rect => {
    const x0 = slotsX0;
    return { x: x0 + i * (bar.slot + bar.gap), y: barTop + (bar.portrait - bar.slot) / 2, w: bar.slot, h: bar.slot };
  },
  menuButton: (): Rect => ({ x: width - 52, y: 10, w: 42, h: 42 }),
  showButton: (): Rect => ({ x: width - 122, y: 10, w: 62, h: 42 }),
  shareButton: (): Rect => ({ x: 620, y: 172, w: 300, h: 56 }),
  skipButton: (): Rect => ({ x: width - 150, y: 10, w: 88, h: 42 }),
  // The chapter list scrolls when it's longer than the screen (see titleList).
  chapterCard: (i: number, scroll = 0): Rect => ({ x: 40, y: 172 + i * 84 - scroll, w: 540, h: 78 }),
  restartButton: (i: number, scroll = 0): Rect => ({ x: 456, y: 172 + i * 84 + 21 - scroll, w: 108, h: 36 }),
  /** The window the chapter list scrolls inside. */
  titleList: (): Rect => ({ x: 0, y: 166, w: 600, h: height - 166 }),
  dialogue: (): Rect => ({ x: 20, y: sceneHeight - 128, w: width - 40, h: 118 }),
  /** The number pad's panel, and its keys: 0 to 9, then delete, next box, done and cancel. */
  pad: (): Rect => ({ x: 250, y: 40, w: 460, h: 340 }),
  padBox: (i: number, count: number): Rect => {
    const w = 72;
    const gap = 14;
    const x0 = 480 - (count * w + (count - 1) * gap) / 2;
    return { x: x0 + i * (w + gap), y: 100, w, h: 52 };
  },
  padKey: (k: number): Rect => {
    // Row 1: 1-5, row 2: 6-9 and 0, row 3: delete, next, done, cancel.
    if (k < 10) {
      const col = k === 0 ? 4 : (k - 1) % 5;
      const row = k === 0 ? 1 : Math.floor((k - 1) / 5);
      return { x: 285 + col * 80, y: 175 + row * 60, w: 70, h: 50 };
    }
    return { x: 285 + (k - 10) * 100, y: 300, w: 90, h: 50 };
  },
  choice: (i: number, count: number): Rect => {
    const h = 36;
    return { x: 40, y: sceneHeight - 14 - (count - i) * (h + 4), w: width - 80, h };
  },
};

/** How far the chapter list can scroll: enough to show the last card and the note below it. */
export function titleScrollMax(ui: Ui): number {
  const last = layout.chapterCard(ui.chapters.length - 1);
  const bottom = last.y + last.h + (ui.chapters.some((c) => c.inDevelopment) ? 40 : 16);
  return Math.max(0, bottom - height);
}

/** Scroll the title screen's chapter list by dy game pixels (positive: further down). */
export function scrollTitle(ui: Ui, dy: number): void {
  ui.titleScroll = Math.min(titleScrollMax(ui), Math.max(0, ui.titleScroll + dy));
}

export function inside(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

/** Where a brother stands in the current scene (feet position), or null if he isn't in it. */
export function standFor(chapter: Chapter, state: State, b: BrotherId): Stand | null {
  const stands = chapter.scenes[state.scene].stand[b];
  if (!stands || !chapter.brothers.includes(b)) return null;
  return stands.find((st) => check(st.if, state)) ?? null;
}

/** The area a brother's figure covers, for tapping. */
export function figureRect(chapter: Chapter, state: State, b: BrotherId): Rect | null {
  const s = standFor(chapter, state, b);
  if (!s) return null;
  const h = config.figure.height * cast[b].height;
  return { x: s.x - config.figure.width / 2, y: s.y - h, w: config.figure.width, h };
}

export function hitTest(ui: Ui, x: number, y: number): Target | null {
  if (ui.screen === 'title') {
    if (inside(layout.shareButton(), x, y)) return { kind: 'share' };
    for (let i = 0; i < ui.chapters.length; i++) {
      if (!inside(layout.titleList(), x, y)) break;
      if (ui.progress[i] === 'started' && inside(layout.restartButton(i, ui.titleScroll), x, y)) return { kind: 'restart', index: i };
      if (inside(layout.chapterCard(i, ui.titleScroll), x, y)) return { kind: 'chapter', index: i };
    }
    return null;
  }
  const { chapter, game } = ui;
  if (!chapter || !game) return null;
  if (inside(layout.menuButton(), x, y)) return { kind: 'menu' };
  if (inCinematic(ui) && inside(layout.skipButton(), x, y)) return { kind: 'skip' };
  if (!inCinematic(ui) && inside(layout.showButton(), x, y)) return { kind: 'show' };
  if (inside(layout.lookButton(), x, y)) return { kind: 'look' };
  for (const [i, b] of BROTHERS.entries()) {
    if (chapter.brothers.includes(b) && inside(layout.portrait(i), x, y)) {
      return { kind: 'brother', id: b, where: 'portrait' };
    }
  }
  const inv = inventoryPage(game.inventory[game.active], ui.invPage);
  for (const [i, item] of inv.items.entries()) {
    if (inside(layout.slot(i), x, y)) return { kind: 'item', id: item };
  }
  if (inv.pages > 1 && inside(layout.slot(slotCount - 1), x, y)) return { kind: 'page' };
  if (y >= sceneHeight) return null;
  // Taps go through the brother you're playing (his portrait is for himself), so he
  // never hides something he's standing in front of.
  for (const b of BROTHERS) {
    if (b === game.active) continue;
    const r = figureRect(chapter, game, b);
    if (r && inside(r, x, y)) return { kind: 'brother', id: b, where: 'scene' };
  }
  const hotspots = visibleHotspots(chapter, game);
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (inside(h.rect, x, y)) return { kind: 'hotspot', id: h.id, name: h.name };
  }
  return null;
}

export function targetName(ui: Ui, t: Target): string {
  if (t.kind === 'hotspot') return t.name;
  if (t.kind === 'brother') return cast[t.id].name;
  if (t.kind === 'item') return ui.chapter?.items[t.id].name ?? t.id;
  return '';
}

// ---- What taps do ----

export function startChapter(ui: Ui, index: number, store: Store, fresh = false): void {
  const chapter = ui.chapters[index];
  if (fresh) store.clear(chapter.id);
  const saved = store.load(chapter.id);
  ui.chapter = chapter;
  ui.fade = 1;
  ui.cinema = noCinema();
  ui.view = null;
  ui.reveal = 0;
  ui.selected = null;
  ui.invPage = 0;
  ui.lookMode = false;
  ui.choices = [];
  ui.entry = null;
  ui.label = null;
  let game = newGame(chapter);
  const history: Action[] = [];
  if (saved?.length) {
    for (const a of saved) {
      game = act(chapter, game, a).state;
      history.push(a);
    }
  }
  // A pad left open when the game was saved starts closed: tap the thing again to reopen it.
  ui.game = { ...game, entering: null };
  ui.history = history;
  if (game.done) {
    ui.queue = [];
    ui.screen = 'end';
    return;
  }
  ui.screen = 'play';
  ui.queue = history.length ? [] : parseLines(chapter, chapter.intro, chapter.start.brother);
}

/** A short tap (or click) at game coordinates. */
export function tap(ui: Ui, x: number, y: number, store: Store): void {
  if (ui.screen === 'end') return showTitle(ui, store);
  const t = hitTest(ui, x, y);
  if (ui.screen === 'title') {
    if (t?.kind === 'share') store.share?.();
    if (t?.kind === 'chapter') startChapter(ui, t.index, store, ui.progress[t.index] === 'done');
    if (t?.kind === 'restart') startChapter(ui, t.index, store, true);
    return;
  }
  if (t?.kind === 'menu') return showTitle(ui, store);
  if (t?.kind === 'skip') {
    skipCinematic(ui);
    return;
  }

  // Reading dialogue: any tap moves on. Cues play by themselves.
  if (ui.queue[0]?.cue) return;
  if (ui.queue.length) {
    ui.queue.shift();
    if (!ui.queue.length && ui.game?.done) ui.screen = 'end';
    return;
  }
  if (ui.entry) return tapPad(ui, x, y, store);
  if (ui.choices.length) {
    const i = ui.choices.findIndex((_, i) => inside(layout.choice(i, ui.choices.length), x, y));
    if (i >= 0) perform(ui, { type: 'choose', index: i }, store);
    return;
  }
  if (!t) {
    ui.selected = null;
    ui.lookMode = false;
    return;
  }
  if (t.kind === 'look') {
    ui.lookMode = !ui.lookMode;
    ui.selected = null;
    return;
  }
  if (t.kind === 'show') {
    ui.reveal = config.revealSeconds;
    return;
  }
  // Turning the page keeps any item you'd picked up, so it can be used on one further along.
  if (t.kind === 'page') {
    ui.invPage = inventoryPage(ui.game!.inventory[ui.game!.active], ui.invPage).page + 1;
    return;
  }

  const game = ui.game!;
  flash(ui, t, x, y);
  if (ui.lookMode) {
    ui.lookMode = false;
    if (t.kind === 'hotspot' || t.kind === 'brother' || t.kind === 'item') perform(ui, { type: 'look', target: t.id }, store);
    return;
  }
  if (ui.selected) {
    const item = ui.selected;
    ui.selected = null;
    // Tapped it again: look at it (phones can't hover or right-click easily).
    if (t.kind === 'item' && t.id === item) return perform(ui, { type: 'look', target: item }, store);
    if (t.kind === 'hotspot' || t.kind === 'brother' || t.kind === 'item') {
      perform(ui, { type: 'item', item, target: t.id }, store);
    }
    return;
  }
  if (t.kind === 'item') {
    ui.selected = t.id;
  } else if (t.kind === 'brother') {
    if (t.id === game.active) perform(ui, { type: 'look', target: t.id }, store);
    else if (t.where === 'scene') perform(ui, { type: 'use', target: t.id }, store);
    else perform(ui, { type: 'switch', brother: t.id }, store);
  } else if (t.kind === 'hotspot') {
    perform(ui, { type: 'use', target: t.id }, store);
  }
}

/** A long press (touch) or right-click: look at whatever is there. */
/** Keys on the number pad: digits fill the current box, then delete, next box, done, cancel. */
export const PAD_KEYS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Delete', 'Next', 'Done', 'Cancel'];

function tapPad(ui: Ui, x: number, y: number, store: Store): void {
  const e = ui.entry!;
  const box = e.values.findIndex((_, i) => inside(layout.padBox(i, e.values.length), x, y));
  if (box >= 0) {
    e.at = box;
    return;
  }
  const k = PAD_KEYS.findIndex((_, i) => inside(layout.padKey(i), x, y));
  if (k < 0) return;
  if (k < 10) {
    const next = e.values[e.at] + String(k);
    if (Number(next) <= e.max) e.values[e.at] = next.replace(/^0+(?=\d)/, '');
    if (e.values[e.at].length >= String(e.max).length && e.at < e.values.length - 1) e.at++;
  } else if (PAD_KEYS[k] === 'Delete') {
    if (!e.values[e.at] && e.at > 0) e.at--;
    e.values[e.at] = e.values[e.at].slice(0, -1);
  } else if (PAD_KEYS[k] === 'Next') {
    e.at = (e.at + 1) % e.values.length;
  } else if (PAD_KEYS[k] === 'Done') {
    if (e.values.some((v) => v === '')) return;
    perform(ui, { type: 'enter', values: e.values.map(Number) }, store);
  } else {
    // Cancel: close the pad. The engine forgets it at the next action anyway.
    ui.entry = null;
    if (ui.game) ui.game = { ...ui.game, entering: null };
  }
}

export function hold(ui: Ui, x: number, y: number, store: Store): void {
  if (ui.screen !== 'play' || ui.queue.length || ui.choices.length || ui.entry) return tap(ui, x, y, store);
  const t = hitTest(ui, x, y);
  if (t?.kind === 'page') return tap(ui, x, y, store);
  ui.selected = null;
  ui.lookMode = false;
  if (t && (t.kind === 'hotspot' || t.kind === 'brother' || t.kind === 'item')) {
    flash(ui, t, x, y);
    perform(ui, { type: 'look', target: t.id }, store);
  }
}

export function hoverAt(ui: Ui, x: number, y: number): void {
  ui.hoverChoice = null;
  if (ui.screen === 'play' && !ui.queue.length && ui.choices.length) {
    const i = ui.choices.findIndex((_, i) => inside(layout.choice(i, ui.choices.length), x, y));
    ui.hoverChoice = i >= 0 ? i : null;
  }
  if (ui.screen !== 'play' || ui.queue.length || ui.choices.length) {
    ui.hover = null;
    return;
  }
  const t = hitTest(ui, x, y);
  const name = t ? targetName(ui, t) : '';
  ui.hover = name || null;
}

/** Text for the status line at the top, e.g. "Use Cup of tea on Labrador". */
export function status(ui: Ui): string {
  if (ui.lookMode) return `Look at ${ui.hover ?? '...'}`;
  if (ui.selected && ui.chapter) return `Use ${ui.chapter.items[ui.selected].name} on ${ui.hover ?? '...'}`;
  return ui.hover ?? '';
}

export function update(ui: Ui, dt: number): void {
  ui.time += dt;
  ui.reveal = Math.max(0, ui.reveal - dt);
  if (ui.notice) {
    ui.notice.t -= dt;
    if (ui.notice.t <= 0) ui.notice = null;
  }
  if (!ui.queue.length) ui.view = null;
  ui.fade = Math.max(0, ui.fade - dt / config.fadeSeconds);
  playCues(ui);
  if (ui.label) {
    ui.label.t -= dt;
    if (ui.label.t <= 0) ui.label = null;
  }
}

/** The state the scene is drawn from: as it was until the current lines have been read. */
export function shown(ui: Ui): State {
  return ui.queue.length && ui.view ? ui.view : ui.game!;
}

function perform(ui: Ui, action: Action, store: Store): void {
  if (!ui.queue.length) ui.view = ui.game;
  const before = ui.game!;
  const result = act(ui.chapter!, before, action);
  ui.game = result.state;
  // Show the page a new item lands on; a different brother's pockets start at the first page.
  const now = result.state.inventory[result.state.active];
  if (result.state.active !== before.active) ui.invPage = 0;
  else if (now.length > before.inventory[before.active].length) ui.invPage = inventoryPage(now, 0).pages - 1;
  ui.history.push(action);
  ui.queue.push(...result.lines);
  if (!ui.queue.length) ui.view = null;
  ui.choices = result.choices;
  ui.entry = result.entry ? { prompt: result.entry.prompt, max: result.entry.max, values: Array(result.entry.boxes).fill(''), at: 0 } : null;
  store.save(ui.chapter!.id, ui.history);
  if (result.state.done && !ui.queue.length) ui.screen = 'end';
}

function flash(ui: Ui, t: Target, x: number, y: number): void {
  const text = targetName(ui, t);
  if (text) ui.label = { text, x, y, t: config.labelSeconds };
}

export function showTitle(ui: Ui, store: Store): void {
  ui.screen = 'title';
  ui.progress = ui.chapters.map((chapter) => {
    const saved = store.load(chapter.id);
    if (!saved?.length) return 'new';
    return saved.reduce((s, a) => act(chapter, s, a).state, newGame(chapter)).done ? 'done' : 'started';
  });
}

/** Run cues at the front of the queue until one holds things up or a spoken line is next. */
export function playCues(ui: Ui): void {
  const c = ui.cinema;
  if (c.holdUntil !== null) {
    if (ui.time < c.holdUntil) return;
    c.holdUntil = null;
    ui.queue.shift();
  }
  while (ui.queue[0]?.cue) {
    const cue = parseCue(`[${ui.queue[0].cue}]`);
    const def = cue && CUES[cue.name];
    if (cue && def) {
      if (cue.name === 'freeze') c.frozenAt = ui.time;
      else if (cue.name === 'cut') {
        // Lines after this show the scene as the move left it, not as it was.
        ui.view = ui.game;
        ui.fade = 1;
      }
      else if (cue.name === 'clear') {
        c.effects = c.effects.filter((e) => e.name === 'pull' || e.name === 'place');
        c.frozenAt = null;
      } else c.effects.push({ name: cue.name, args: cue.args, start: ui.time });
      const hold = def.seconds(cue.args);
      if (hold > 0) {
        c.holdUntil = ui.time + hold;
        return;
      }
    }
    ui.queue.shift();
  }
  if (!ui.queue.length && ui.game?.done && ui.screen === 'play') ui.screen = 'end';
}

/** True while a chapter's closing scene is playing (so it can be skipped). */
export function inCinematic(ui: Ui): boolean {
  return ui.screen === 'play' && !!ui.game?.done && ui.queue.length > 0;
}

export function skipCinematic(ui: Ui): void {
  ui.queue = [];
  ui.view = null;
  ui.cinema = noCinema();
  if (ui.game?.done) ui.screen = 'end';
}
