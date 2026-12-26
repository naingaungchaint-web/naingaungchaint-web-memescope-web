# MemeScope AI V3

Solana token scanner. React, TypeScript and Vite, hosted as a static site on Cloudflare.

Market data comes from the DexScreener API through the Worker set in `src/api.ts`.

Cloudflare build settings:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
