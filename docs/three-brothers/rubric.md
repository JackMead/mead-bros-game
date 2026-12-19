# Puzzle rubric

How Claude designs puzzles for this game, and how we judge them. It improves after every chapter: see "What we've learned" at the bottom.

## 1. Fixed rules (every puzzle, every chapter)

No chapter's author can opt out of these.

1. **No accidental solves:** you can never fall into an answer. Every solution needs a specific, deliberate action by the player (use this on that, go there and do this). Talking to people and looking at things give clues, never solutions, and a conversation menu is never the whole puzzle.
1. **Fair:** the solution can be justified in one sentence using only things the player has seen or been told in the game. If the justification needs "because adventure games", it fails.
2. **Clued:** every solution is hinted at least once before it's needed, in a description, a line of dialogue or a character's refusal. A good "no" points somewhere: "This lid's rusted on, I can't shift it" says *something to lever it, or someone stronger*. (Examples in this rubric are invented; never quote a real chapter here.)
3. **No dead ends:** the player can never lose something they need, or lock themselves out. Checked automatically.
4. **Finishable:** checked automatically.
5. **No pixel hunts:** anything you need is a named thing you can tap. No hover-only information, since phones have no hover.
6. **Failure is funny:** a wrong try gets a line in character, not a blank "That doesn't work". Each brother's fallback lines carry his personality.
7. **Every answer has a reason in the world, then a joke.** Logic first: the joke rides on top, never replaces it.
8. **The brothers' traits matter.** At least one puzzle per chapter depends on a brother's strength or weakness (`story-bible.md`), so the characters aren't just skins.
9. **Spoiler-free outside the chapter file.** Claude never describes solutions in chat, commits or PRs.
10. **Need before solution.** The player meets an obstacle, or hears of a need, before the thing that solves it is on offer or worth taking. If the answer can be picked up first, the brother turns it down until he has a reason (and the refusal is a joke). Otherwise the order feels random and the eventual need feels obvious.
11. **The words match the picture, in every state.** Every person, thing and place a line mentions is visible where the line says it is, at the moment the line is shown. Checked by hand, scene by scene and state by state (`playtesting.md`, step 7).
12. **A goal from the first minute.** At every moment the player can say what the brother is trying to do and why, and tapping his portrait answers it. When several needs are open at once, the portrait lists all of them (`also` rules), not just the first. A refusal met before its need exists reads as "not yet", never as "no": a player who hears "no" crosses the idea off and doesn't come back.

## 2. Author's choices (set in each chapter's brief)

| Choice | Options | Default |
| --- | --- | --- |
| Number of puzzles | Any | 3 to 5 |
| Difficulty | Gentle / Medium / Hard | Medium |
| Puzzle types | Any mix of the types below | At least two different types |
| Length | Rough minutes to play | 15 to 30 |
| Brothers playable | Any of the three | Whoever the story puts there |

"Hard" means more steps, more red herrings and cleverer connections. It never means breaking the fixed rules.

## 3. Puzzle types

- **Inventory:** use or combine an item.
- **Character:** one brother's trait solves it (or blocks it).
- **Dialogue:** talk someone round; choices matter.
- **Logic:** a riddle, a code, a sum, a pattern.
- **Observation:** a detail in a description is the key.
- **Across time:** something done in one era, via the Petrifying Well, changes another. The signature puzzle of this game; aim for one per chapter once there's more than one era.

## 4. Shape of a chapter

- Open with something easy that teaches or reminds the controls.
- Let puzzles run side by side where you can, so a stuck player has something else to try.
- One "aha" puzzle, ideally near the end, where two things you've seen click together.
- End on a story beat that leaves a thread open for the next author.

## 5. Automatic checks (`npm test`)

Every chapter in `games/three-brothers/chapters/` must:

- reference only items, flags, scenes and speakers that exist;
- be finishable;
- have no dead ends (from every reachable state, the end is still reachable);
- reach every listed puzzle.

## 6. AI playtest scorecard

See [playtesting.md](playtesting.md). For each puzzle we record how many of the testers solved it, roughly how many tries it took, and whether they could explain *why* the answer made sense before trying it. Flag a puzzle when:

- **Unfair:** two or more testers solved it by trying everything, or couldn't explain the logic afterwards.
- **Too obvious:** every tester solved it first try *and* the brief asked for Medium or Hard.
- **Stuck:** a tester gave up, or went 25+ commands without progress.

Flagged puzzles get fixed (usually with a better clue) and retested before the chapter ships.

## 7. What we've learned

Add a dated line after each chapter's playtests: what worked, what didn't, what changes in the rules above.

