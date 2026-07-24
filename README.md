# Vessel — Parametric Marble Studio

An interactive mockup of a marble-vase design tool: sculpt a vessel's silhouette
from primitive shapes, texture it with a live procedural marble filter (pure
SVG `feTurbulence`, no images), and "compile" a render you can download as a
PNG.

Everything runs client-side in a single self-contained `index.html` — no
build step, no dependencies, no external requests.

## Preview locally

Since the whole thing is one self-contained HTML file, the simplest option
works fine:

```bash
open index.html
```

That opens it in your default browser directly (`file://`). Because there
are no external assets or `fetch` calls, this works with zero issues — no
CORS problems, no missing resources.

If you'd rather serve it like a real site (e.g. to test on your phone over
LAN, or just prefer a `localhost` URL), spin up any static server from this
folder:

```bash
python3 -m http.server 8080
# or
npx serve .
```

Then visit `http://localhost:8080`.

## What's interactive

- **create** — add circle/square/triangle shapes, drag to move, drag the
  handles to resize, delete with the × on a selected shape.
- **decor** — Base/Vein color pickers and Scale/Line Amount sliders drive a
  live-updating marble texture.
- **Compile 3D Render** — rasterizes the current shape + texture to canvas
  with a lighting pass, then lets you download the result as a PNG.
- **gallery** — a few preset pieces; clicking one loads it back into the
  editor.
