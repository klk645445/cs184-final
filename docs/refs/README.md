# Published reference figures

Figures extracted from the papers our styles are based on, for the qualitative comparison in the
final report. **No original hand-drawn reference was commissioned**; we compare our output against
the published results of the methods we implemented, which is how these papers compare with each
other. Every figure below is reproduced from its paper for academic comparison and must be cited
in the report caption.

## Sources

| Key | Citation | Used for |
|---|---|---|
| `praun2001_hatching_*` | Emil Praun, Hugues Hoppe, Matthew Webb, Adam Finkelstein. "Real-Time Hatching." *Proceedings of ACM SIGGRAPH 2001*, pp. 581-586. | Track C, C2/C3 tonal art map hatching |
| `bousseau2006_watercolor_*` | Adrien Bousseau, Matt Kaplan, Joelle Thollot, Francois Sillion. "Interactive Watercolor Rendering with Temporal Coherence and Abstraction." *NPAR 2006*, pp. 141-149. | Track D, D3 watercolor |
| `kyprianidis2009_aniso_kuwahara_*` | Jan Eric Kyprianidis, Henry Kang, Jurgen Dollner. "Image and Video Abstraction by Anisotropic Kuwahara Filtering." *Computer Graphics Forum* 28(7), 2009, pp. 1955-1963. | Track D, D2 Kuwahara |

The original Kuwahara filter is Kuwahara et al. 1976; it predates the web and we could not obtain a
scan, so Kyprianidis et al. 2009 is used as the modern reference. Their "isotropic Kuwahara" images
are the closest published match to what D2 implements; their anisotropic results are the
state-of-the-art version we did *not* implement, which makes the pair a useful honest comparison.

File names encode provenance: `<paper>_p<page>_<index>_<width>x<height>.png`.

## Suggested pairings for the report

| Our output | Reference figure | What the comparison shows |
|---|---|---|
| TAM hatching on Bunny or Max Planck | `praun2001_hatching_p05_00_675x675.png` (hatched hand) | Stroke density tracking tone, strokes following the surface |
| TAM hatching, close-up | `praun2001_hatching_p01_01_635x643.png` (teaser) | Stroke width held roughly constant on screen |
| Watercolor on Still life | `bousseau2006_watercolor_p01_03_750x570.png` | Paper grain, pigment density variation, darkened edges |
| Watercolor, wobble and edge darkening | `bousseau2006_watercolor_p01_01_912x572.png`, `..._p01_05_750x570.png` | Contour darkening and the wobble of the boundary |
| Kuwahara at r = 6 to 10 | `kyprianidis2009_aniso_kuwahara_p01_00_512x512.png` (orangutan), `..._p01_01_512x512.png` (landscape) | Flat painted regions with edges preserved |
| Kuwahara, artifacts | `kyprianidis2009_aniso_kuwahara_p02_0*.png` (comparison strip) | Where the square-region filter breaks down, which motivates the anisotropic variant |

Only `p05_00`, `p01_01` (Praun), `p01_03` (Bousseau) and `p01_00`/`p01_01` (Kyprianidis) have been
checked visually; the rest are listed by position in the paper and should be opened before use.

## What to write

For each pairing, state what matches and what does not. Honest gaps worth naming: our watercolor has
no pigment pooling or colour bleeding (Bousseau's does), and our Kuwahara uses fixed square regions
rather than Kyprianidis's shape-adaptive ones, which is visible as directional blockiness along
curved edges.
