# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

From 30 Nov 2026 the site launches Multiscalar as a **research lab**. In order of priority:

- **AI researchers and labs** who want to read, check or build on the work (EconSec Bench, the manifesto, research posts).
- **Prospective researchers and engineers** who might join the team in London.
- **Research partners, businesses and press** who want to understand what the lab studies and get in touch.

Their job on the site: understand within one screen that Multiscalar is an applied AI lab studying economic intelligence and the security of AI agents, read the research, and write to us (info@multiscalar.ai).

## Product Purpose

Multiscalar Intelligence is an applied AI lab in London. It researches **economic intelligence**: an AI agent's ability to make good decisions about money and resources when the other side wants something different (negotiating, bidding, pricing, managing cash), and to keep making them when someone attacks it.

The work runs as one loop: **build** working economies (environments modelled on the software businesses run on), **measure** agents inside them while counterparties negotiate and adversaries attack, and **improve** models in the same environments.

The first public research is **EconSec Bench**, a benchmark for the security of AI agents in economic systems.

## Positioning

Home headline: **"Economic intelligence, in focus."** Descriptor (page title, as on the live event site since 1 Dec 2026): **"Applied AI Lab for Economic Intelligence."** Research lines: economic security, mechanisms for AI coordination, adversarial robustness (post-training). Company strength: sovereign economic intelligence ("whoever owns the model owns the judgement"). The lab is research-led. The manifesto ("The case for economic intelligence") is a published post and the home page's second section.

The claim: AI is moving from completing tasks to making economic decisions, and security is the bottleneck for deploying it. Multiscalar measures that, in environments close to real software, and publishes what it finds.

## Operating Context

- Routes: `/` home, `/research/` (research lines, posts, publications list), `/research/[slug]/` posts, `/research/econsec/`, `/company/`, `/contact/` (contact, team and work with us in one page). Old routes (`/blog/`, `/team/`, `/evals/`, `/open-science/`, `/blacksmith/` and others) redirect.
- Nav: Research, Company, Contact.
- Posts are TSX modules in `content/posts/`, registered in `lib/posts.ts`. Drafts are hidden in production (`VERCEL_ENV === "production"`) and visible on local and preview builds.
- Contact is by email (mailto links with a subject). There is no form backend and no RSS feed.

## Capabilities and Constraints

- Next.js 16 (App Router, breaking changes; read `node_modules/next/dist/docs/` before writing code), React 19, TypeScript, plain CSS, deployed on Vercel. Every route is statically generated.
- Terms: "economic intelligence", "EconSec Bench", "research" (not "field notes", not "blog" in navigation).
- Spelling: British ("modelled", "organisations").

## Brand Commitments

- Name: **Multiscalar Intelligence** ("Multiscalar" for short). Logo: the pixel "MI" monogram, orange and black only.
- Palette: orange `#ff5b1a`, warm charcoal `#2b2623` and ink black on a light ground. No blue (founders, 30 Nov 2026). "Do not exaggerate with colors."
- Voice: plain, concrete and understated. Short sentences, evidence first, no hype words.
- No live or flickering noise effects; motion is slow.

## Evidence on Hand

- **Research partners and affiliations (confirmed):** ESA, University of Oxford, Stanford, Together AI, ARIA.
- **Where the founding team worked and studied:** Oxford, Stanford, ARIA, Ethereum Foundation, Microsoft, ESA, Lyft, Translated, Together AI (logos in `public/logos/`).
- **EconSec Bench is closed:** the site shows aggregate results and labelled example episodes only, never traces or the scenario set. No benchmark numbers are cleared yet.
- EconSec environments are modelled on Shopify, Stripe, Ramp, Odoo and Xero.

## Withdrawn or hidden

- **Blacksmith** (the product) is not shown on the site.
- **Model evaluation as a service** is withdrawn: no "evaluate your agent" calls to action.
- No team names or portraits on the site for now.
- No testimonials, customers, revenue or training results.

## Product Principles

1. **Research first.** The lab's questions, method and writing lead; everything else supports them.
2. **Every claim has a receipt.** Statements about model behaviour come with the benchmark, episode or paper behind them; illustrative material is labelled as such.
3. **Closed where it must be.** Security benchmarks stay closed so models can't train on them.
4. **Plain words over impressive ones.** If a sentence would work in any AI company's marketing, rewrite it.
