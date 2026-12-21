# Redesign QA

## Verified in the development preview

- A clean `npm ci` and `npm run build` completed with Vite.
- Content validation checks unique project and note routes, required fields, repository URLs and selected evidence boundaries.
- The main routes, three note routes, studio and all 11 project routes rendered in the browser.
- Project search and category filters returned the expected results.
- The local editor saved and displayed a temporary introduction and multiline project tags; the test values were restored afterward.
- The final light design was reviewed at 390 px and 768 px in browser frames. The phone menu, project navigation and category filter were exercised.
- The degree, college, three years of experience and work with two startups were supplied by the portfolio owner. Specific company names and job titles were not added.

## Remaining checks

The local reconstruction used for preview did not include the original large arm-demo video or its poster. Those assets are present in the existing repository and must be checked in the resulting deployment. Real-device, browser-matrix, contact-email submission and print-output testing were not performed in this pass.
