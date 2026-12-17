# Flock Together

An interactive version of Craig Reynolds' boids: hundreds of birds, each following three simple rules about the neighbors it can see.
Flocks form, merge and split without a leader, and you can change the rules to see what each one does.

![Flocks of different colors bend around an obstacle and circle a goal](docs/boids.gif)

[![CI](https://github.com/hugoassisj/flock-together/actions/workflows/ci.yml/badge.svg)](https://github.com/hugoassisj/flock-together/actions/workflows/ci.yml)

**[Try it in your browser](https://hugoassisj.github.io/flock-together/)**

You can place goals and obstacles, follow what a single boid sees, or watch the quadtree divide the space.

| | |
| --- | --- |
| ![Dark theme, with a goal, an obstacle and the three ranges of one boid](docs/app-dark.png) | ![Light theme, with the quadtree cells drawn](docs/app-light.png) |

## Quick start

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/hugoassisj/flock-together.git
cd flock-together
npm ci
npm run dev
```

Then open the address it prints, usually <http://localhost:5173>. Press `Space` to pause, and `A`, `W` or `Q` to place boids, goals or obstacles.

## How it works

| Rule | What a boid does | Range |
| --- | --- | ---: |
| Separation | Moves away from neighbors, harder as their bodies get closer | 18 px |
| Alignment | Turns to fly the way its neighbors fly | 24 px |
| Cohesion | Turns towards the middle of its neighbors | 40 px |

A quadtree finds the neighbors. Every boid decides before any of them moves, so their order in the list does not matter.

Separation starts at zero at the edge of its range and reaches full force when two bodies touch. With a push of constant size, a crowded flock collapses because the pushes from all sides cancel out.

Goals and obstacles only act inside the circle drawn around them, and gently enough for a flock to turn as a group. A goal's pull fades near its center, so boids circle it.

Each flock has a color. When two meet, the larger one's color spreads from neighbor to neighbor. There are eight colors, picked to stay distinguishable with red-green color blindness, so some flocks share one.

Flocks are not recognized across the edge of the screen, so one that wraps around is briefly counted as two.

## What each rule contributes

Each row switches off one rule. "Order" is 1 when everyone flies the same way and 0 when headings cancel out.

<!-- rules:start -->
|  | Flocks | Order within a flock | Order overall | Boids touching (%) |
| --- | ---: | ---: | ---: | ---: |
| All three rules | 23.2 | 0.87 | 0.61 | 3.2 |
| Without alignment | 39.7 (+16.5 ± 1.6) | 0.41 (−0.45 ± 0.02) | 0.04 (−0.56 ± 0.08) | 8.0 (+4.8 ± 0.7) |
| Without cohesion | 29.4 (+6.3 ± 3.5) | 0.98 (+0.12 ± 0.02) | 0.89 (+0.29 ± 0.12) | 0.2 (−3.0 ± 0.7) |
| Without separation | 31.0 (+7.8 ± 2.8) | 0.99 (+0.12 ± 0.02) | 0.31 (−0.30 ± 0.11) | 99.6 (+96.4 ± 0.7) |
<!-- rules:end -->

Boids that do not align split into small groups heading every way. Switch off separation and nearly every boid overlaps another. Cohesion costs some order: flocks are better aligned without it, but there are more of them because less holds them together.

Goals and obstacles in the center of the same world, counting boids within 150 px of them:

<!-- fields:start -->
|  | Boids near the field (%) | Flocks | Order within a flock |
| --- | ---: | ---: | ---: |
| No field | 5.4 | 23.2 | 0.87 |
| With an obstacle | 2.6 (−2.8 ± 0.8) | 24.9 (+1.7 ± 1.8) | 0.83 (−0.04 ± 0.02) |
| With a goal | 13.7 (+8.2 ± 1.6) | 25.5 (+2.4 ± 1.8) | 0.81 (−0.05 ± 0.03) |
<!-- fields:end -->

Neither lowers the number of flocks, but both make the flocks slightly less orderly.

These are means over 30 seeded runs of 850 boids. Parentheses show the difference from the first row with its confidence interval, corrected so that all 18 hold together at 95%. The settings were tuned on other seeds.

## Speed

Median time for one step of the simulation, without drawing, on an Apple M5. Parentheses show the fastest and slowest of 10 runs.

<!-- benchmark:start -->
| Boids | Quadtree (ms per step) | All pairs (ms per step) | Speedup |
| --- | ---: | ---: | ---: |
| 500 | 0.22 (0.22–0.30) | 0.67 (0.64–0.79) | 3.0× |
| 1000 | 0.66 (0.64–0.68) | 2.94 (2.91–3.10) | 4.4× |
| 2000 | 1.95 (1.93–2.08) | 11.70 (11.36–14.59) | 6.0× |
| 5000 | 8.22 (7.83–9.64) | 71.37 (69.98–71.83) | 8.7× |
<!-- benchmark:end -->

At 60 frames per second there are 16.7 ms for each step and its drawing.

## Development

```bash
npm run lint
npm test
npm run experiment
npm run benchmark
```

The last two write to `results/` and update the tables above.

```text
src/
  config/        default values and colors
  controllers/   advancing the simulation, handling input
  entities/      boids, goals and obstacles
  spatial/       the quadtree
  rendering/     drawing with p5.js
  ui/            sliders, hints and statistics
  utils/         vector math and flock detection
scripts/         experiment and benchmark
test/
```

The simulation does not depend on p5.js or the page, so the tests and experiments run the same code as the app.

## Credits

Based on Craig Reynolds' [Flocks, Herds, and Schools](https://www.red3d.com/cwr/papers/1987/boids.html) and Daniel Shiffman's [The Nature of Code](https://natureofcode.com/autonomous-agents/). Built with [p5.js](https://p5js.org), [Lucide](https://lucide.dev) icons and [Geist](https://vercel.com/font).

[MIT license](LICENSE)
