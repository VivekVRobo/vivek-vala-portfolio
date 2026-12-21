# Redesign QA

## Verified in the development preview

- A clean `npm ci` and `npm run build` completed with Vite.
- Content validation checks unique project and note routes, required fields, repository URLs and selected evidence boundaries.
- The main routes, three note routes, studio and all 11 project routes rendered in the browser.
- Project search and category filters returned the expected results.
- The local editor saved and displayed a temporary introduction and multiline project tags; the test values were restored afterward.
- The light design was reviewed at 390 px and 768 px in browser frames. The phone menu, project navigation and category filter were exercised.
- The owner supplied the degree, college, three years of experience, startup names and broad work areas. Dates and formal job titles were not added.
- The original arm-demo video loaded in the hosted preview with a duration of 22.4 seconds.

## Follow-up review

- The homepage, eight other main routes, all 11 project pages and three note pages rendered in the local preview without desktop horizontal overflow or broken loaded images.
- Those 23 routes were checked in 390 px browser frames for horizontal overflow. The mobile navigation and Computer vision project filter were exercised; header navigation was also checked at 768 px and 960 px frame widths.
- Note-to-project links and the hidden-until-focused skip link were checked. The contact page's copy-email control returned a success state in the preview.
- Selected foreground/background color pairs were checked against a 4.5:1 contrast target; this is not a complete accessibility audit.
- The arm video was rotated and re-encoded as a 1280 × 720 derivative. Its full 22.4-second duration and audio stream were retained, and the original recording remains linked.
- Experience details use the owner's description of the MicroFactory 3-DOF prototype and TextSidekick automation work; no dates, formal titles or results were inferred.

## Remaining checks

Real-device, browser-matrix, contact-email submission and print-output testing were not performed in this pass.
