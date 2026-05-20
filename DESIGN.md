<!-- SEED: re-run /impeccable document once there's code to capture the actual tokens and components. -->

---
name: Melbourne Suburb Picker
description: A random Melbourne suburb picker for spontaneous day-out adventures.
---

# Design System: Melbourne Suburb Picker

## 1. Overview

**Creative North Star: "The Corner Cafe Tip"**

This is a product that behaves like a friend who knows every good suburb in Melbourne and just texted you one. The design reflects that: warm, considered, unhurried. Not a search engine, not a booking flow, not a directory — a single trusted recommendation delivered with quiet confidence.

The color strategy is **committed**: a dusty terracotta / ochre hue carries 30–60% of the surface, giving the page the feeling of warm afternoon light on Melbourne brick. Everything else defers to it. The palette is not decorative — it is the atmosphere.

Typography is a single humanist sans across display and body. No serif drama, no editorial weight — just a clean, warm voice that stays out of the way of the suburb name when it lands. Motion is responsive: state changes have gentle transitions, filter buttons give immediate feedback, the picker reveal feels like turning a corner.

**Key Characteristics:**
- Warm committed palette anchored in dusty terracotta / ochre
- Single humanist sans at every level; hierarchy through scale and weight
- Flat surfaces by default; motion appears only as feedback
- Light theme — the interface is used in the morning, in an apartment, deciding where to go; dark would be jarring
- Comfortable mobile-first layout with ample breathing room

## 2. Colors

The palette is committed: the warm terracotta / ochre hue is the surface, not the accent.

### Primary
- **Dusty Terracotta** (`[to be resolved during implementation]`): The background tone — warm, earthy, low-saturation. Carries 30–60% of every screen. The pick button lives in a deeper value of this hue. Not orange, not red — the color of unglazed pottery at a Melbourne weekend market.

### Neutral
- **Warm Near-Black** (`[to be resolved during implementation]`): Body text and headings. Tinted toward the primary hue (chroma 0.005–0.01); never pure `#000`.
- **Light Warm Surface** (`[to be resolved during implementation]`): Result card and entry surfaces. Lighter step from the primary hue — creates surface hierarchy without a color shift.
- **Muted Warm Mid** (`[to be resolved during implementation]`): Secondary text (travel time, type tags). Recedes without going grey.

**The Committed Surface Rule.** The terracotta / ochre tone is not an accent — it is the canvas. It should be visible even when the page is squinted at. Anything that reduces it to ≤10% of the surface is wrong.

**The Tinted Neutral Rule.** Every neutral in this system leans warm. Pure grey or pure white is forbidden; always add a trace of the primary hue (chroma 0.005–0.01).

## 3. Typography

**Body Font:** A humanist sans — DM Sans, Plus Jakarta Sans, or equivalent warm humanist at implementation time.
**Display Font:** Same family. No separate display typeface.

**Character:** Clean and warm without editorial weight. The font recedes so the suburb name can land. Weight contrast (regular at body, bold at headings) carries all the hierarchy; decorative styling carries none.

### Hierarchy
- **Display** (700, ~3rem, 1.1 line-height): The picked suburb name. The biggest thing on screen. Maximum 1 suburb at a time — this has the weight of a headline because it IS the result.
- **Headline** (700, ~2rem, 1.2 line-height): "Where to today?" — picker state heading.
- **Body** (400, 1rem, 1.5 line-height): Descriptions, secondary info, place names in the result. 65–75ch max width.
- **Label** (600, 0.75rem, 1.2 line-height, uppercase, 0.08em letter-spacing): Section labels (PARKS, PLACES), transport badge text, filter hint text.

**The Single Family Rule.** One typeface family, two weights (400 and 700), one size scale. No mixing sans with serif. The suburb name deserves no competition.

## 4. Elevation

Flat by default. Surfaces layer through warm tonal steps — a lighter card sits on a darker warm background — not through shadows. Shadows appear only as responsive feedback (subtle lift on hover for the pick button, gentle depth on the active filter chip).

**The Tonal Depth Rule.** Depth is achieved by stepping up the lightness of the primary hue, not by adding shadows. If a surface needs to feel elevated, use a lighter terracotta step — never a neutral grey shadow.

## 5. Components

*(Omitted in seed mode. Re-run `/impeccable document` once style.css has real tokens.)*

## 6. Do's and Don'ts

### Do:
- **Do** let the committed terracotta carry the page. If a design pass has reduced the warm tone to a tiny accent, it has failed.
- **Do** keep the suburb name as the largest element on screen when the result is shown. Nothing else competes with it.
- **Do** use tinted neutrals everywhere — body text, muted text, backgrounds, borders. Every value has warmth baked in.
- **Do** give the pick button genuine weight: full-width, bold, generous padding. It is the primary action and should feel like it.
- **Do** tint every neutral toward the primary hue (chroma 0.005–0.01 minimum).

### Don't:
- **Don't** make this look like a tourism board or Visit Melbourne page — no hero imagery, no "Discover Melbourne" language, no corporate polish.
- **Don't** make this feel like a travel booking app (Airbnb, Booking.com) — no transactional density, no filter stack, no CTA clusters, no "Book Now" energy.
- **Don't** make this feel like a SaaS dashboard — no dark navigation, no metric cards, no data-table layouts, no sidebar.
- **Don't** make this feel like a Melbourne City Council portal — no government-flat aesthetic, no bland accessibility-over-personality compromise.
- **Don't** use pure `#000` or `#fff`. Tint every neutral.
- **Don't** use side-stripe borders (border-left > 1px as colored accents on cards or list items). Use full borders, background tints, or nothing.
- **Don't** use gradient text (`background-clip: text` with a gradient). One solid color, always.
- **Don't** let the result card become an identical-card grid. The first entry (with image) should visually dominate; the text-only entries recede.