- *2026-10-29, Prologue (AI round 1):*
  - **Escalating refusals work.** A chain of "no" lines where each one narrows down what's needed was the most praised clue in every report. Do this on purpose.
  - **Companions must talk back.** When a line asks who has something, players ask the other brothers. A stock grumble there feels like a dead end. New rule: talking to another brother gives a useful line whenever he's relevant to the current obstacle.
  - **Teach controls in the world, not just the intro.** Testers missed that you could switch brother until they typed "help". The first puzzle that needs another brother should say so in a line of dialogue.
  - **Fallback lines go stale.** A brother's generic line about his weakness reads wrong once a puzzle fixes it. Keep fallback lines about personality, not current state.
  - **Red herrings with good refusals are fine.** The Overthinker spent 8 commands on the statue and well and didn't mind, because each refusal was funny and the statue paid off in the story.
  - **Text testers can't see the screen.** A brother's figure once covered something that had to be tapped, which no text playtest could catch. Before shipping, Claude also plays the chapter through in a headless browser and checks every needed thing can be tapped (privately: those frames are spoilers). Taps now pass through the brother you're playing.
  - **Gentle hit the target** (1.5 to 2 out of 5). Later chapters asking for Medium need clues split across places, not sat in one description.
- *2026-10-30, Chapter 1 (AI rounds 1 to 4):*
  - **Never edit a chapter while testers are playing.** A mid-test fix broke the build and showed three testers the answers. The play tool now refuses to print source, but the rule stands.
  - **Medium needs more than one idea per step.** Single fetch chains (A unlocks B unlocks C) rated 1.5 however they were dressed up. What moved the needle: a clue that only clicks when you connect two scenes, and a brother's trait that creates the obstacle as well as solving it.
  - **Don't let the game take the step for the player.** If talking to someone again quietly does the clever bit, testers call it automatic. Let the player do the connecting.
  - **Menus can be brute-forced for free.** Three or four options with no cost to a wrong pick means a masher always gets through. Keep menus for jokes and character, and put the real thinking somewhere else, like which item, which place or which name.
  - **Menacing flavour invites a puzzle.** A sinister animal with a backstory made every tester expect to use it. Either give it a clear "not this" or pay it off in the story (here, the ending).
  - **Spell out unfamiliar facts once.** Old money (half a crown is two and six) needed saying in plain words somewhere for newcomers; otherwise the right answer felt lucky.
- *2026-10-30, Chapter 1 (first human playtest, Rob):* **5 minutes against a 20 to 30 minute target.** The AI testers' 2/5 was generous: a human who knows adventure games went straight through. Lessons:
  - **AI testers over-count time.** They spend most of their commands exploring. Judge length by the fewest moves and by humans, not by tester command counts.
  - **No accidental solves** (now fixed rule 1). Several answers were triggered just by talking to everyone.
  - **More inventory, more threads.** With one or two items in hand there's only ever one candidate. Medium needs several items in play, a couple of decoys, and two or three threads open at once.
- *2026-11, Chapter 1 (human playtests of the rework):* Jack finished blind inside 15 minutes and found it too easy; Mum got stuck but loved it. The format and the jokes work; **the difficulty needs to go up from Chapter 2 on.**
  - **Recalibrate:** what the AI testers rate 2/5 is easy for us. A brief asking for Medium should reach 3/5 with the AI testers, and Hard should reach 4/5. Don't ship below that.
  - **Every chapter needs at least:** one puzzle that combines two items, one answer that needs clues from two different scenes, and one item that looks useful but isn't.
  - **Fewer stated needs.** Characters said exactly what they wanted. Let the player work some of them out.
  - **Mixed audiences are fine.** A newcomer getting stuck while a regular flies through means the spread is wide, not that it's wrong. Phil's thought line (tap his portrait) is the safety net for anyone stuck.
- *2026-11-06, Chapter 2 (AI rounds 1 to 3):* aimed at Hard (4/5); landed at 2.5.
  - **More steps don't make it harder.** Going from 12 to 16 puzzles and 27 to 38 moves left the Veteran at 2 to 2.5. What it measures is whether you're ever unsure what to try.
  - **One candidate per step reads as easy**, however clever the link. Hard needs items with more than one plausible use, a couple of decoys that look right, and needs nobody says out loud.
  - **Characters keep stating the method.** Each round, a line that spelled out the answer was the main complaint. Split a method across two characters, or leave half of it for the player to infer.
  - **Character puzzles score best.** The puzzle built on Jack's character was named the best in the chapter in every round.
