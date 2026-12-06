# C4: hatching temporal coherence

Mean temporal incoherence (`app/src/metrics/coherence.js`): the average luminance difference over stroke
pixels (linear luminance below 0.5 in either frame) between each frame and the previous frame warped onto it
by A5. Lower is more coherent. Each value is the mean over the accepted frame pairs of a 60-frame camera path
at 1920 x 1080, with the default style parameters and lines off.

GPU: `ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11)`, headless Chrome.

The warp rejects pairs whose depth is inconsistent, so the moving paths do not all contribute 59 pairs:
Orbit, Turntable, Fly-by and Static give 59 of 59, and *Dolly in and out* gives 27 to 39, because moving
along the view direction changes depth at every pixel.

## Per model and path

| Model | Path | Base | Screen-space hatching | TAM hatching | TAM / screen | Pairs |
|---|---|---|---|---|---|---|
| Bunny | Static | 0.000 | 0.000 | 0.000 |  | 59 |
| Bunny | Orbit | 0.024 | 0.513 | 0.078 | 0.15 | 59 |
| Bunny | Turntable | 0.024 | 0.509 | 0.075 | 0.15 | 59 |
| Bunny | Dolly in and out | 0.045 | 0.467 | 0.103 | 0.22 | 32 |
| Bunny | Fly-by | 0.009 | 0.504 | 0.068 | 0.13 | 59 |
| Dragon | Static | 0.000 | 0.000 | 0.000 |  | 59 |
| Dragon | Orbit | 0.026 | 0.507 | 0.081 | 0.16 | 59 |
| Dragon | Turntable | 0.026 | 0.502 | 0.078 | 0.16 | 59 |
| Dragon | Dolly in and out | 0.172 | 0.511 | 0.204 | 0.40 | 39 |
| Dragon | Fly-by | 0.022 | 0.502 | 0.088 | 0.17 | 59 |
| Teapot | Static | 0.000 | 0.000 | 0.000 |  | 59 |
| Teapot | Orbit | 0.023 | 0.492 | 0.072 | 0.15 | 59 |
| Teapot | Turntable | 0.023 | 0.488 | 0.070 | 0.14 | 59 |
| Teapot | Dolly in and out | 0.059 | 0.437 | 0.127 | 0.29 | 28 |
| Teapot | Fly-by | 0.009 | 0.506 | 0.064 | 0.13 | 59 |
| Still life | Static | 0.000 | 0.000 | 0.000 |  | 59 |
| Still life | Orbit | 0.010 | 0.469 | 0.083 | 0.18 | 59 |
| Still life | Turntable | 0.010 | 0.468 | 0.082 | 0.18 | 59 |
| Still life | Dolly in and out | 0.018 | 0.409 | 0.102 | 0.25 | 29 |
| Still life | Fly-by | 0.005 | 0.513 | 0.074 | 0.14 | 59 |

## Averages over the four models

| Path | Base | Screen-space | TAM | TAM / screen |
|---|---|---|---|---|
| Static | 0.000 | 0.000 | 0.000 |  |
| Orbit | 0.020 | 0.495 | 0.079 | 0.16 |
| Turntable | 0.021 | 0.492 | 0.076 | 0.16 |
| Dolly in and out | 0.073 | 0.456 | 0.134 | 0.29 |
| Fly-by | 0.011 | 0.506 | 0.073 | 0.15 |

## Observations

- *Static* gives 0 for every style and model, except the Bunny at about 1e-6, which is floating-point
  roundoff in the reprojection rather than motion. This is the check that the warp itself adds no error.
- Screen-space hatching stays at about 0.5 on every moving path: its lines are fixed to the screen, so after
  warping they land on paper about half the time, which is the shower-door effect expressed as a number.
- Object-space (TAM) hatching is about six times more coherent on Orbit, Turntable and Fly-by (ratio 0.13 to
  0.18). What remains comes from tone blending as the shading changes and from bilinear resampling in the warp.
- *Dolly in and out* is the hardest path for the TAM (ratio 0.22 to 0.40), because the GPU blends between mip
  levels as the distance changes, so strokes from a finer level fade in and out. The Dragon is the worst case
  at 0.40, and its Base style also rises to 0.172 on that path, so part of that number is the scene and not
  the hatching.
- Base is not zero on the moving paths (0.011 to 0.073 on average). Lambert shading has no strokes, so the
  metric is measuring residual warp error over the pixels dark enough to count as strokes.

Raw values: `c4-hatching-comparison.csv`. Frame times are measured separately in `d4-performance.md`,
because capturing and reading back every frame dominates the cost of this run.
