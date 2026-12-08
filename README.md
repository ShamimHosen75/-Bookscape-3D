# Shamim's BookScape

**Experience the World of Books.**

Shamim's BookScape is an immersive, frontend-only 3D digital library built with **Next.js (App Router) + Three.js**. Visitors stand in a bright architectural reading room, browse a horizontal wall of book covers, pull books off a long floating shelf, and turn to explore a large library-shaped bookcase, all with real Three.js geometry.

No backend, database, authentication, API or payments: every book lives in local TypeScript data and every image is a local asset.

## Features

- **Wall view**: horizontal 3D cover gallery on the main wall. The selected book scales up, floats out of the wall as a full hardcover (boards, spine, page block, back cover) and can be rotated by dragging or flipped to its back cover.
- **Floating shelf**: 60 individually rendered books (unique height, thickness, spine artwork and tilt). Hover lifts a book with a tooltip; clicking pulls it out and flies it into the presentation spot.
- **Shelf view**: an animated camera swing to a 24-compartment architectural bookcase (arched central section, plinth cabinet, signage per section, curated décor, instanced filler books). Drag or scroll to pan; click a book to pull it out and present it.
- **Synchronised selection** between gallery, floating shelf, library and the info panel.
- **12 categories** that repack the shelf, refilter the gallery and fly the camera to that library section.
- **Shelf lighting**: off / warm / RGB. Power-on plays a staggered flicker sweep across every LED strip; RGB runs a colour wave across the compartments; power-off cascades out.
- Info panel, static "look inside" preview with page turns, loading screen tied to real asset progress, custom cursor, fullscreen, keyboard navigation, touch swipe, reduced-motion support and adaptive render quality.

### Keyboard

| Key | Action |
| --- | --- |
| ← / → | Previous / next book |
| ↑ / ↓ | Previous / next category |
| Enter | Open preview |
| W / S | Wall / Shelf view |
| B | Flip the presented book |
| L | Cycle shelf lights |
| F | Fullscreen |
| Esc | Close preview / back to library overview |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
npm run lint       # TypeScript check
```

The build is a fully static export (`output: "export"`), so `./out` can be hosted on any static host.

### Regenerating book artwork

Covers, spines and back covers in `public/books/` are original artwork generated from `data/books.ts`:

```bash
npm run generate:assets   # needs the Playwright Chromium build
```

## Project structure

```
app/                 layout, page, global styles (Tailwind v4)
components/          DOM UI: header, book-details, category, gallery, bookshelf, modal, ui, layout
three/
  scene/             Canvas, camera rig, layout constants
  environment/       room, windows, daylight, furniture, LED strips, light state
  architecture/      the architectural library bookcase and its layout generator
  bookshelf/         the floating wall shelf
  books/             shelf books, hardcover model, wall gallery
  animations/        GSAP lighting controller
  interactions/      cursor + presentation state
  materials/         shared materials, texture cache, procedural textures
data/                books.ts, categories.ts (static catalogue)
store/               Zustand stores (library state, render settings)
hooks/               gestures, keyboard, fullscreen, clock
public/books/        covers/, spines/, backs/ (local JPEG assets)
scripts/             asset generator
```

## Performance notes

- Materials and textures are shared per book; back covers load lazily.
- Decorative library books use a single `InstancedMesh`.
- Only a window of gallery covers around the selection is mounted.
- Quality tiers (high / medium / low) pick pixel ratio, shadows, area lights and filler density, and step down automatically if the frame rate stays low.
- Image-based lighting uses three's procedural `RoomEnvironment` (no remote HDRs).

## Credits

All book titles, authors, descriptions and cover designs are original sample content created for this demo.