- *2026-11-09, Chapter 3 (Jack's playtest, then six AI rounds):* Jack finished the first version in about 10 minutes and found the jokes too blunt. Rewritten; the AI testers then went from 2.5 to 3 out of 5 on difficulty and from 7.5 to 8 out of 10 on humour.
  - **Poke fun at the brother through other people.** The jokes that landed every round were someone else deflating him: a reply, a refusal, a straight man. The ones that failed were the brother announcing his own trait. If a line says what he's like, cut it and give someone a reaction instead.
  - **Don't explain the joke, or the clue.** Leave a reference for the player to spot. The best moment in the chapter is a clue nobody spells out.
  - **A refusal names the symptom, not the cure.** "It skids off" works; "it needs to be flat" gives it away. When testers stalled, a refusal pointing at the right *place* fixed it better than one naming the answer.
  - **An item you have to fetch back hides itself.** Testers stalled when a needed item was sitting in the world after an earlier use. Make the item there react when the player tries the right thing near it.
  - **Vary repeat lines.** A joke that's perfect once is stale by the third visit. Give a second visit its own line, or drop the joke.
  - **Seasoning, not the main course.** A brother's interests work best one or two at a time, woven into the puzzles, not a checklist of all of them.
- *2026-12-05, direction from Rob for Chapter 4 on:* what made the classic point-and-clicks work, and we haven't done yet: **a full pocket** (lots of items, several useless but each with its own jokes), **items combined in the inventory**, and **people worth talking to** (conversation menus picked for the laughs). All three raise difficulty by making the player less sure what to try, which is what the AI testers measure.
- *2026-12-07, direction from Rob for Chapter 5 on:* **harder again, but without the randomness.** Difficulty has to come from thinking, not from not knowing what the game wants next. So: every need is clear (rule 10) and the hard part is *how* to meet it: answers that take a deduction across scenes, items with more than one plausible use where only one fits on reflection, and combinations whose logic you have to see. Not: hidden needs, answers collected by accident, or guessing the order.
- *2026-12-18, Chapter 6 (Rob's playtest):* finished; story and puzzles each good, but **they didn't fit together, so you couldn't work out what was going on or what was needed.** The same complaint as Chapter 4, after rule 10 and a need map, so the cause was elsewhere. `npm run report` on his save showed it:
  - **No goal until a third of the way through the puzzles.** Each early puzzle had a need, but the brother had no reason to want any of them. Once the goal arrived, eight puzzles took about 130 moves between them. New rule 12.
  - **Check the tap areas before blaming the clues.** Puzzle 2 took about 430 moves, mostly because the character holding the answer sat under a bigger tap area, so taps went to the thing behind him. The text version and AI testers can't see this; `validate` now flags it.
  - **One to-do at a time hides the rest.** With five needs open, the portrait only named the first, so it nagged about one job while the player solved four others.
  - **Seven AI rounds of cutting "method" lines also cut the motive and the need.** The testers still finished because they try everything. AI rounds may trim *how*; never *why* or *what*.
  - **Early tries that got a flat "no".** Two solving moves had been tried before their need, one about 400 moves earlier. Rule 12's "not yet".
  - **Hidden tap areas** (a small one inside a bigger one listed after it) and **a long scene that played over the old place**: both invisible to the text version. Now checked by `validate` and fixed with the `cut` cue.
- *2026-12-07, Chapter 4 (Rob's playtest):* finished; jokes great, puzzles good. But **the narrative didn't track what was needed**: answers could be collected long before their need appeared, so the order felt random and the late needs felt obvious. And **lines didn't match the pictures**: things mentioned weren't painted, or were somewhere else. New fixed rules 10 and 11, and a need map plus a line-by-line picture check before any AI round (`playtesting.md`). AI testers never caught either: they can't see the pictures and they don't mind collecting things early.
- *2026-12-06, Chapter 4 (AI rounds 1 to 4):* aimed at Hard (4/5); landed around 3 (3, 3, 3; 2.5 to 3, 3; 3.5, 3; 2.5). Humour 7 then 8 out of 10.
  - **A full pocket alone doesn't make it hard.** 29 items and 7 decoys, but testers rated each trade by how many people could plausibly want the item. One item, one taker, reads as 1/5 however many items are in the pocket.
  - **Make every listed puzzle compulsory.** A tester finished without solving the opener. The solver checks puzzles are reachable, not required; check by hand that the goal needs each one.
  - **The best-rated steps were combinations whose need was implied** (a refusal that says what's wrong with each half), and a clue whose two halves sit in different scenes.
  - **The red herring worked, the twist was still guessed.** Testers called the reveal earned but saw it coming; hints for a hidden villain should be fewer than feels necessary.
  - **The text version now describes each place on arrival.** Testers were spending a sixth of their commands typing "look".

- *2026-12-06, Chapter 5, By Way of York (six AI rounds, aiming for 3.5 to 4):* went from 2.5 to 3 to 4 out of 5 with the testers; humour 7 to 8 out of 10.
  - **Trimming clues wasn't enough to reach Hard.** What moved the rating was a new step that reused an item (needed twice, for different jobs) and a need revealed one stage at a time instead of listed up front.
  - **Blanket refusals near the last puzzle read as walls.** When every use of the key item gives the same line, players decide it's used up. At least one reaction near the obstacle should point at the mechanism, without naming it.
  - **Red herrings that don't change state are cheap.** People and scenery with good reactions add play without slowing the solver. Items that stay in the inventory multiply its work; let used items leave.
  - **A reaction belongs where its speaker is.** A line from someone in another carriage, triggered elsewhere, was the chapter's worst bug.
