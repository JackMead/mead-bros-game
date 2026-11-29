/**
 * Tracks the keyboard, keyed by `KeyboardEvent.code` (e.g. "KeyW", "ArrowLeft").
 *
 * - `isDown` / `axis`: keys currently held, for movement.
 * - `pressed`: keys pressed since the last `endTick()`, for menus and "use" keys
 *   that should fire once per press. Call `endTick()` at the end of each
 *   simulation update. Presses are kept until then, so a press that lands
 *   between fixed-step updates is never lost.
 */
export class Input {
  private held = new Set<string>();
  private fresh = new Set<string>();

  constructor(target: EventTarget) {
    target.addEventListener('keydown', (e) => {
      const { code, repeat } = e as KeyboardEvent;
      if (!repeat && !this.held.has(code)) this.fresh.add(code);
      this.held.add(code);
    });
    target.addEventListener('keyup', (e) => this.held.delete((e as KeyboardEvent).code));
    target.addEventListener('blur', () => {
      this.held.clear();
      this.fresh.clear();
    });
  }

  isDown(...codes: string[]): boolean {
    return codes.some((c) => this.held.has(c));
  }

  /** True if any of `codes` was pressed since the last `endTick()`. */
  pressed(...codes: string[]): boolean {
    return codes.some((c) => this.fresh.has(c));
  }

  /** Forget this tick's presses. Call once at the end of each update. */
  endTick(): void {
    this.fresh.clear();
  }

  /** -1, 0 or 1 on each axis from WASD / arrow keys. */
  axis(): { x: number; y: number } {
    const x = Number(this.isDown('KeyD', 'ArrowRight')) - Number(this.isDown('KeyA', 'ArrowLeft'));
    const y = Number(this.isDown('KeyS', 'ArrowDown')) - Number(this.isDown('KeyW', 'ArrowUp'));
    return { x, y };
  }
}
