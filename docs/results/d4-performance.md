# D4: frame rate

Mean frame time and frame rate for every style on every built-in model, at **1920 x 1080**, lines off, default style parameters. Each figure is the mean of **120 timed frames** after 8 warm-up frames, measured with the project's own `measureFrameTimes` (`app/src/metrics/performance.js`), which forces a 1-pixel `readPixels` after each frame so the CPU timer waits for the GPU instead of only for command submission.

GPU: `ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11)`, headless Chrome, vsync disabled.

Toon is measured with the `track-b-toon` shader. Halftone is still the starter stub (Part B5 is unimplemented), so its figure is the cost of the pipeline around an unfinished shader, not of a halftone screen.

## Frame rate by model and style (fps)

| Model | Triangles | Base | Toon | Halftone | Hatch (screen) | Hatch (TAM) | Posterize | Kuwahara | Watercolor |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Teapot | 2,464 | 611 | 589 | 570 | 568 | 514 | 486 | 183 | 244 |
| Cow | 5,856 | 586 | 574 | 552 | 563 | 483 | 494 | 184 | 243 |
| Sphere | 16,128 | 552 | 550 | 555 | 543 | 464 | 469 | 183 | 245 |
| Torus knot | 16,384 | 556 | 544 | 542 | 546 | 446 | 476 | 179 | 234 |
| Still life | 22,094 | 525 | 512 | 524 | 520 | 411 | 463 | 179 | 244 |
| Bunny | 28,576 | 366 | 396 | 400 | 398 | 325 | 361 | 161 | 195 |
| Max Planck | 50,801 | 510 | 508 | 497 | 501 | 417 | 446 | 176 | 231 |
| Beast | 64,618 | 547 | 560 | 548 | 547 | 498 | 474 | 180 | 254 |
| Dragon | 100,000 | 272 | 281 | 281 | 284 | 211 | 266 | 130 | 166 |
| Torus knot, 1M triangles | 1,048,576 | 281 | 304 | 314 | 323 | 311 | 340 | 157 | 198 |

## Cost per style, across all ten models

| Style | mean frame time | worst p95 | slowest model | min fps | mean fps |
|---|---:|---:|---|---:|---:|
| Base (Lambert) | 2.26 ms | 4.50 ms | Dragon | 272 | 480 |
| Toon | 2.22 ms | 4.10 ms | Dragon | 281 | 482 |
| Halftone (screen space) | 2.22 ms | 4.10 ms | Dragon | 281 | 478 |
| Hatching (screen space) | 2.21 ms | 4.00 ms | Dragon | 284 | 479 |
| Hatching (object space, TAM) | 2.63 ms | 5.40 ms | Dragon | 211 | 408 |
| Posterize | 2.43 ms | 4.40 ms | Dragon | 266 | 427 |
| Kuwahara (painted) | 5.91 ms | 8.80 ms | Dragon | 130 | 171 |
| Watercolor | 4.52 ms | 6.90 ms | Dragon | 166 | 225 |

## Cost of the line passes (Bunny, Base style)

| Line mode | frame time | fps | added cost |
|---|---:|---:|---:|
| Off | 2.74 ms | 366 | - |
| Depth edges | 2.70 ms | 370 | -0.03 ms |
| Normal edges | 2.76 ms | 362 | +0.02 ms |
| Depth + normal edges | 2.85 ms | 351 | +0.12 ms |
| Inverted hull | 2.98 ms | 336 | +0.24 ms |
| Inverted hull + normal edges | 3.07 ms | 326 | +0.33 ms |

## Findings

- **The 60 fps target is met in every one of the 80 configurations**, with large margin. The slowest is Kuwahara (painted) on the Dragon at **130 fps** (7.68 ms), still 2.2 times the target. The worst 95th-percentile frame anywhere in the sweep is 8.80 ms, equivalent to 114 fps, so even the tail stays inside the 16.7 ms budget.
- **At 1080p the renderer is fragment-bound, not vertex-bound.** Triangle count over the range 2.5k to 1M barely predicts cost: the 1,048,576-triangle torus knot runs at 281 fps on Base, *faster* than the 100,000-triangle Dragon at 272 fps. What actually varies between models is how much of the screen they cover, because every style pays per covered pixel through the same six full-screen passes.
- **Cost separates into two groups.** Base, Toon, screen-space hatching and the halftone stub all sit around 2.2 ms; Posterize and TAM hatching add roughly 0.2 to 0.4 ms; Kuwahara and Watercolor are the only styles that cost materially more.
- **Kuwahara is the most expensive style at 5.91 ms**, about 2.6 times Base. That is expected from its structure rather than a defect: it is the one style that is not a single tap per pixel. It reads four overlapping (r+1)x(r+1) regions per fragment, so its cost grows as O(r^2) in the radius, and unlike a Gaussian blur it is not separable, because the region means it compares are chosen from the data per pixel.
- **Line passes are nearly free.** The two image-space edge detectors add under 0.15 ms. The inverted hull is the most expensive at +0.24 ms, which is consistent with it being the only line mode that re-draws the geometry rather than filtering the G-buffer.

Raw values: `d4-performance.csv`. These are steady-state numbers from a static camera; the coherence measurements in `c4-hatching-comparison.md` were taken separately under software rendering and their frame times should not be compared with these.
