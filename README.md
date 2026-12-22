# MONOLITH
[Live experience](https://marselotska.github.io/monolith/) · [Mobile screenshot](mobile.png) · [Design studies](taste/index.html)

![Desktop website](desktop.png)

## How to explore
Start with a plus sign in Villa Théra. Drag to look, walk with WASD or hold the touch arrows. Select a room on the schematic map to move between spaces. The lower toolbar controls the roof, plan, light, stone and expanded view. Select an object to read its material note.

## Rendering decision
The landing image is a 158 KB Blender Cycles WebP. The interactive tour loads the matching 6.1 MB GLB only when requested. A static opening frame keeps WebGL off the initial rendering path. Real-time geometry supports free movement, changing light, finishes and a roof cutaway without downloading a video for every combination. The renderer caps pixel ratio at 1.6. This is a transfer and resolution budget, not a measured frame-rate guarantee. The live model is a simplified architectural study with procedural water and lighting, not a photographic interior scan.

Next.js static export, React Three Fiber, Three.js WebGL with GLSL, Theatre.js camera parameters, GSAP Flip, Motion and Lenis. The material samples use Paper Shaders and OGL color parsing. The camera interpolation runs in the frame loop. No WebGPU or TSL requirement.

## Development
Use Node 24, run `npm ci`, then `npm run dev` and open /monolith/. Run `npm run build` for the static export. Run `node verify.mjs` with Google Chrome installed to exercise the exported site. Publish the contents of out with a .nojekyll file to gh-pages. Blender 5.3 can regenerate the villa with `blender -b -P villa.py`. Convert the resulting transparent PNG to WebP at quality 94.

## Editorial and booking status
The three designs are fictional concept studies. The archive uses illustrative [Unsplash photography](https://images.unsplash.com/) with source IDs in the filenames. Only Villa Théra includes a 3D walkthrough. Confirm portfolio imagery and commission details before commercial use.

Consultation details stay in the browser. The form generates a brief, an email draft with a blank recipient and a tentative local calendar event. It does not transmit leads or reserve a slot. Connect a studio inbox or scheduling service before collecting requests.
