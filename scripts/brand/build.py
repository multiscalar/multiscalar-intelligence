#!/usr/bin/env python3
"""Build the Multiscalar brand kit from the pixel "MI" mark.

Writes SVGs to assets/brand/mi/ and an HTML page per raster, then renders
the PNGs with headless Chrome (macOS path below; override with CHROME=...).

    python3 scripts/brand/build.py

The mark: rounded pixels on a 7 x 5 grid, one orange pixel at the point of
the M, everything else ink. Orange and black only (plus the light ground).
"""

import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "brand" / "mi"
OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

ORANGE, INK, GROUND, WHITE, CHARCOAL = "#ff5b1a", "#0b0b0b", "#f6f6f4", "#ffffff", "#2b2623"
S, G = 120, 14
STEP = S + G
CELLS = [(0, r) for r in range(5)] + [(1, 1), (2, 2), (3, 1)] + [(4, r) for r in range(5)] + [(6, r) for r in range(5)]
MW, MH = 6 * STEP + S, 4 * STEP + S  # 924 x 656

WORDMARK = (ROOT / "assets/brand/wordmark/multiscalar-intelligence-two-lines-black.svg").read_text()
WM_PATH = re.search(r' d="([^"]+)"', WORDMARK).group(1)
WM_X, WM_Y, WM_W, WM_H = 94, -710, 9063, 1854


def pixels(ink=INK, accent=ORANGE, ox=0.0, oy=0.0, k=1.0):
    out = []
    for c, r in CELLS:
        fill = accent if (c, r) == (2, 2) else ink
        out.append(
            f'<rect x="{ox + c * STEP * k:.2f}" y="{oy + r * STEP * k:.2f}" width="{S * k:.2f}" '
            f'height="{S * k:.2f}" rx="{30 * k:.2f}" fill="{fill}"/>'
        )
    return "".join(out)


def svg(w, h, body, bg=None, rx=0, title="Multiscalar Intelligence"):
    back = f'<rect width="{w}" height="{h}" rx="{rx}" fill="{bg}"/>' if bg else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f"<title>{title}</title>{back}{body}</svg>"
    )


def mark(ink, accent, pad=0):
    return svg(MW + 2 * pad, MH + 2 * pad, pixels(ink, accent, pad, pad))


def lockup(ink, accent, bg=None, pad=0):
    # Wordmark set to the mark's height, one pixel-step to the right of it.
    k = MH / WM_H
    gap = STEP * 1.2
    w = MW + gap + WM_W * k + 2 * pad
    h = MH + 2 * pad
    word = (
        f'<g transform="translate({pad + MW + gap:.2f} {pad}) scale({k:.5f}) translate({-WM_X} {-WM_Y})">'
        f'<path fill="{ink}" d="{WM_PATH}"/></g>'
    )
    return svg(round(w), h, pixels(ink, accent, pad, pad) + word, bg)


def tile(bg, ink, accent, size=1024):
    k = size * 0.62 / MW
    ox = (size - MW * k) / 2
    oy = (size - MH * k) / 2
    return svg(size, size, pixels(ink, accent, ox, oy, k), bg, rx=0)


def write(name, text):
    (OUT / name).write_text(text)
    return OUT / name


files = {
    "mi-mark-black.svg": mark(INK, ORANGE),
    "mi-mark-white.svg": mark(WHITE, ORANGE),
    "mi-mark-mono-black.svg": mark(INK, INK),
    "mi-mark-mono-white.svg": mark(WHITE, WHITE),
    "mi-lockup-black.svg": lockup(INK, ORANGE),
    "mi-lockup-white.svg": lockup(WHITE, ORANGE),
    "mi-avatar-light.svg": tile(GROUND, INK, ORANGE),
    "mi-avatar-black.svg": tile(INK, GROUND, ORANGE),
    "mi-avatar-orange.svg": tile(ORANGE, INK, GROUND),
}
for name, text in files.items():
    write(name, text)

# Grainy ribbon (the home hero) as an SVG layer for banners and the ribbon avatar.
GRAIN = (
    '<filter id="grain" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}">'
    '<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" result="n"/>'
    '<feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.85 0" result="a"/>'
    '<feComposite in="SourceGraphic" in2="a" operator="in" result="g"/>'
    '<feBlend in="SourceGraphic" in2="g" mode="multiply"/></filter>'
)


