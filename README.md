# Vivek Vala — Portfolio

A React and Vite portfolio for projects in robotics, AI and software. The redesigned site uses a responsive editorial layout, project-specific descriptions and explicit project status notes.

## Pages

- `/` — introduction and selected work
- `/projects` and `/projects/:slug` — searchable project index and case studies
- `/about`, `/skills`, `/experience` — background and areas represented by the projects
- `/blog` and `/blog/:slug` — short project notes
- `/resume` — printable project-focused résumé
- `/contact` — an email-draft form and direct contact details
- `/lab` — selected experimental projects
- `/studio` — local-only content editor

## Local development

```bash
npm ci
npm run dev
npm run validate
npm run build
npm run preview
```

## Content

Default site content lives in `src/content/site.js`. Project descriptions and statuses should be updated against the linked repositories when their evidence changes. Employment history, specific duties, institutions and dates should be added only when confirmed.

The `/studio` editor stores a draft in the current browser's local storage. It can export or import a JSON backup, but it does not publish changes to the hosted website. Older browser drafts remain under their original local-storage keys and are not automatically carried into this redesign.

The contact form opens the visitor's email client; it does not send or store submissions on a server.
