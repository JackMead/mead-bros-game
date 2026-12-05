# Three Brothers backlog

Spoiler-free. Work waiting to be done, with plans. Nothing here is started until a brother says go.

## Done

- **For every chapter (after Rob's Chapter 2 playtest):** a Show button that lights up everything tappable; arrows at every way out, checked automatically; tap an item twice to look at it; the scene waits for dialogue so nobody vanishes mid-sentence; "Continue on another device" save links; new `fly` and `vanish` cues; items that can walk beside whoever carries them.
- **Chapter 2:** item icons, painted props and overlays, and about a dozen fixes from Rob's playtest. Details in `spoilers/02-goodmanham-ai-playtest.md`.

## Ideas for later

- **Shared cloud saves**, one slot per brother, so progress follows you automatically. Needs a hosted database and a PR discussion (new runtime dependency), plus a guard against loading a brother's further-on save by mistake.
- **Audit every chapter** for anything the player needs that isn't visible in the picture, and for painted things that change during play.
- **Engine, before Chapter 4 is built:** the inventory bar fits about 11 items on a 960-wide screen with no paging, so a full pocket needs a second page or a scroll. Conversation menus are one level deep; real back-and-forth needs choices that lead to further choices. Both are small engine changes, in their own PR.
