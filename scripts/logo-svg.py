import json
import sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT_SIZE = 200
HALO_WIDTH = 0.1 * FONT_SIZE
SLASH_WIDTH = 0.045 * FONT_SIZE
COLORS = {"logo.svg": "#3d7a5b", "logo-black.svg": "#0c0c0d", "logo-white.svg": "#ffffff"}


def fmt(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def glyph_paths(font_file, glyphs):
    font = instantiateVariableFont(TTFont(font_file), {"wght": 700, "opsz": 30})
    glyph_set, cmap = font.getGlyphSet(), font.getBestCmap()
    scale = FONT_SIZE / font["head"].unitsPerEm
    bounds = BoundsPen(None)
    paths = []
    for char, x in glyphs:
        glyph = glyph_set[cmap[ord(char)]]
        transform = (scale, 0, 0, -scale, x, 0)
        pen = SVGPathPen(None)
        glyph.draw(TransformPen(pen, transform))
        glyph.draw(TransformPen(bounds, transform))
        paths.append(pen.getCommands())
    return " ".join(paths), bounds.bounds


def render(letters, slash, view_box, color):
    x, y, w, h = map(fmt, view_box)
    line = "M{} {} {} {}".format(*map(fmt, slash))
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" role="img" aria-label="tally">
  <mask id="cut" maskUnits="userSpaceOnUse" x="{x}" y="{y}" width="{w}" height="{h}">
    <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" />
    <path d="{line}" stroke="#000" stroke-width="{fmt(HALO_WIDTH)}" stroke-linecap="round" />
  </mask>
  <path mask="url(#cut)" fill="{color}" d="{letters}" />
  <path d="{line}" stroke="{color}" stroke-width="{fmt(SLASH_WIDTH)}" stroke-linecap="round" fill="none" />
</svg>
"""


def main():
    font_file, out_dir = sys.argv[1], sys.argv[2]
    layout = json.load(sys.stdin)
    letters, (x0, y0, x1, y1) = glyph_paths(font_file, layout["glyphs"])
    sx0, sy0, sx1, sy1 = layout["slash"]
    pad = HALO_WIDTH / 2
    left, top = min(x0, sx0) - pad, min(y0, sy1) - pad
    view_box = (left, top, max(x1, sx1) + pad - left, max(y1, sy0) + pad - top)
    for name, color in COLORS.items():
        with open(f"{out_dir}/{name}", "w") as file:
            file.write(render(letters, layout["slash"], view_box, color))


if __name__ == "__main__":
    main()
