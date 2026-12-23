# TORQUE design system

## Idea
The brake assembly is the brand. Everything is graphite and machined steel; only the caliper has colour, and that colour marks the main action on the page. If something yellow is not a caliper, it is something you can press or something you have selected.

## Colour
Set in `src/content.ts` (`brand.colors`) and exposed as CSS variables.

- `ink` #121416: page ground
- `panel` #1C1F22: raised surfaces
- `line` #33383C: hairlines, control borders use `steel` for 3:1
- `steel` #9BA3A9: secondary text (7:1 on ink)
- `paper` #F1F2EF: main text
- `accent` #F5C400: caliper yellow

Text on yellow is always `ink` (about 11:1). White on yellow fails AA and is not allowed.

## Type
- **Sofia Sans Extra Condensed** (700 to 800): headlines, prices, step numerals. Tight leading (0.9 to 1), sentence case.
- **Onest** (400 to 600): everything else. Body 16 to 18px, measure up to 65ch.
- Both self-hosted, `font-display: swap`, Latin, Latin Extended and Cyrillic subsets. Tabular numerals for prices, times and totals.

## Space and shape
- 4px base: 4, 8, 12, 16, 24, 32, 48, 72, 112. Sections breathe at 72 (phone) and 112 (desktop).
- Corners: 4px on controls, 6px on panels. Machined, not soft. Full circles only for things that rotate.
- Lists of services are rows in a price board, not a grid of icon cards. Panels are never nested.
- No eyebrow labels over headings, no gradient text, no glow.

## Motion
- Weighted and mechanical: things arrive, settle once and stop. No floating, no loops outside the hero disc.
- Tokens: 100ms press, 160ms hover, 240ms menus, 400ms panels and reveals; `cubic-bezier(.22,1,.36,1)` in, `cubic-bezier(.55,0,1,.45)` out at about 70% of the time.
- One authored moment: the hero disc, which turns slowly, follows the cursor and spins with scroll.
- Scroll-linked: disc rotation and the "how it works" timeline only.
- Reduced motion: still render instead of 3D, no count-up, no slides; state changes remain visible.

## Voice
A good service adviser: says what happens, what it costs and when the car is ready. Buttons name the action. Errors say what to fix.

## Demo honesty
Anything that would reach a server, and every number, name or review that is invented, carries a visible "Demo" label.
