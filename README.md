# TORQUE: Premium Car Service

A website template for a local garage or detailing business. It is built around one goal: a visitor who arrives curious leaves with an appointment.

TORQUE is a fictional business. Prices, reviews and contact details are placeholders, and the booking runs entirely in the browser.

![Home page on desktop](docs/desktop.jpg)

| Calculator | Booking | Confirmation |
|---|---|---|
| ![Price calculator on a phone](docs/phone-calculator.jpg) | ![Choosing a time on a phone](docs/phone-booking.jpg) | ![Booking confirmation on a phone](docs/phone-confirmed.jpg) |

## What it does

- **Online booking in five steps.** Service, car, time, contact, confirmation. The calendar respects opening hours, the length of the job and the garage's time zone, and work too long for one day becomes an overnight stay.
- **Price calculator** that carries the estimate straight into the booking, using the same prices as the service cards.
- **Live 3D brake disc** in the hero that follows the cursor and spins with scroll. Phones load it after the first touch; slow devices and reduced-motion users get a still image.
- **Three languages** (English, Romanian, Russian), each with its own prerendered URL. Switching keeps a half-filled booking.
- **Calendar file** after booking, "open now" status, before/after slider, sticky call and WhatsApp bar on phones.
- **Accessible:** keyboard friendly, WCAG AA contrast, no axe violations on the tested pages.
- **Fast:** Lighthouse mobile results are in [QA.md](QA.md).

## Run it

Needs Node 22.

```bash
npm install
npm run dev        # local development
npm run build      # production build, prerendered into dist/
npm run typecheck && npm run lint && npm test
```

## Rebrand it

1. **Texts, prices, hours, contact, colours:** edit [`src/content.ts`](src/content.ts). A missing translation fails `npm run typecheck`.
2. **Images:** the pictures are rendered from code. After changing the name or accent colour, run `npm run render:stills` and `npm run render:og`. To use photos instead, put AVIF and WebP files with the same names and widths in `public/media`.
3. **Icon:** edit `public/favicon.svg`.
4. **Going live:** set `business.demo` to `false`. That turns on the real call, WhatsApp and email links, hides the "Demo" labels tied to it and adds business data for search engines. Then:
   - replace the numbers in `trust`, the `reviews` and the `legal` texts with real ones, and empty their `demoNote` texts (`l('', '', '')`) to remove the labels;
   - rewrite `booking.confirmedText`, which mentions the demo;
   - connect the booking to a backend: `fetchSlots` in `src/booking/Steps.tsx` reads free times, and `submit` in `src/sections/Booking.tsx` sends the booking;
   - swap the drawn map in `src/sections/Location.tsx` for a real embed.

## Record a demo video

Add `?tour` to the address. The page plays a guided walkthrough by itself: hero, calculator, booking, confirmation. It takes about 40 seconds. Escape or any click stops it. It works in every language, for example `/ro/?tour`.

## Deploy

First set **Settings > Pages > Source** to **GitHub Actions**; the workflow cannot do this itself. After that, every push to `main` runs the checks, builds with the right base path and publishes to GitHub Pages.

## Quality checks

```bash
npm run build
npm run qa:flow         # books appointments, tests keyboard, languages, tour and accessibility
npm run qa:shots        # screenshots at 360, 768, 1280 and 1920 px
npm run qa:lighthouse   # median of five mobile runs; add "-- 5 ru/" for another page
```

These use an installed copy of Google Chrome.

## Built with

React 19, TypeScript (strict), Vite, Tailwind CSS 4, Framer Motion, Three.js with React Three Fiber. Fonts: Sofia Sans Extra Condensed and Onest, both self-hosted under the SIL Open Font License.
