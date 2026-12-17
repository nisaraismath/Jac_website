# Deploy JAC: React on Vercel, API on Render

## 1. Deploy the API to Render

Create a Render Blueprint from the repository root using `render.yaml`, or create a Web Service manually with:

- Root directory: `Server`
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health check path: `/api/health`

Configure these Render environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection URL for the `jac_leads` database |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM` | Sender name/address on a verified Resend domain |
| `RESEND_WEBHOOK_SECRET` | Signing secret for the Resend inbound webhook |
| `APP_PUBLIC_URL` | Vercel site origin, e.g. `https://your-site.vercel.app` |
| `CLIENT_ORIGIN` | Exact Vercel origin, e.g. `https://your-site.vercel.app` (no trailing slash); comma-separate any additional custom or preview origins |
| `DASHBOARD_API_KEY` | Long random dashboard access key |
| `PGSSL` | Optional; set to `true` only if your PostgreSQL provider requires SSL |

Sequelize creates the application tables on startup. The PostgreSQL user must be allowed to create tables and indexes.

## 2. Deploy the client to Vercel

Create a Vercel project from the same repository and set its Root Directory to `Client`. Use the Vite framework preset, build command `npm run build`, and output directory `dist`.

Set this Vercel environment variable for Production (and Preview if you use preview deployments):

```env
VITE_API_URL=https://your-render-service.onrender.com
```

Use the Render service's actual origin with no trailing slash. `VITE_API_URL` is embedded in the browser bundle, so it must only contain the public API origin, never a secret. Redeploy Vercel after changing it. `Client/vercel.json` makes direct visits to `/dashboard` load the React SPA.

## 3. Configure inbound email replies

In Resend, add an `email.received` webhook pointing to:

```text
https://your-render-service.onrender.com/api/webhooks/resend
```

Copy that webhook's signing secret to `RESEND_WEBHOOK_SECRET` on Render. Ensure the sending/reply address is configured to receive replies through Resend.

## Local development

Leave `VITE_API_URL` empty or unset. Vite proxies `/api` to `http://localhost:4000`. Start the API from `Server` (`npm run dev`) and the client from `Client` (`npm run dev`).
