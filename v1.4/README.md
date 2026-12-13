# EvoMaus v1.4 — development build

A mobile-first evolutionary maze laboratory. No build dependencies; serve this directory over HTTP.

- 256 × 256 editor, undo/redo, seeded random mazes and safe-route validation.
- White, Grey and Black evolve independently. One green Algernon is engineered from archived champions, using 16 measured candidates and independent trials.
- 179 inputs, 13 hidden neurons, 4 outputs (2,396 weights). Private cognitive maps; wall collisions cost energy and fitness but never directly kill.
- One authoritative playback state machine; generation summaries are blocking, and Skip survives them but stops on improvement, first goal or manual pause.
- Maze ID describes the deterministic wall-only route; environment revision records cheese/danger changes. Run counts actual attempts; generation counts breeding cycles.
- IndexedDB checkpoints, experiment JSON import/export, CSV history, lineage charts and champion replay.

## Source

`maze.js` world, flood fill, visibility; `brain.js` senses and life physics; `evolution.js` natural selection and laboratory; `engine.js` state machine and snapshots; `renderer.js` canvas; `storage.js` persistence; `ui.js` DOM, input, scheduler. `styles.css` is the only loaded stylesheet.

The old numbered files are not loaded by this build. v1.3 saved mazes can be imported from local storage, but its in-memory evolved population cannot be recovered after reload. v1.4 checkpoints have a separate schema. Fresh experiments use identical founding genomes across natural lineages, with a randomly permuted assignment of weight crossover, mutation-only and whole-neuron crossover. Assignments remain fixed across generations, transfers and checkpoints. Older active checkpoints retain their previous common breeding method until reset.

Run `node tests.cjs` for deterministic core regression tests. A real-device browser test is recommended before replacing the stable Pages build.

## Validation and preview

The development branch has 17 deterministic regression tests in `tests.cjs`, covering maze solvability, brain dimensions, exact elitism, 376-mouse populations, wall collision survival, first-goal blocking, Skip across summary/lab, edit identity, visibility, checkpoint recovery, selection, migration, seed determinism and trial isolation. `benchmark.cjs` compares legacy, mutation-only and neuron crossover with fixed seeds. The small exploratory comparison is inconclusive; no method is assumed superior; new experiments randomly assign one method per lineage. The engine is time-sliced on the main thread; a Web Worker is a future performance improvement, not required for this preview. Real Safari/mobile visual and performance testing is still required before stable release.

### Shared navigation instincts (revision 1403)
All mice, including laboratory candidates, use small additive movement preferences: known wall −1.20, known danger −0.40, novelty up to +0.35 (16-step recency), remembered frontier +0.20, remembered goal +0.30, remembered cheese up to +0.25 scaled by hunger. Known obstacles do not receive attraction bonuses. These are not action masks; network preferences can override them. No new global route information is provided. Genome dimensions, inheritance, and mortality are unchanged. Existing checkpoints retain brains and assignments but subsequent decisions use the new shared instincts, so pre-update results are not directly comparable.

### Vision and instincts 2.0 (revision 1404)
The 32 narrow rays are replaced by 32 gap-free angular sectors of the existing shadowcast visibility field. All visible walls, danger, uncollected cheese and goals contribute their nearest distance signal to their sector. Adjacent perceived goals trigger a reward reflex; visible goals with a safe remembered route receive +2 within four steps or +1.2 further away, remembered goals +0.6. Cheese attraction scales from +0.15 to +1.5 with hunger; curiosity falls as hunger rises. The loop breaker respects selected safe visible-goal routes. Existing brain dimensions remain 179/13/4; no additional global route information is supplied. Sensor semantics changed, so reset before comparing with earlier tests.
