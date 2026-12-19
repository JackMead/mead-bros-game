/**
 * Spoiler-free numbers from a human playtest's save link: per puzzle, the move that
 * solved it, how many moves it took, and how often the solving move was tried before
 * the game was ready for it. Prints labels and numbers only, never content.
 *
 *   npm run report -- "<save link or #save=... fragment>" [--chapter <id>]
 *
 * A finished chapter's save is still in the link "Continue on another device" makes.
 */
/// <reference types="node" />
import { chapters } from '../chapters';
import { decodeSaves } from '../savelink';
import { playReport } from '../report';

const args = process.argv.slice(2).filter((a: string) => a !== '--');
const link = args.find((a) => a.includes('#save='));
const i = args.indexOf('--chapter');
const only = i >= 0 ? args[i + 1] : null;

(async () => {
  const saves = link ? await decodeSaves(link.slice(link.indexOf('#save='))) : null;
  if (!saves) {
    console.log('Give a save link (the part from #save= is enough).');
    process.exit(1);
  }
  for (const [id, history] of Object.entries(saves)) {
    if (only && id !== only) continue;
    const chapter = chapters.find((c) => c.id === id);
    if (!chapter) continue;
    console.log(`${chapter.title}: ${history.length} moves`);
    for (const r of playReport(chapter, history)) {
      console.log(r.solvedAt === null ? `  ${r.label}: not solved` : `  ${r.label}: move ${r.solvedAt}, took ${r.moves}, solving move tried ${r.earlyTries}x before it worked`);
    }
  }
})();
