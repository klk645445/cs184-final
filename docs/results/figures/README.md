# Our renders, for side-by-side comparison with the published figures

Captured from the app itself, headless, on a real GPU:
`ANGLE (AMD, AMD Radeon 780M Graphics, Direct3D11)`. 1024x1024, overlays hidden,
10 warm-up frames before each capture so temporal styles have settled. Zero page errors.

The tree captured was `origin/main` with `origin/track-b-toon:app/shaders/styles/toon.frag`
overlaid, so Toon is the real shader and not main's placeholder. Halftone is still the
B5 stub (`return 1.0 - tone`), so its images are not meaningful yet.

Naming: `<model>__<style>[__<tag>].png`. Models: teapot, cow, sphere, bunny, still-life,
max-planck, beast, dragon. Styles: base, toon, halftone, hatch-screen, hatch-tam,
posterize, kuwahara, watercolor.

## How far "the same subject" goes

| Reference | Their subject | Nearest thing we can render | Honest status |
|---|---|---|---|
| Praun 2001 teaser | stylised rabbit + a cut sphere | `bunny__hatch-tam.png`, `sphere__hatch-tam.png` | Different mesh, same subject class. The comparison is fair. |
| Praun 2001 hatched hand | a hand mesh | none; `max-planck__hatch-tam.png` is the closest organic form | No hand mesh in the app. The app does accept uploaded ply/stl/obj/gltf/dae, so one could be added. |
| Bousseau 2006 | photographs and their own 3D scenes | `still-life__watercolor.png`, `dragon__watercolor.png` | No shared subject exists. Compare the effect, not the image. |
| Kyprianidis 2009 | photographs only | see the caveat below | No shared subject, and a deeper problem. |

## The Kuwahara caveat — read this before building the D2 comparison

Our Kuwahara runs on a rendered frame of flat-coloured, smoothly shaded geometry.
A Kuwahara filter flattens variation inside a region; our input has almost none to
flatten, so the filter is close to a no-op. At the default radius of 5
(`still-life__kuwahara.png`) the output is visually identical to `still-life__base.png`.
At the maximum radius of 12 (`still-life__kuwahara__r12.png`) the only visible change is
erosion of the torus knot's thin features and rounding of the cube's corners, which reads
as an artifact rather than as a painterly effect.

Kyprianidis filters photographs, which carry fine high-frequency detail. Placing our
image next to theirs would show a difference in the *input*, not in the filter.

Two ways to make D2 demonstrable, in order of effort:

1. Give the Kuwahara pass an image input, so it can filter the same photograph
   Kyprianidis used. This is the apples-to-apples comparison, and it is a small change:
   the pass is already a full-screen postprocess over a texture.
2. Put high-frequency detail into the scene — a texture or procedural noise on the
   surface — so there is something for the filter to abstract.

Without one of these, the honest claim for D2 is that the filter is implemented and
costs 5.91 ms, not that it produces a painterly look on this content.
