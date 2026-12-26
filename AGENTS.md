# Marble Skyway: notes for coding agents

A 3D rolling-ball game in the style of Going Balls, played mostly on an iPad 9 from a Home Screen icon.
GitHub Pages serves `index.html` from the root of `main` at https://sprugman.github.io/marble-skyway/, so **pushing to `main` puts it in front of players** within a minute or so.

## Making a change

1. `npm install` once. Outside Claude's cloud machines, also `npx playwright install chromium`.
2. Edit `src/`. Never edit `index.html` in the root: it is built from `src/`.
3. Raise `VERSION` in `src/version.js` if the game changed at all. The game and its Update button only change over for a higher number.
4. `npm run build`, then `npm test` (about half a minute). `npm run check` is the quick part and needs no browser.
5. Commit `src/` and the built `index.html` together.
6. After a push, check that the live page has arrived: fetch it with `?v=<anything new>` on the end and compare it with `index.html`.

There is no CI. Nothing builds or tests the game unless you do.

## Rules that are easy to break

- **Saves live only on the player's device.** Never rename the save key (`marble-skyway-1`) or change what its fields mean. `save.own` and progress codes store balls by their position in `SKINS`, so add new balls at the end and never reorder or remove any. Progress codes (`SKY1-...`) may be kept as backups, so old ones must keep working.
- **Copies already installed, and their Update button, look for the exact text `var VERSION=<number>` in the new page.** `build.js` puts it in a comment. Keep it there.
- **ES5 and WebGL 1 only**, apart from `import` and `export`: no `let`, arrow functions, template strings or newer built-ins without a fallback. In CSS avoid flex `gap`, `inset`, `clamp()` and `min()`. Tests and `build.js` may use modern JavaScript.
- No libraries, and one self-contained page. Files fetched separately can be cached at different versions.
- A file cannot assign to a variable it imports. Values written from several files live on `game`, `cam` and `ctl` in `src/state.js`.
- Code that runs while a file loads can only use files that do not import it back. Function calls made later are fine in either direction.

## Design decisions

- Controls are **flicks, not holding**. A resting finger does nothing.
- The ball can go either way. The view turns round, gently, after a full second of rolling back. Levels do not need to be designed for playing backwards; it is for missed coins and side quests.
- It should stay a challenge: the steering was tuned with the player, so do not make it much easier. No edge assists, and bends must not steer themselves: a ball that is only pushed forwards should drift wide, and leave the track on narrow switchbacks and corkscrews (`tests/bends.js`).
- New ideas arrive gradually: `INTRO` in `src/plan.js` gives each kind of track its first level. Side quests and portals start later on. There will be many more levels than the hand-planned ones.
- Vary the track: width, rails, surfaces, spirals, surprises.
- Each world lasts five levels (`STAY` in `themes.js`), with a different landmark or track colour each level. Backdrops are paler than the track so that the way ahead stays easy to see. In landscape, about 0.3 of a thing's distance is as far above the player as it can reach and still fit on screen.
- Pickles (grey tabby), Ruby (black cat) and Lego (tan and white dog) are modelled on real pets. Keep them looking like themselves, and cheerful: always smiling. Never commit photos.
- Pets are surprises. `guests` picks who comes and what they do afresh each time a level loads. Usually one at a time, and only in their own room and two other worlds in each round of all the worlds. Cats may hop onto the track in any world: most are only for show, but from level 10 some are solid, always with room to get past.
- Tapping the title five times opens a secret level jumper for playtesting. Keep it hidden, and out of saved progress.

## Finding your way around

| Files in `src/` | What they hold |
|---|---|
| `main`, `loop`, `flow`, `state` | Start-up, frame loop, what happens in a level, shared values |
| `physics`, `camera`, `input` | Ball movement and collisions, the view, touch, mouse and keys |
| `builder`, `pieces`, `plan` | Laying track, one function per kind of track, which level gets what |
| `level`, `bake`, `scenery`, `paths` | Putting a level together, turning it into meshes, trees and other fixed things, side quests and portals |
| `objects`, `props` | Moving obstacles, crates and bowling pins |
| `themes`, `scenes`, `landmarks`, `floaters`, `shapes`, `backdrop` | The worlds: colours and lists, what is far away in each, famous landmarks, small things beside the track, building helpers, drawing it all around the player |
| `magritte` | Nods to Magritte's paintings: the daydream world behind some portals, the man with the apple, and other bits. Our own simple shapes, never copies of the pictures |
| `owls` | Five kinds of owl, now and then, on flagpoles, hammer beams and the finish. Only for show. Also the leaf-owls in the daydream and the one over the city |
| `pets`, `guests`, `visits`, `hoppers` | The pets: what they look like, who turns up on a level, what giant ones get up to, cats on the track |
| `gl`, `mesh`, `matrix`, `render`, `models`, `skins`, `particles` | Drawing |
| `look` | Pausing to look around: two fingers, or the button on the pause screen. Scenery moves by `game.clock+game.extra`; anything the ball can hit goes by `game.clock` alone |
| `hud`, `ui`, `update`, `transfer`, `playtest`, `save`, `sound`, `version`, `util` | Everything around the game |

A level is a path of nodes one unit apart; segment `i` joins node `i` to `i+1`. A node's frame is x right, y up, z back towards the start.

- **New kind of track:** a function in `PIECE` (`pieces.js`), its first level in `INTRO`, and a name in `NAMES` (`playtest.js`).
- **New surface:** `FEEL` (`physics.js`), and its colours in `MIX` and `EDGE` (`bake.js`).
- **New scenery:** a function in `SCENERY` (`scenery.js`), asked for with `b.bake.push({i:node, k:'name'})`.
- **New world:** an entry in `WORLDS` (or `BONUS`, for where portals lead) in `themes.js`, and a function in `SCENES` (`scenes.js`). Adding one in the middle changes which world later levels are in.
- **New landmark:** its name in a world's `spots`, and what it is in `ART` or `EXTRA` (`scenes.js`).
- **New ball:** the end of `SKINS` (`skins.js`).

## Tests and tools

`npm test -- save update` runs only some. `tests/harness.js` opens the game up as `window.G` so a test can step it by hand.

- `node tests/levels.js 1 40`: a careful bot must finish each level. It finds broken levels, not hard ones.
- `node tests/pieces.js loop,helix`: single kinds of track.
- `node tests/sloppy.js 1,2,3,4 3`: a sloppy player's falls. It plays worse than a person, so only compare its numbers before and after a change.
- `node tests/scenes.js 1,6,b8`: pictures of the worlds behind levels 1 and 6, and of level 8's bonus world. `2:lego:ride` brings a pet along. With no numbers, all of them.
- In tests nobody turns up unless asked for with `G.pets(...)`, so that runs repeat.
- `node tests/shot.js loop`, or `node tests/shot.js 7`: pictures of a piece or a level in `tests/out/`. Look at them after any visual change.

The tests use desktop Chromium with software drawing. They cannot tell you how it feels or how fast it runs on a real iPad, so say so rather than claiming it.
