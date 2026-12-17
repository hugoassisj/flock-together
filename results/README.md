# Results

`npm run experiment` and `npm run benchmark` write the JSON files in this folder and update the tables below.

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

## Goals and obstacles

One goal or obstacle in the center of the same world, counting boids within 150 px of it:

<!-- fields:start -->
|  | Boids near the field (%) | Flocks | Order within a flock |
| --- | ---: | ---: | ---: |
| No field | 5.4 | 23.2 | 0.87 |
| With an obstacle | 2.6 (−2.8 ± 0.8) | 24.9 (+1.7 ± 1.8) | 0.83 (−0.04 ± 0.02) |
| With a goal | 13.7 (+8.2 ± 1.6) | 25.5 (+2.4 ± 1.8) | 0.81 (−0.05 ± 0.03) |
<!-- fields:end -->

Neither lowers the number of flocks, but both make the flocks slightly less orderly.

Both tables show means over 30 seeded runs of 850 boids in a 1400 × 800 px world. Each run settles for 2,000 steps and is measured over the next 1,000. Parentheses show the difference from the first row with its confidence interval, corrected so that all 18 hold together at 95%. The settings were tuned on other seeds.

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
