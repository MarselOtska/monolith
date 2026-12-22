# MONOLITH

**One scroll is one day in one house.** At 06:00 Villa Théra is a bronze drawing on warm paper. The walls stand up at nine, the roof settles at eleven, the camera walks you through lunch, dinner and sleep, and the lamps come on above the beach at night.

[Live experience](https://marselotska.github.io/monolith/)

![The house at nine, roof still off](media/walls.jpg)

| 13:30, living | 21:12, lamplight |
| --- | --- |
| ![Living room](media/living.jpg) | ![The house at night](media/night.jpg) |

![Opening drawing](desktop.png)

<img src="mobile.png" alt="Mobile view" width="300">

## How to explore
Scroll to move through the day, or pick an hour on the right. "Explore freely" opens the house: drag to look, walk with WASD, arrows or the touch pad, move between rooms on the plan, change the hour, roof, curtains, windows, stone and blueprint view. Select a surface to read what it is.

## Rendering decision
The house is real-time WebGL, so one model serves every camera, hour and finish. Blender models it, bakes ambient occlusion into a second UV set and exports a Draco-compressed GLB (255 KB). Surface textures are [Poly Haven](https://polyhaven.com) scans (CC0) as WebP, 640px at most. A Theatre.js sequence of seven keyframes is scrubbed by scroll; GLSL patches on the standard material handle the rising build front, the radial stone change, water normals and caustics. It is WebGL with GLSL, not WebGPU or TSL. Phones get a lower pixel ratio and smaller shadow maps; reduced motion cuts between chapters and holds the water still. Frame rate on low-end hardware has not been measured.

Next.js static export, React Three Fiber, Three.js, Theatre.js, Lenis, GSAP Flip, Paper Shaders and OGL.

## Loading
The bronze drawing appears as soon as the model arrives; textures follow and the walls wait for them. The beach, shrubs, rocks and boardwalk are generated in the browser (`app/site.js`), so they add no download beyond code. Cold load against a throttled local server, measured with `node measure.mjs out 1250` and `out 150`:

| Speed | Drawing visible, before | Now |
| --- | --- | --- |
| 1250 KB/s | 4.7 s | 1.4 s |
| 150 KB/s | 26.6 s | 6.4 s |

## Development
Use Node 24, run `npm ci`, then `npm run dev` and open /monolith/. `npm run build` writes the static export to out. `node verify.mjs [dir]` (needs Google Chrome) screenshots desktop, tablet, mobile and reduced motion and runs the booking flow. Publish out with a .nojekyll file to gh-pages. `blender -b -P villa.py` regenerates the model and bake.

## Editorial and booking status
The three designs are fictional concept studies. The archive uses illustrative [Unsplash photography](https://images.unsplash.com/) with source IDs in the filenames. Only Villa Théra includes a 3D walkthrough. Confirm portfolio imagery and commission details before commercial use.

Consultation details stay in the browser. The form generates a brief, an email draft with a blank recipient and a tentative local calendar event. It does not transmit leads or reserve a slot. Connect a studio inbox or scheduling service before collecting requests.