def ribbon(w, h, path, width, blur):
    return (
        f'<defs><linearGradient id="rg" x1="0" x2="{w}" gradientUnits="userSpaceOnUse">'
        f'<stop offset=".08" stop-color="{CHARCOAL}"/><stop offset=".62" stop-color="{ORANGE}"/></linearGradient>'
        f'<filter id="rb" filterUnits="userSpaceOnUse" x="{-w}" y="{-h}" width="{3 * w}" height="{3 * h}">'
        f'<feGaussianBlur stdDeviation="{blur}"/></filter>{GRAIN.format(w=w, h=h)}</defs>'
        f'<g filter="url(#grain)"><rect width="{w}" height="{h}" fill="{GROUND}"/>'
        f'<path d="{path}" stroke="url(#rg)" stroke-width="{width}" stroke-linecap="round" fill="none" '
        f'filter="url(#rb)" opacity=".92"/></g>'
    )


def avatar_ribbon(size=1024):
    k = size * 0.62 / MW
    ox, oy = (size - MW * k) / 2, (size - MH * k) / 2
    path = f"M{-0.2 * size} {0.3 * size} C {0.3 * size} {-0.05 * size}, {0.55 * size} {0.9 * size}, {1.25 * size} {0.62 * size}"
    return svg(size, size, ribbon(size, size, path, size * 0.24, size * 0.06) + pixels(INK, ORANGE, ox, oy, k))


write("mi-avatar-ribbon.svg", avatar_ribbon())


def banner(w, h, scale):
    """Light ground, the grainy ribbon on the right, lockup and line on the left."""
    path = (
        f"M{0.5 * w} {-0.2 * h} C {0.62 * w} {0.3 * h}, {0.68 * w} {0.05 * h}, {0.8 * w} {0.55 * h} "
        f"S {0.98 * w} {1.1 * h}, {1.15 * w} {0.75 * h}"
    )
    art = ribbon(w, h, path, h * 0.34, h * 0.09)
    k = scale * h / MH
    lw = (MW + STEP * 1.2 + WM_W * (MH / WM_H)) * k
    pad = h * 0.16
    lock = lockup(INK, ORANGE)
    inner = re.search(r"</title>(.*)</svg>", lock, re.S).group(1)
    lock_g = f'<g transform="translate({pad:.1f} {pad:.1f}) scale({k:.5f})">{inner}</g>'
    line = (
        f'<text x="{pad:.1f}" y="{h - pad:.1f}" font-family="Montserrat, sans-serif" font-weight="600" '
        f'font-size="{h * 0.085:.1f}" letter-spacing="{-0.03 * h * 0.085:.2f}" fill="{INK}">'
        f"ECONOMIC INTELLIGENCE, IN FOCUS</text>"
    )
    return svg(w, h, art + lock_g + line), lw


BANNERS = {
    "social-og-1200x630": (1200, 630, 0.13),
    "social-x-header-1500x500": (1500, 500, 0.13),
    "social-linkedin-banner-1584x396": (1584, 396, 0.16),
}
for name, (w, h, sc) in BANNERS.items():
    text, _ = banner(w, h, sc)
    write(f"{name}.svg", text)

# Render PNGs. Banners use the site's Montserrat, so they go through an HTML
# wrapper that loads the font file.
FONT = (ROOT / "app/fonts/montserrat-latin.woff2").as_uri()
RENDER = {
    "mi-avatar-light": 1024,
    "mi-avatar-black": 1024,
    "mi-avatar-orange": 1024,
    "mi-avatar-ribbon": 1024,
    "social-og-1200x630": None,
    "social-x-header-1500x500": None,
    "social-linkedin-banner-1584x396": None,
    "mi-mark-black": None,
    "mi-lockup-black": None,
}
for name, size in RENDER.items():
    src = (OUT / f"{name}.svg").read_text()
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', src)
    w, h = (size, size) if size else (float(m.group(1)), float(m.group(2)))
    if name.startswith("mi-mark") or name.startswith("mi-lockup"):
        w, h = w / 2, h / 2  # half size is plenty for a raster preview
    page = OUT / f".{name}.html"
    page.write_text(
        f"<!doctype html><style>@font-face{{font-family:Montserrat;src:url({FONT});font-weight:100 900}}"
        f"html,body{{margin:0;background:transparent}}img,svg{{display:block;width:{w}px;height:{h}px}}</style>"
        + src.replace("<svg ", f'<svg style="width:{w}px;height:{h}px" ', 1)
    )
    subprocess.run(
        [CHROME, "--headless=new", "--hide-scrollbars", "--default-background-color=00000000",
         f"--window-size={int(w)},{int(h)}", f"--screenshot={OUT / (name + '.png')}", page.as_uri()],
        check=False, capture_output=True,
    )
    page.unlink()

print("wrote", len(list(OUT.glob("*.svg"))), "svg and", len(list(OUT.glob("*.png"))), "png to", OUT.relative_to(ROOT))
