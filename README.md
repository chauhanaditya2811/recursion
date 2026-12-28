# RECURSION ’27 × LUNOVA

Festival website and registration preview for Pondicherry University’s proposed February 2027 festival. It uses Next.js App Router, React, TypeScript, PostgreSQL and locally bundled fonts.

## Run locally

Use Node.js 22 or newer, install dependencies with `npm ci`, then run `npm run dev`. Open the local address printed in the terminal. Use `npm run build` and `npm start` to test the production version.

Run these commands from the repository root. You can also run `npm run dev` inside either `frontend/` or `backend/`. Both commands start the same Next.js app because its API routes use the handlers in `backend/`; do not start both at once. The two npm workspaces share one lockfile.

## Project structure

```text
frontend/                  Next.js application
  src/app/                 Pages and same-origin API entry points
  src/components/          Shared navigation and footer
  src/screens/             Home, events, registration, application, admin and pass UI
  src/services/            Browser-only registration helpers
  src/styles/              Shared theme and layout
  public/art/              Festival artwork
backend/                   Registration backend
  src/config/              PostgreSQL connection pool
  src/controllers/         Application, admin, fee and payment HTTP handlers
  src/services/            Review, Razorpay, pass and database operations
  src/validators/          Registration payload validation
  domain/                  Event catalogue, types and entry rules shared with frontend
  db/migrations/           PostgreSQL schema
  scripts/migrate.mjs      Migration runner
```

## Maintaining the demo

Use the latest proposal, `recursion 27.pdf`, for event names, participation rules and proposed dates. The committee page follows the dedicated organising directory. Edit an event in `backend/domain/data` to update its catalogue entry, detail view and registration rules together. Update festival highlights in `frontend/src/screens/home/spotlights.ts`.

The form and API share eligibility rules in `backend/domain/registration-rules.ts`. A student submits an application first and receives a private status link. An admin reviews it; approval unlocks payment on that link. A pass is issued only after a captured payment is verified.

## Connect to local PostgreSQL

1. Create a local PostgreSQL database and a login that owns it, or use an existing dedicated database and login. Check the port in pgAdmin if you have more than one PostgreSQL instance.
2. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL` using your database, login and port. Percent-encode reserved characters in the username or password when using a connection URL.
3. Run `npm run db:migrate` from the project directory. The migration runs in a transaction and records its version so it can be rerun safely.
4. Keep `REGISTRATION_ENABLED=false` to preview the form without submitting it. Set it to `true` when the database is ready for applications. Pondicherry University students choose a sport and provide register numbers for all participants. Visiting students do not choose events during registration; one fixed fee covers all technical and non-technical events.

Set long random `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` values in the Git-ignored `backend/.env`, then sign in at `http://127.0.0.1:3000/admin/login` (or the port printed by Next.js). The dashboard has a review queue, application details, payment states and fee editor. Admin actions require a signed session cookie. For a Pondicherry University application, the reviewer must check the lead and every teammate’s register number against an official university record or ID before approving. The current system records the reviewer’s confirmation; it does not query an official student roster or SSO service.

## Razorpay Test Mode setup

1. In the Razorpay Dashboard, create **Test Mode** API keys. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to the Git-ignored `backend/.env`. Only `rzp_test_` keys are accepted by this setup. Never put the secret in a frontend variable.
2. For a local Checkout test, the Test Mode key ID and API secret are enough: the server verifies the Checkout signature and fetches the captured payment directly. Before deploying a public registration site, create a separate webhook secret in Razorpay, add it as `RAZORPAY_WEBHOOK_SECRET` in `backend/.env`, and subscribe the Test Mode webhook to `payment.captured` at `https://YOUR_PUBLIC_HOST/api/payments/webhook`. Razorpay cannot send webhooks to localhost directly.
3. In Razorpay, enable automatic payment capture. Set a positive sports fee and fixed outside-student fee in `/admin/fees`. Generate a random 32-byte hex value for `PASS_TOKEN_SECRET` in `backend/.env`; keep the same value after deployment or existing pass links will stop working. Then set `REGISTRATION_ENABLED=true` and `PAYMENTS_ENABLED=true`. Restart the Next.js server after editing environment variables.
4. Run `npm run db:migrate` and, if you had paid registrations before pass support was added, `npm run passes:backfill`. Use a Razorpay Test Mode payment to verify checkout, the captured status, pass page and QR verification. No live payments are enabled by this setup.

The student submits to `POST /api/applications`. The registration is stored as `submitted` and `unpaid`; the response contains a private `/application/[token]` status link. An authenticated admin approves or rejects it in the dashboard. Only an approved application can request `POST /api/payments/orders` using its private token and displayed fee. The backend checks the current fee in PostgreSQL before creating a Razorpay order. Checkout returns a signature to `POST /api/payments/verify`; the backend verifies it against the stored order ID and fetches the payment from Razorpay. It marks the registration paid only for a captured payment with the matching order, amount and INR currency. The signed `POST /api/payments/webhook` also records captured payments and handles duplicate deliveries. A closed checkout can retry its existing unpaid order. Payment requests made before approval are rejected.

If an organiser changes a fee while an unpaid order exists, that order is blocked for review; handle it in Razorpay before asking the student to retry. Keep automatic capture and the public webhook configured before accepting payments. Outside passes have no event ID. Events with pending participation rules remain closed.

Students must save their private application link and revisit it to see the decision and pay. Automatic email notifications and link recovery are not configured yet. Run `npm run smoke:review` against a running local production preview to check the review gate without creating a Razorpay order.

## Event passes

Captured payments issue exactly one pass per registration in the same database transaction. Checkout verification returns a private `/pass/[token]` link; the success screen opens it. The pass page shows a Lunova themed ticket, a QR code and a **Print / save as PDF** action. The QR opens `/verify-pass/[token]`, which reads the current paid and revocation status from PostgreSQL. The display and scan tokens are different, and only their hashes are stored. Set `SITE_URL` to the public HTTPS origin in production so printed QR codes point to the correct site.

Outside students receive one individual Fest Pass for technical and non-technical events, excluding sports. Pondicherry University students receive a Sports Pass for their selected event; team registrations show the captain and named roster. Test Mode passes are visibly marked **preview only** and must not be used for actual admission. The verification page is read only: attendance check-in, staff authentication, email delivery and self-service pass recovery need separate setup before the live event. Keep pass links private; whoever has the display link can view that pass.
