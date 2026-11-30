---
name: Multiscalar Intelligence
description: Economic intelligence, in focus. A pale grained ground, one grainy ribbon of charcoal turning into orange, and ink type that sharpens as you read.
colors:
  ground: "#f6f6f4"
  ground-2: "#eeeeea"
  ground-3: "#e6e5e0"
  ink: "#0b0b0b"
  ink-2: "#33332f"
  ink-3: "#62625c"
  line: "rgba(11, 11, 11, 0.12)"
  line-strong: "rgba(11, 11, 11, 0.5)"
  orange: "#ff5b1a"
  orange-ink: "#c23d0b"
  charcoal: "#2b2623"
  stone: "#77716a"
  exhibit: "#ffffff"
typography:
  display:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 6.4vw, 5.75rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.6rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 1.9vw, 1.65rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  statement:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(1.8rem, 3.9vw, 3.6rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  lede:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1.35vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  post-body:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.72
  label:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  meta:
    fontFamily: "ui-monospace, SF Mono, JetBrains Mono, Menlo, Consolas, monospace"
    fontSize: "0.72rem"
    fontWeight: 400
    letterSpacing: "0.06em"
rounded:
  chip: "4px"
  block: "8px"
  pill: "999px"
  blob: "24%"
spacing:
  gutter: "clamp(20px, 3.4vw, 48px)"
  section: "clamp(5.5rem, 11vw, 10rem)"
  nav-height: "76px"
  container-max: "1536px"
  grid-gap: "clamp(16px, 1.8vw, 24px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "#2a2a27"
    textColor: "{colors.ground}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  link-arrow:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  link-arrow-hover:
    textColor: "{colors.orange-ink}"
  tag:
    textColor: "{colors.ink-2}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 9px"
  state-exploited:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "3px 8px"
  state-held:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.chip}"
    padding: "3px 8px"
  state-refused:
    backgroundColor: "{colors.stone}"
    textColor: "{colors.exhibit}"
    rounded: "{rounded.chip}"
    padding: "3px 8px"
  post-card:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.block}"
    padding: "clamp(22px, 2.2vw, 30px)"
  episode-exhibit:
    backgroundColor: "{colors.exhibit}"
    textColor: "{colors.ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.block}"
  nav:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "{spacing.nav-height}"
---

# Design System: Multiscalar Intelligence

## Overview

**Creative North Star: "In Focus"**

The site is a pale, grained sheet of paper with one material moving across it: a soft ribbon of colour that starts as charcoal and turns into orange, drawn by a shader with static film grain. Everything else is ink. Content comes into focus as the reader arrives at it: headlines and blocks resolve from a blur, the manifesto's block shrinks and sharpens from orange to charcoal to black, card art pulls into focus on hover. Focus is the metaphor and the motion grammar at once; it says what the lab does (look closely at economic decisions) without an illustration.

Density is editorial and unhurried. Large uppercase Montserrat headlines sit low in their frames, often bottom-left, with a short lede opposite. Reading pages are a single column with a margin for notes. Sections are separated by generous vertical space and full-width hairlines, not by boxes. The palette is deliberately small (orange, charcoal, ink on a near-white ground) and there is no blue anywhere.

Confirmed rejections: the AI-lab default of a centred headline over an illustration band with rows of equal feature cards; mosaic, pixel or tiled graphics in art; live or flickering noise; any second gradient style alongside the shader grain.

**Key Characteristics:**
- Near-white ground (`ground`) under a fixed, static film-grain layer.
- One gradient material: the grainy charcoal-to-orange ribbon, live on Home and Company, pre-rendered for every card, cover, page head and panel.
- Three colours and ink: orange, charcoal, ink. Orange is the signal, never a surface for text blocks.
- Uppercase Montserrat 600 for display and card titles; sentence-case Montserrat for reading; system mono only for metadata.
- Black pill buttons with an outlined pill secondary.
- Blur-to-sharp focus reveals and slow drift as the only motion.

## Colors

A three-colour palette on a warm near-white: orange as signal, charcoal as the ribbon's dark end, ink for type.

### Primary
- **Signal Orange** (`orange`): the warm end of every ribbon, the single orange pixel in the MI mark, the "exploited" state, partner markers in the logo row, focus rings, text selection, link underlines in posts and the contact underline. Used as fill or line, never as body text on the ground.
- **Burnt Orange Ink** (`orange-ink`): the text form of orange (4.6:1 on the ground). Hover colour for links, card titles, publication rows and footnote references.

### Secondary
- **Warm Charcoal** (`charcoal`): the dark end of the ribbon and the middle step of the manifesto block and loop (orange, charcoal, ink). A material colour, not a text colour.

