---
version: 1
slug: "app-site-page-tsx"
primary_target: "app/(site)/page.tsx"
related_targets: []
---

# Surface brief: multiscalar.ai public site

Mode: Persuade (home, company), Read (research posts, research pages).
Audience: AI researchers and labs first, then prospective hires, partners and press. Job: understand that Multiscalar is an applied AI lab studying economic intelligence and the security of AI agents, read the research, write to us.
Routes: / , /research/ (+ /research/[slug]/ posts, /research/econsec/), /company/, /contact/. Nav: Research, Company, Contact.
Constraints: see PRODUCT.md (research-led, Blacksmith hidden, EconSec closed and numberless, no evaluation CTAs, no RSS, no people grid).

## Direction contract

THESIS: Economic intelligence, in focus. A grainy ribbon of colour, charcoal turning into orange, moves slowly across a pale ground; things come into focus as you read. Refuses the AI-lab default of a centred headline over an illustration band and rows of equal feature cards.
OWN-WORLD: ground #f6f6f4 with static film grain; orange #ff5b1a, charcoal #2b2623 and ink #0b0b0b only, no blue anywhere (user decision). One gradient material everywhere: shader grain. Live on home (ribbon) and Company (threads); pre-rendered in public/art/*.webp (scripts/brand/art.html, pal=charcoal) for cards, covers and panels. Card art is large soft colour fields with a light fade behind the text so ink stays readable. No mosaic or pixel graphics in art. Uppercase Montserrat 600 display, sentence-case Montserrat for reading, system mono only for metadata. Black pill buttons, outlined secondary pill. Logo: pixel "MI" monogram, orange and black only (the original mark, .impeccable/mocks/logo2/a.svg = assets/brand/mi/mi-mark-black.svg; user: "let's use the initial one").
STORY: the visitor reads the thesis, scrolls the manifesto (a block shrinks and sharpens from orange to charcoal to black as each tenet comes into focus; structure approved by the user), sees the latest research, the team's background (one logo row, partners marked) and writes to us.
FIRST VIEWPORT: nav top (pixel MI + two-line name left; Research, Company, Contact right). The ribbon shader crosses the frame from top-left (charcoal) to bottom-right (orange), undulating slowly. Bottom-left: ECONOMIC INTELLIGENCE, IN FOCUS at about 6rem, black "Our research" pill and outlined "Manifesto" pill. Bottom-right: one-sentence lede.
FORM: user-pinned. seed: none (pinned). The user rejected two dealt hands, then pinned the world with their own reference images and words: "what about this kind of feeling" (soft-focus grainy blocks), "use the flows image like a direction for the content like cards or post card" (grainy FLOW ribbon), then chose the ribbon hero from three built alternatives ("Ribbon") and asked "should we make the gradients style and effects aligned with the hero one?". Earlier rolls (seed:13c127eb5f2330ab) informed the rejected hands only.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
