# JAC lead email workflow

## Backend structure

`src/` follows a model/controller/router/service structure (`model` is the usual backend term; “modal” normally refers to a dialog UI):

```text
src/
  controllers/     HTTP request and response handlers
  models/          Sequelize lead, activity, and inbound-event models
  routes/          API endpoint definitions
  services/        Lead workflow, Resend email/webhooks, dashboard and follow-up worker
  middleware/      Dashboard API-key authentication
  errors/          Shared HTTP error type
  app.ts           Express middleware and route wiring
  db.ts            Sequelize PostgreSQL connection and model synchronization
  env.ts           Loads Server/.env from any launch directory
  index.ts         Server startup
```

## Configure

1. Create a PostgreSQL database. Sequelize synchronizes the defined models at startup and creates any missing tables; the configured database user must have permission to create tables and indexes.
2. Copy `.env.example` to `.env`, replace the sample PostgreSQL URL with your actual database credentials, then set a Resend API key, a verified sender domain, the Resend webhook signing secret, a public application URL, and a long dashboard API key. The server loads `Server/.env` regardless of its launch directory and exits with a configuration message if the database password is missing.
3. Run both apps: from `Server`, run `npm install` and `npm run dev`; from `Client`, run `npm install` and `npm run dev`. The Vite config proxies `/api` to `http://localhost:4000` by default, so leave `VITE_API_URL` blank for local development. For a separately hosted API, set `VITE_API_URL` to the Express server origin and set `CLIENT_ORIGIN` on the server to the client origin.
4. In Resend, configure an inbound receiving address and an `email.received` webhook at `https://<public-server>/api/webhooks/resend`.
5. Open `/dashboard` in the client and enter `DASHBOARD_API_KEY` to view lead activity.

Lead records and follow-up due times are stored in PostgreSQL through Sequelize models; the `pg` package is only the Sequelize PostgreSQL dialect driver. The worker claims due rows transactionally with row locks and recovers stale claims after a process interruption. Replies are matched to the sender email and cancel any pending follow-up. The brochure is linked in the initial email at `/jac-brochure.html`; the “Book a Consultation” CTA opens `/book-consultation.html`.

This service does not send email until the Resend and database environment variables are configured. Keep credentials server-side.
