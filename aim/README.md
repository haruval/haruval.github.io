# haru's aim trainer

A browser aim trainer in the shape of KovaaK's: Voltaic S5.5 and Viscose S1/S2 benchmarks with their
real rank thresholds, Valorant sensitivity, FOV and crosshairs, and a very large, very dead wolf watching.

It is a static folder. There is no build step, no server and no external request at runtime. Every model is
built from code when the page loads.

## Put it on GitHub Pages

1. Copy this whole folder into the repository behind your site, for example as `aim/`.
2. Commit and push.
3. Open `https://YOUR-NAME.github.io/aim/`.

Every path is relative, so any subfolder name works. To try it locally, run `python3 -m http.server`
inside the folder and open http://localhost:8000. Opening `index.html` straight from disk will not
work, because browsers block ES modules on `file://`.

## Matching Valorant

| Setting | What it does here |
| --- | --- |
| Sensitivity | 0.07 degrees per mouse count, times your Valorant sens, on both axes |
| FOV | 103 degrees horizontal at 16:9 (70.53 vertical). "Exact" letterboxes the view to 16:9 |
| Raw input | Pointer Lock with `unadjustedMovement`, which skips OS pointer speed and acceleration |
| Crosshair | Options, Crosshair. Same options and limits as the in-game editor, and it reads and writes Valorant's profile codes |

**Use Chrome or Edge on Windows.** Browsers without raw pointer lock fall back to OS-adjusted
movement, and the game tells you when that happens (Options, Mouse). Use the same DPI as in Valorant.

The Kennel (in Options) is a free practice room with a post every 10 degrees. To check your sens, turn from one post
all the way around to the same post and compare how far your hand moved with the cm/360 in Options.

## Scores and ranks

* **Voltaic (`vt-energy`)**: every scenario gives energy, 100 per rank. A subcategory is worth its best
  scenario. Overall energy is the harmonic mean of all nine subcategories, so one unplayed subcategory
  means no rank.
* **Viscose (`basic`)**: your rank is your weakest subcategory, judged on the best scenario in each.
  "Complete" means every single scenario is at that rank.

The names, thresholds, rank colours and rank rules are the real ones. **The scenarios are recreations, and
they are not equally close to the real thing.** Roughly from best to worst:

* A few come straight from a published KovaaK's scenario file: sizes, speeds, counts, room and scoring.
* VT Popcorn was measured from footage. How far its targets drift was only measured on Novice.
* Many follow the file, published settings or description of a close relative. Where the exact target size was not
  known, it was picked so that a simulated player scores what the real top 100 score.
* For about a third, only the target count, scoring, kill time and size were matched to KovaaK's leaderboards and
  descriptions. How their targets move is still a guess.

All targets are round. Some of the real ones are upright cylinders (SmoothBot, Snake Track, the plazas and
most "Air" scenarios except Air Angelic): here they have the right width but not the height, so aiming up and
down is harder than it should be. Treat a rank here as an estimate of your KovaaK's rank. `scenario-
notes/progress.json` in the repository lists the source of every scenario and how far to trust it.

Some rows play by rules you may not expect, because the real ones do. Ground Plaza, Flicker Plaza, Air
CELESTIAL, Air Pure and Air Spectral count down from 1000 until the last target falls, and what is left is the
score. Reload scenarios have a magazine, shown next to the rank.

Everything is hipfire. ADS and sniper crosshairs can be edited and exported, but there is no scoped aim.

## Where things are saved

Best scores are kept in cookies limited to this page's path (400 days, renewed on every visit), with a
copy in localStorage. Settings, crosshairs and run history (the graphs) are in localStorage.
Browsers can clear both, so keep a save code now and then.

A save code is one line of text, made and read in Options, Save data. It holds best scores and, unless
you turn that off, run history. Importing one merges it in: the better score and the longer history win,
so it never lowers a record. It does not hold settings, and crosshairs have their own codes. The end of
the code is a checksum, so a cut-off paste is refused instead of half loaded. The JSON files older
versions exported can still be pasted in.

## Changing things

* `js/data.js`: every benchmark, rank, threshold and scenario. When a new season lands, change the
  numbers in `t`. Scores are stored by row position, so if you
  reorder or insert rows, give the tier a new `id` to start its scores fresh.
* `js/sim.js`: target movement and scoring. `js/ranks.js`: rank maths. `js/aim.js`: sens and FOV.
* `js/mascot.js`: the hellhound on the menu, and the pistol. `PAL` at the top holds her colours, which her hand in the first-person
  view (`js/viewmodel.js`) shares. `js/orb.js`: the targets. `js/arena.js`: the room.
* `js/mesh.js`: the low-poly toolkit and the PS1-style material behind all of them. `css/style.css`: menus.

## Credits

Benchmarks by [Voltaic](https://voltaic.gg/benchmarks/kovaaks_s5_5) and by Viscose with pinguefy.
Thresholds were read in December 2026. The rank page layout follows [evxl.app](https://evxl.app).
[three.js](https://threejs.org) is MIT licensed (`vendor/three.LICENSE.txt`). The fonts VT323 and Jersey 10 are
under the SIL Open Font License (`fonts/`).

A fan project. Not affiliated with Voltaic, Viscose, KovaaK's, Riot Games or New Blood.
