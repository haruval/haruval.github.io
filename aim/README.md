# ULTRAFANG

A browser aim trainer in the shape of KovaaK's: Voltaic S5.5 and Viscose S1/S2 benchmarks with their
real rank thresholds, Valorant sensitivity, FOV and crosshairs, and a kennel full of low-poly animals.

It is a static folder. There is no build step, no server and no external request at runtime.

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
| Crosshair | Same options and limits as the in-game editor. Import and export use Valorant's profile codes |

**Use Chrome or Edge on Windows.** Browsers without raw pointer lock fall back to OS-adjusted
movement, and the game tells you when that happens (Options, Mouse). Use the same DPI as in Valorant.

The Kennel is a free practice room with a post every 10 degrees. To check your sens, turn from one post
all the way around to the same post and compare how far your hand moved with the cm/360 in Options.

## Scores and ranks

* **Voltaic (`vt-energy`)**: every scenario gives energy, 100 per rank. A subcategory is worth its best
  scenario. Overall energy is the harmonic mean of all nine subcategories, so one unplayed subcategory
  means no rank.
* **Viscose (`basic`)**: your rank is your weakest subcategory, judged on the best scenario in each.
  "Complete" means every single scenario is at that rank.

The names, thresholds, rank colours and rank rules are the real ones. **The scenarios are recreations.**
KovaaK's scenario files are not public in a form a web page can run, so targets, speeds and sizes were
rebuilt from what is known and then tuned with a simulated player until its scores lined up with the
thresholds. Treat a rank here as an estimate of your KovaaK's rank.

Everything is hipfire. ADS and sniper crosshairs can be edited and exported, but there is no scoped aim.

## Where things are saved

Best scores are kept in cookies limited to this page's path (400 days, renewed on every visit), with a
copy in localStorage. Settings, crosshairs and run history (the graphs) are in localStorage.
Options has export, import and wipe. Browsers can clear both, so export now and then.

## Changing things

* `js/data.js`: every benchmark, rank, threshold and scenario. When a new season lands, change the
  numbers in `t`. Scores are stored by row position, so if you
  reorder or insert rows, give the tier a new `id` to start its scores fresh.
* `js/sim.js`: target movement and scoring. `js/ranks.js`: rank maths. `js/aim.js`: sens and FOV.
* `js/critters.js`, `js/arena.js`, `js/viewmodel.js`: models. `css/style.css`: menus.

## Credits

Benchmarks by [Voltaic](https://voltaic.gg/benchmarks/kovaaks_s5_5) and by Viscose with pinguefy.
Thresholds were read in December 2026. The rank page layout follows [evxl.app](https://evxl.app).
[three.js](https://threejs.org) is MIT licensed (`vendor/three.LICENSE.txt`). The fonts VT323 and Jersey 10 are
under the SIL Open Font License (`fonts/`).

A fan project. Not affiliated with Voltaic, Viscose, KovaaK's, Riot Games or New Blood.
