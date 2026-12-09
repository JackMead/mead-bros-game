import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';

const artDir = join(__dirname, 'art');

describe('art files', () => {
  // A chapter in development can name pictures that haven't been painted yet (the game draws
  // stand-ins until they arrive). Once it's playtested, everything it names must be there.
  for (const c of chapters.filter((ch) => !ch.inDevelopment)) {
    it(`${c.id}: every item picture and hotspot sprite named in the chapter exists`, () => {
      const missing: string[] = [];
      for (const [id, item] of Object.entries(c.items)) {
        if (item.picture && !existsSync(join(artDir, item.picture))) missing.push(`item ${id}: ${item.picture}`);
      }
      for (const [sid, scene] of Object.entries(c.scenes)) {
        for (const h of scene.hotspots) {
          if (h.sprite && !existsSync(join(artDir, h.sprite))) missing.push(`${sid}/${h.id}: ${h.sprite}`);
        }
      }
      expect(missing).toEqual([]);
    });
  }
});
