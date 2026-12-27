# MemeScope AI V3 — application

React, TypeScript and Vite application, deployed through Cloudflare Workers.

See the [repository README](../README.md) for the live demo, data pipeline, features, reproducible tests and portfolio framing.

- Primary frontend: `src/`.
- Worker routes: `worker/index.js` (root copy must remain synchronized).
- Market API base: `src/api.ts`.

Build settings:
- Install: `npm ci`
- Tests: `npm test`
- Build: `npm run build`
- Deploy command: `npx wrangler deploy`

Use the correct Cloudflare build root and existing service configuration; do not deploy directly to production before preview verification.
