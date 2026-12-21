# Deployment

The existing deployment uses Vercel. The repository also contains a Netlify configuration.

- Node.js: 22
- Install: `npm ci`
- Build: `npm run build`
- Output directory: `dist`

`vercel.json` provides a single-page-app fallback so direct project and note URLs reach the application. `netlify.toml` provides the corresponding Netlify fallback.

Before updating the public site, review project descriptions against their linked repositories, confirm personal background details, run the production build and check the site at desktop and mobile widths. The content studio only saves browser-local drafts and does not deploy changes.
