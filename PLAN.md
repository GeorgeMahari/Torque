# TORQUE: Premium Car Service template

**Goal:** an Upwork client opens it, sees a premium garage in the first screen, and can go from any section to a booked appointment.

## Art direction
- **Idea:** the brake assembly is the brand. The scene is all graphite and machined steel; only the caliper is coloured, and that same colour marks every main action on the page.
- **Palette:** graphite `#121416`, panel `#1C1F22`, steel `#9BA3A9`, off-white `#F1F2EF`, accent caliper yellow `#F5C400`. I avoided red on black because most garage sites use it.
- **Type:** Sofia Sans Extra Condensed for headlines, Onest for text. Both are meant to cover Romanian and Russian; I check ș, ț and Cyrillic before locking them in.
- **Motion:** weighted and mechanical, with short settles and no floating. Uses the timing tokens and patterns in your FRONTEND.md.

## Page and behaviour
- **Order:** hero, trust bar, services, how it works, before/after, calculator, booking, reviews, FAQ, location, footer. The calculator moves ahead of booking so an estimate carries straight into it.
- **Hero 3D:** a disc and caliper modelled in code. A still render shows first and stays for reduced motion or weak devices. Phones load the 3D only after the first interaction.
- **Booking:** five steps, with service and car prefilled from the drawer or calculator. Slots respect opening hours, job length and past times. Going back or changing language keeps the answers.
- **Confirmation:** the booking is simulated and labelled "Demo"; "Add to calendar" downloads a working .ics file.
- **Calculator:** services × car class, using the same prices as the service cards, so totals never disagree.
- **Before/after:** one wheel rendered dirty and clean from the same angle, labelled "Demo". A client swaps in two real photos.
- **"Open now":** calculated in the garage's time zone, not the visitor's.
- **Pages:** home, privacy and terms, each prebuilt in EN/RO/RU with its own URL, for SEO and smooth transitions on GitHub Pages.
- **Rebranding:** brand, colours, texts, prices, hours and contact all live in `src/content.ts`. A missing translation fails the typecheck.

## Build order (a commit after each step, on `George`)
1. `PLAN.md` and `DESIGN.md` from this plan, then project setup, content file, fonts, layout and language switcher.
2. Hero with still image, then the 3D scene; trust bar; services and drawer; timeline; before/after.
3. Price and slot logic with unit tests, then calculator and booking; reviews, FAQ, location, mobile bar, footer, legal pages.
4. SEO files, deploy workflow, README with screenshots, then QA: typecheck, lint, build, Playwright at 360/768/1280/1920, keyboard pass, Lighthouse ≥ 90 on mobile, results in `QA.md`.

## Risks
- **3D against the Lighthouse target:** this is the tightest constraint. If the score drops below 90, I simplify the scene before touching anything else.
- **Russian and Romanian run longer than English:** I check every section in all three languages at 360px.

## Decisions (approved 2026-12-23)
- Fictional European city, prices in EUR; the currency is set in `src/content.ts`.
- Public repo `torque-car-service`. Work happens on `George`; `main` is updated, and so deployed, only on request.
- Yellow buttons and badges carry dark graphite text, never white (WCAG AA).
- No real contact data: phone, WhatsApp, email and address are obvious placeholders.
- Reviews and trust-bar numbers use clearly fictional names and a visible "Demo" label.
- `?tour` in the URL plays a guided walkthrough (hero, calculator, booking, confirmation) for screen recording.