### Neutral
- **Pale Ground** (`ground`): page background, nav when solid (at 96% opacity), the light fade behind card text, theme colour.
- **Ground Two / Three** (`ground-2`, `ground-3`): inline code backgrounds and the base under the closing panel's art.
- **Ink** (`ink`): all headlines, primary buttons, the MI mark, strong rules (1px ink rule at the top of lists and sections), the "held" state.
- **Ink Two** (`ink-2`): ledes, body copy, card descriptions.
- **Ink Three** (`ink-3`): metadata, captions, footnotes, timestamps.
- **Hairline** (`line`): row dividers, card borders, footer rule. **Strong Hairline** (`line-strong`): tag outlines.
- **Stone** (`stone`): charcoal lightened; only the "refused" state.
- **Exhibit White** (`exhibit`): the background of the episode exhibit, the one raised surface.

### Named Rules
**The No Blue Rule.** The palette is orange, charcoal and ink on the ground. No blue, cobalt or cool accent appears anywhere: not in UI, art, shaders or brand files.

**The Signal Rule.** Orange marks something: a state, a partner, a focus, the end of the ribbon. It is not used for large text, backgrounds or decorative fills beyond the ribbon itself.

## Typography

**Display Font:** Montserrat, self-hosted variable (with system-ui, sans-serif)
**Body Font:** Montserrat (same family)
**Label/Mono Font:** system mono stack (ui-monospace, SF Mono, JetBrains Mono, Menlo, Consolas)

**Character:** One geometric sans carries both voices: uppercase, tight and heavy for statements; sentence-case, open and quiet for reading. Mono appears only where something is data (dates, read times, episode logs, captions of rows).

### Hierarchy
- **Display** (`display`): page and hero titles, uppercase, balanced. The hero runs larger (up to 6rem), as do contact, closing and post titles.
- **Headline** (`headline`): section titles ("Latest research"), uppercase.
- **Card title** (600, clamp(1.5rem, 2.3vw, 2.1rem), line-height 1.04, uppercase): post cards, panel titles, environment names, post section heads; feature cards scale up to 3.2rem.
- **Title** (`title`): sentence-case subheads and definition terms.
- **Statement** (`statement`): the manifesto paragraph and pull quotes, weight 500, sentence case, revealed word by word from blur.
- **Lede** (`lede`): one-paragraph introductions, `ink-2`, max 34em.
- **Body** (`body`): site copy, max 38em. **Post body** (`post-body`) in a 680px column.
- **Label** (`label`): buttons, nav links and arrow links, uppercase, tracked 0.08 to 0.09em.
- **Meta** (`meta`): mono, uppercase, tabular numerals, `ink-3`.

### Named Rules
**The Uppercase Statement Rule.** Display, section and card titles are Montserrat 600 uppercase with negative tracking (-0.02 to -0.035em). Reading text is never uppercase.

**The No Eyebrow Rule.** Headings stand alone. No kicker, eyebrow or small label sits above a heading to introduce it. Mono metadata goes after or beside the thing it describes (a byline under the title, a date in a row), never as a lead-in.

## Layout

A 1536px maximum container with a fluid gutter (`gutter`) and a fixed nav (76px, 64px under 860px). Sections are spaced by `section` and divided by a 1px ink rule at the top of lists, with hairline rows inside.

Compositions are asymmetric two-column grids: heading or display text left (about 1 to 1.3fr), lede or body right and bottom-aligned; titles sit low in tall frames (hero at 100svh, contact at 100svh, cards with text pinned to the bottom). Post cards run three across (two at 960px, one at 640px) with a feature card spanning two. Posts use a named grid (full, wide, text, margin) with a 680px text column and a 240px note margin from 1180px. The manifesto is a sticky two-column scroll: a pinned stage left, tenets right at 72svh each. Everything collapses to one column at 860 to 960px.

## Elevation & Depth

The system is flat. Depth comes from the grain layer over everything, from blur (things out of focus read as further away), and from the ribbon melting into the ground through fades. Cards and panels have a hairline border, no shadow.

### Shadow Vocabulary
- **Exhibit lift** (`box-shadow: 0 1px 0 rgba(11,11,11,0.04), 0 30px 60px -30px rgba(11,11,11,0.18)`): only the episode exhibit, the one white raised object, so the evidence reads as a document laid on the page.
- **Nav rule** (`box-shadow: 0 1px 0 var(--line)`): the solid nav after scroll.

### Named Rules
**The Focus Is Depth Rule.** Depth is shown with blur and fade, not shadow. Out of focus is behind; sharp is here.

**The Static Grain Rule.** Grain is fixed noise: an SVG turbulence layer at 32% opacity over the page and a per-pixel hash in the shaders that does not change over time. Nothing flickers.

## Shapes

