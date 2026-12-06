# D4: frame rate

Mean frame time and frame rate for every style on every built-in model, at **1920 x 1080**, lines off,
default style parameters. Each figure is the mean of **120 timed frames** after 8 warm-up frames, measured
with the project's own `measureFrameTimes` (`app/src/metrics/performance.js`), which forces a 1-pixel
`readPixels` after each frame so the CPU timer waits for the GPU instead of only for command submission.

GPU: `ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11)`, headless Chrome, vsync disabled.

The whole sweep was run three times and each row is the middle of the three, because this is a laptop
integrated GPU and single runs vary by up to 20 percent on the cheaper styles. All three runs were on mains
power. On battery the same sweep comes out about 1.37 times slower, so these numbers describe the machine
plugged in.

Every style here is its finished shader, halftone (Part B5) included, after the Track B merge.

## Frame rate by model and style (fps)

| Model | Triangles | Base | Toon | Halftone | Hatch (screen) | Hatch (TAM) | Posterize | Kuwahara | Watercolor |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Teapot | 2,464 | 638 | 620 | 614 | 609 | 531 | 511 | 207 | 266 |
| Cow | 5,856 | 620 | 586 | 581 | 580 | 485 | 497 | 211 | 257 |
| Sphere | 16,128 | 608 | 585 | 582 | 582 | 480 | 500 | 207 | 258 |
| Torus knot | 16,384 | 585 | 572 | 560 | 571 | 462 | 483 | 210 | 252 |
| Still life | 22,094 | 535 | 537 | 540 | 539 | 429 | 472 | 198 | 251 |
| Bunny | 28,576 | 401 | 410 | 404 | 414 | 330 | 362 | 184 | 198 |
| Max Planck | 50,801 | 531 | 508 | 517 | 523 | 429 | 458 | 205 | 246 |
| Beast | 64,618 | 592 | 589 | 586 | 576 | 515 | 490 | 213 | 259 |
| Dragon | 100,000 | 280 | 286 | 285 | 291 | 214 | 268 | 158 | 171 |
| Torus knot, 1M triangles | 1,048,576 | 323 | 338 | 335 | 341 | 311 | 346 | 189 | 208 |

## Cost per style, across all ten models

| Style | mean frame time | worst p95 | slowest model | min fps | mean fps |
|---|---:|---:|---|---:|---:|
| Base (Lambert) | 2.11 ms | 4.30 ms | Dragon | 280 | 511 |
| Toon | 2.12 ms | 4.20 ms | Dragon | 286 | 503 |
| Halftone (screen space) | 2.13 ms | 4.10 ms | Dragon | 285 | 500 |
| Hatching (screen space) | 2.11 ms | 4.00 ms | Dragon | 291 | 503 |
| Hatching (object space, TAM) | 2.57 ms | 5.40 ms | Dragon | 214 | 419 |
| Posterize | 2.38 ms | 4.60 ms | Dragon | 268 | 439 |
| Kuwahara (painted) | 5.09 ms | 7.50 ms | Dragon | 158 | 198 |
| Watercolor | 4.31 ms | 6.60 ms | Dragon | 171 | 237 |

## Cost of the line passes (Bunny, Base style)

| Line mode | frame time | fps | added cost |
|---|---:|---:|---:|
| Off | 2.50 ms | 401 | - |
| Depth edges | 2.68 ms | 373 | +0.19 ms |
| Normal edges | 2.73 ms | 366 | +0.23 ms |
| Depth + normal edges | 2.82 ms | 355 | +0.32 ms |
| Inverted hull | 2.83 ms | 353 | +0.34 ms |
| Inverted hull + normal edges | 2.96 ms | 338 | +0.47 ms |

## Findings

- **The 60 fps target is met in every one of the 85 configurations.** The slowest is Kuwahara (painted) on the Dragon at **158 fps** (6.32 ms), still 2.6 times the target. The worst 95th-percentile frame anywhere in the sweep is 7.50 ms, equivalent to 133 fps, so even the tail stays inside the 16.7 ms budget.
- **At 1080p the renderer is fragment-bound rather than vertex-bound.** Triangle count over the range 2.5k to 1M barely predicts cost: the 1,048,576-triangle torus knot runs at 323 fps on Base, *faster* than the 100,000-triangle Dragon at 280 fps. What varies between models is how much of the screen they cover, because every style pays per covered pixel through the same chain of full-screen passes.
- **Cost separates into two groups.** Base, Toon, halftone and screen-space hatching all sit at about 2.1 ms. Posterize and TAM hatching add roughly 0.3 to 0.5 ms. Kuwahara and Watercolor are the only styles that cost materially more.
- **The finished halftone shader costs what the old stub did.** At 2.13 ms it is within measurement noise of Base, because it is one rotation, one `fract` and one `smoothstep` per fragment.
- **Kuwahara is the most expensive style at 5.09 ms**, about 2.4 times Base. That follows from its structure: it is the one style that is not a single tap per pixel. It reads four overlapping (r+1)x(r+1) regions per fragment, so its cost grows as O(r^2) in the radius, and unlike a Gaussian blur it is not separable, because the region means it compares are chosen from the data per pixel. Watercolor is next at 4.31 ms, which is the blur chain plus the noise lookups.
- **Object-space hatching costs +0.46 ms over the screen-space version**, and that is what buys the six-fold coherence improvement in `c4-hatching-comparison.md`.
- **Line passes are nearly free.** The image-space edge detectors add under 0.25 ms. The inverted hull is the most expensive at +0.34 ms, which is consistent with it being the only line mode that re-draws the geometry rather than filtering the G-buffer.

Raw values: `d4-performance.csv`.
