# React FoodOrder

A React/Vite food-ordering demo deployed as **one Vercel project**: the static
frontend plus same-origin serverless API routes. No separate backend host and
no `localhost` URLs in the production bundle.

## Production architecture (Vercel)

| Route | Implementation |
| --- | --- |
| `/` | Vite build output (`dist/`) |
| `GET /api/meals` | `api/meals.js`, serving `backend/data/available-meals.json` |
| `POST /api/orders` | `api/orders.js`, same validation rules/messages as the Express backend |
| `GET /images/<name>.jpg` | Rewrite to `api/images/[name].js`, which reads the already-tracked files in `backend/public/images/` (bundled via `functions.includeFiles` in `vercel.json`, so no binary files need to be copied into `public/`) |

### Important demo limitations

- **Orders are not persisted in production.** There is no database attached
  to the Vercel project, so `POST /api/orders` validates the order and
  returns `201 { message: "Order created!", id, storage: "ephemeral" }`
  without storing it. Attach a real database before treating this as an
  ordering system.
- **Rate limiting is best-effort per serverless instance** (300 requests /
  15 min general, 30 orders / 15 min, mirroring the Express backend). Warm
  instances enforce it; parallel cold instances each have their own counter.
  Use Vercel Firewall or a shared store for a hard global limit.

## Vercel project settings

- Framework preset: **Vite** (also declared in `vercel.json`)
- Root directory: `./`
- Build command: `npm run build`
- Output directory: `dist`
- Install command: default (`npm install`)
- Node.js: 22.x or 24.x (`engines` requires `^22.13.0 || >=24`)
- Environment variables: none required

## Local development

The Express backend in `backend/` is kept for local development. The Vite dev
server proxies `/api/*` and `/images/*` to it, so the same relative URLs work
locally and in production:

```bash
# terminal 1 — API on http://localhost:3000
cd backend && npm install && npm start

# terminal 2 — frontend
npm install && npm run dev
```

Locally, orders are appended to `backend/data/orders.json` by the Express
backend. That file is not used by the Vercel deployment.
