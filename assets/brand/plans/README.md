# Plans: the illustration style

Multiscalar's illustrations are **technical drawings of the real objects money
and models pass through**, drawn at their true sizes, at a stated scale, with
one part in orange: where the money moves or the model works.

The name is the idea. One economy, drawn at every scale: a coin at 2:1, a
payment card at 1:1, a rack at 1:25, a data hall at 1:100.

Open `board.html` in a browser to see every drawing. The drawings are made by
`plans.js`; each one is a function that returns an SVG.

## The rules

1. **A real object, never an abstraction.** A card, an invoice, a container
   seal, a GPU, a hard drive. Not "data", networks, nodes, flows or glowing
   things. If you can't buy it, hold it, sign it or stand in it, it isn't a
   plan.
2. **Its real dimensions.** Use the published standard (ISO, PCIe, EIA-310,
   A-series paper) and draw the true measurements in millimetres. If a size
   isn't standard, don't dimension it.
3. **Orthographic, never perspective.** Front, side or top view, as an
   engineer would draw it. No shading, gradients or shadows. Two views (front
   and side, plan and elevation) are fine when they explain the object.
4. **One orange part.** Exactly one element in `#ff5b1a`: the chip, the OK
   key, the total, the seal, the die, the read head. It marks where the
   decision happens. Everything else is ink.
5. **Drawing conventions, used for what they mean.** Dimension lines with
   architectural ticks; hidden parts as dashed lines (the die under a
   heatsink, equipment depths in a rack's side view); door swings as arcs on
   plans.
6. **A true scale.** The scale note is honest: 1:1 is 3.1 px per mm, and a
   drawing at 1:n uses `k = 3.1 / n` px per mm (2:1 uses `3.1 × 2`). Any two
   drawings can be compared.
7. **Quiet.** Thin lines, lots of white. Text inside an object (an invoice, a
   paper, a screen) is drawn as outlined bars, never readable words, and kept
   sparse: a few short lines, not a wall.

## Specification

| | |
|---|---|
| Canvas | 480 × 360 (4:3), white |
| Ink | `#141716`, outlines 1.1–1.3, details 0.6–1.0 |
| Dimensions and notes | `#545b58`, lines 0.6, Archivo 11 px, tabular figures |
| Faint lines (tile grids, panel ribs, platter tracks) | `#c9cdcb` |
| Orange | `#ff5b1a`, one element per drawing |
| Hidden lines | dashed `4 3` |
| Scale note | bottom left in the drawing, or beside the title when the drawing sits in a layout (`window.SCALE_IN_DRAWING = false`) |

## The set

| Drawing | Standard size (mm) | Scale | Orange |
|---|---|---|---|
| **Commerce** | | | |
| Payment card | 85.60 × 53.98 (ISO/IEC 7810 ID-1) | 1:1 | the chip |
| Card terminal, with a card going in | 78 × 165 | 1:2 | the OK key |
| Invoice | 210 × 297 (A4) | 1:4 | the total |
| Container doors, 20 ft | 2438 × 2591 (ISO 668) | 1:40 | the seal |
| £1 coin, 12 sides | 23.43, 2.80 thick | 2:1 | its value |
| Rack servers, 1U | 482.6 × 44.45 (EIA-310) | 1:4 | one drive working |
| **Training** | | | |
| Data hall | 8400 × 5400, on 600 floor tiles | 1:100 | one rack training |
| 42U rack, front and side | 600 × 1200, 1866.9 of mounting space | 1:25 | one GPU node |
| GPU card | 312 × 111.15 (PCIe full height, full length) | 1:3 | the chip under the heatsink |
| 3.5″ hard drive, cover off | 101.6 × 147, 95 platter | 1:2 | the read head |
| M.2 drive | 22 × 80 (M.2 2280) | 1:1 | the flash holding the model |
| Research paper | 210 × 297 (A4), two columns | 1:4 | the result curve |

The card terminal's size is typical of the class, not a standard.

## Adding a drawing

1. Pick an object that belongs to the subject, and find its published
   dimensions.
2. Pick the scale that lets it fill most of the 480 × 360 canvas with room for
   its dimensions, from the usual series: 2:1, 1:1, 1:2, 1:3, 1:4, 1:25, 1:40,
   1:100.
3. Write a function in `plans.js` using the helpers:

   ```js
   function receipt() {
     const s = svg();
     const k = 3.1 / 2;                  // 1:2
     const w = 80 * k, h = 200 * k;      // real size in mm × k
     const x0 = (W - w) / 2 - 12, y0 = 40;
     R(s, x0, y0, w, h, { "stroke-width": 1.2 });         // outline
     // ...details in ink, and one part in ORANGE
     dimH(s, x0, x0 + w, y0 + h, y0 + h + 22, "80");      // width
     scale(s, "1:2");
     return s;
   }
   ```

   `R` draws an outlined rectangle, `L` a line, `T` a dimension-style label,
   `el` any SVG element. `dimH` and `dimV` draw dimension lines off an edge.
   `scale` sets the note.
4. Add it to `board.html` and check it beside the others: same line weights,
   one orange part, nothing more.

## Post headers

A research post leads with a wide drawing, 960 × 480 (2:1), made in
`articles.js` with the same helpers: a cheque at 1:1, a colocation hall at
1:100, a lock and key at 2:1. To use one on the site, export its markup with
`export.html?draw=<name>` (the scale note is left out; the page sets it in the
caption), then save it beside the post, as in
`app/research/(posts)/trusted-with-money/cheque.ts`. The post's square cover
for the research index is the same markup with its viewBox cropped to the
drawing.

## Where they go

Section illustrations, research covers, product pages, social cards. In a
layout, put the drawing on white in a ruled cell, the title under it and the
scale note to the right of the title. Don't add captions that explain the
drawing; the title says what the area is, and the drawing shows it.
