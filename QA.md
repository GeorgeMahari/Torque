# QA results

Run on 2026-12-23 against the production build, served with gzip under `/torque-car-service/` as on GitHub Pages. Browser: Google Chrome on Windows 11.

## Static checks
- `npm run typecheck`: passes (strict)
- `npm run lint`: passes
- `npm test`: 19 of 19 pass (prices, slots, time zones, calendar file, formatting, validation)
- `npm run build`: 10 pages prerendered

## Lighthouse, mobile preset, 5 runs per page

| Page | Performance (median) | Each run | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| English home | 96 | 96, 94, 88, 96, 98 | 100 | 100 | 100 |
| Russian home | 91 | 83, 90, 99, 91, 98 | 100 | 100 | 100 |
| Romanian home | 92 | 97, 97, 90, 92, 89 | 100 | 100 | 100 |

In the detailed runs: Largest Contentful Paint 1.7 s, layout shift 0, 370 to 416 KB transferred.

Every median meets the target of 90, but 3 of the 15 single runs fell below it (88, 83, 89). The test machine was busy (Docker, WSL, database servers), and the spread comes from blocking time, which depends on processor load. Measure again on the published site.

Lighthouse measures the still hero image: on phones the 3D scene loads only after the first touch or scroll.

### Fixed on the way to 90
The first runs scored as low as 70 on the Russian page.
- Fonts arrived one by one and each caused a full page layout: all fonts of a language are now preloaded together.
- Off-screen sections are laid out when the browser is idle, and each section hydrates as its own task.
- The browser's number formatter took about 45 ms to create: replaced, and tested against the original.
- The animation library loads on demand in a smaller version.

## End-to-end (`npm run qa:flow`): 7 of 7 pass
- Calculator to confirmed booking: total stays €325, day and time survive a language change, calendar file downloads
- Phone booking in Russian with every validation error, and a car that is not in the list
- Keyboard: skip link, drawer, focus return, arrow keys in the calendar
- axe (WCAG 2.2 AA and best practices): no violations on home in three languages, privacy, terms, 404, the drawer and the booking steps
- Phone menu, sticky bar, demo notice instead of a real call
- 3D loads on desktop and stays off with reduced motion
- `?tour` reaches the confirmation by itself

## Screenshots at 360, 768, 1280 and 1920 px, in three languages
Reviewed by eye. No sideways overflow, no page errors, every image loads. Fixed: caliper under the navigation links, cropped brake image on phones, footer overflow in Russian at 768 px.

3D frame rate on an integrated AMD GPU: 58 to 59 fps, ready 2 to 3.4 s after opening; the still image covers that time.

## Not tested
- Real phones, Safari and Firefox
- Screen readers (only automated checks)
- The deploy workflow, which first runs when `main` is pushed

## Known and harmless
- The console shows a `THREE.Clock` deprecation warning from React Three Fiber.
- Romanian and Russian texts should be read by a native speaker before client use.
