# Builds the tally logo as outlined SVG from the real font, using the browser's measured layout (logo-m.json).
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

font_file, out_dir = sys.argv[1], sys.argv[2]
m = json.load(open("logo-m.json"))
f = instantiateVariableFont(TTFont(font_file), {"wght": 700, "opsz": 30})
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
S = 200 / upm  # measured at 200px

paths, bounds = [], BoundsPen(None)
for ch, x in m["xs"]:
    g = gs[cmap[ord(ch)]]
    tf = (S, 0, 0, -S, x, 0)  # font y-up to SVG y-down, baseline at y=0
    pen = SVGPathPen(None)
    g.draw(TransformPen(pen, tf))
    g.draw(TransformPen(bounds, tf))
    paths.append(pen.getCommands())
x0, y0, x1, y1 = bounds.bounds
sx0, sy0, sx1, sy1 = m["slash"]
halo, slash = 0.1 * 200, 0.045 * 200  # the same widths as the page (em-based)
pad = halo / 2
vx, vy = min(x0, sx0) - pad, min(y0, sy1) - pad
vw, vh = max(x1, sx1) + pad - vx, max(y1, sy0) + pad - vy
r = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
line = f"M{r(sx0)} {r(sy0)} {r(sx1)} {r(sy1)}"

def svg(color):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{r(vx)} {r(vy)} {r(vw)} {r(vh)}" role="img" aria-label="tally">
  <defs>
    <!-- The gap around the slash is cut out of the letters, so it works on any background. -->
    <mask id="cut" maskUnits="userSpaceOnUse" x="{r(vx)}" y="{r(vy)}" width="{r(vw)}" height="{r(vh)}">
      <rect x="{r(vx)}" y="{r(vy)}" width="{r(vw)}" height="{r(vh)}" fill="#fff" />
      <path d="{line}" stroke="#000" stroke-width="{r(halo)}" stroke-linecap="round" />
    </mask>
  </defs>
  <path mask="url(#cut)" fill="{color}" d="{" ".join(paths)}" />
  <path d="{line}" stroke="{color}" stroke-width="{r(slash)}" stroke-linecap="round" fill="none" />
</svg>
'''
for name, color in [("logo.svg", "#3d7a5b"), ("logo-black.svg", "#0c0c0d"), ("logo-white.svg", "#ffffff")]:
    open(f"{out_dir}/{name}", "w").write(svg(color))
print("viewBox", r(vx), r(vy), r(vw), r(vh))
assert abs(vw / vh - 2.6) < 1.2  # a wide wordmark, sanity check