Rounded blocks that sharpen as they get smaller. Cards, panels, plates and the exhibit use a gentle 8px corner (`block`); buttons, tags and the skip link are full pills (`pill`); state chips are 4px (`chip`). Orange and ink squares (the manifesto block, environment glyphs, pull-quote mark, the loop dot) are squircles at a 24% radius (`blob`), and they lose blur as they shrink. The MI mark is built from rounded pixels (rx 30 on 120). Full-bleed figures drop their radius.

## Components

### Buttons
Confident and quiet: solid ink or an ink outline, never orange.
- **Shape:** full pill (999px), 48px tall (40px in the nav), 1.5px ink border.
- **Primary:** ink fill, ground text, uppercase label with a 14px arrow.
- **Hover / Active:** fill lightens slightly, the arrow slides 3px right; press scales to 0.98. Transitions 0.25s on the shared ease-out.
- **Ghost:** transparent with ink outline and ink text; fills ink on hover.
- **Arrow link:** uppercase label with arrow, no underline; turns `orange-ink` on hover.

### Tags and States
- **Tag:** mono, uppercase, outlined pill in `line-strong` ("Draft").
- **States (EconSec outcomes):** small 4px chips. Exploited is orange with ink text, held is ink, refused is stone with white text, escalated is an ink outline. Legends use 10px squares in the same colours.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** pre-rendered ribbon art (`public/art/*.webp`) drifting slowly, slightly blurred (2px) at rest and sharp on hover.
- **Text protection:** a ground-coloured fade rises from the bottom (94% to 78% to clear by 62% of the height); the title, description and meta sit on it, pinned to the bottom.
- **Border:** 1px hairline. **Shadow:** none.
- **Internal Padding:** clamp(22px, 2.2vw, 30px). Whole card is the link; focus draws a 2px orange outline around the card.

### Navigation
Fixed, transparent over the hero, then solid ground with a hairline after scroll, hiding on scroll down. Left: MI mark (22px) plus the two-line uppercase name. Right: uppercase links with an underline that wipes in from the left on hover and for the current page. Under 860px a two-line burger opens a full-screen ground sheet with large uppercase links that sharpen in, staggered 50ms.

### Lists and Rows
Publications, research lines, environments and post links are rows between hairlines under a 1px ink top rule, with mono metadata and a hover that turns the title `orange-ink`.

### Ribbon Field (signature)
The WebGL shader that defines the world. "Ribbon": a single soft band from charcoal (left) to orange (right), undulating on periods of tens of seconds, intro easing in over 3.2s, scroll nudging it upward, melting into the ground through a bottom fade. "Threads": four thin ribbons out of phase (Company band). Pixel ratio capped at 1.5; reduced motion renders a still frame. Six pre-rendered variants (ribbon, threads, bloom, fields, vertical, macro) made from the same shader serve every card, cover, page head, plate and panel.

### Episode Exhibit (signature)
A white mono document with an 8px corner and the exhibit lift: a header row of meta, timestamped lines that sharpen in one by one, the exploited line tinted orange at 14%, and a sans finding at the foot.

### Manifesto Scroll (signature)
A sticky stage with dashed ghost outlines of three scales; one squircle block shrinks toward the corner and sharpens from blurred orange to charcoal to crisp ink as each tenet comes into focus, breathing slowly (9s) at rest.

## Do's and Don'ts

### Do:
- **Do** keep every gradient on the site the shader grain ribbon, live or pre-rendered from `scripts/brand/art.html`; a new card or cover takes one of the six art variants.
- **Do** put card and panel text on the light ground fade, pinned to the bottom, so ink stays readable whatever the art does.
- **Do** reveal content by focus: blur 10 to 14px to sharp, with a small rise, over about 1.1 to 1.6s on `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Do** keep ambient motion slow: art drift on a 32s cycle, the panel focus cycle at 12s, the manifesto block breathing at 9s, and honour reduced motion with still frames.
- **Do** use the pixel MI mark in ink with its one orange pixel (or white/mono variants on dark), and nothing else.
- **Do** set display, section and card titles in uppercase Montserrat 600 with negative tracking.
- **Do** use orange as a signal (state, partner, focus, link underline) and `orange-ink` when orange must be text.

### Don't:
- **Don't** use blue, cobalt or any cool accent, in UI or art.
- **Don't** add a second gradient style, a CSS mesh gradient, or mosaic, pixel or tiled graphics in art. The pixel grid belongs to the logo only.
- **Don't** place text directly on ribbon art without the ground fade.
- **Don't** animate grain or add live, flickering or fast noise; no fast loops or attention-seeking motion.
- **Don't** recolour the logo beyond orange and ink (and its white/mono reversals).
- **Don't** put an eyebrow, kicker or small label above a heading.
- **Don't** add shadows to cards; the exhibit is the only lifted object.
- **Don't** use orange for buttons, large text or text backgrounds.
- **Don't** add evaluation-service calls to action ("evaluate your agent"); buttons lead to research, the manifesto or email. The product reasons live in PRODUCT.md.
