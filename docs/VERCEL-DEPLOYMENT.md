# Vercel deployment

## Import the repository
Import `rasuluzd/35mm` at https://vercel.com/new. Use the repository root, the Next.js preset, and the default production branch `codex/initial-site`. Build and install commands are recorded in `vercel.json`; Node 24 is pinned in `package.json` and `.nvmrc`.

The prepared video deliveries are included in Git. Original Downloads footage, local environment files, build caches and temporary audit frames are excluded. Import through Git rather than uploading a ZIP or the working directory through the CLI; the site includes around 450 MB of media.

## Environment
- `NEXT_PUBLIC_CONTACT_EMAIL`: optional; already defaults to `film@35mm.no`.
- `NEXT_PUBLIC_SITE_URL`: set to the final HTTPS address after Vercel assigns it, then redeploy.
- `SITE_INDEXABLE`: defaults to disabled; set to `true` when the final URL should appear in search results.

The contact form opens an email draft. There is no backend email delivery service.

## Update the hosted site
Commit changes and push the production branch. Once linked, Vercel builds subsequent pushes automatically.

References: [Vercel Git deployments](https://vercel.com/docs/deployments/overview), [supported Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
