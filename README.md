# RECURSION ’27 × LUNOVA

Frontend demo for Pondicherry University’s proposed February 2027 festival. It uses Next.js App Router, React, TypeScript, locally bundled fonts and feature-level CSS.

## Run locally

Use Node.js 22 or newer, install dependencies with `npm ci`, then run `npm run dev`. Open the local address printed in the terminal. Use `npm run build` and `npm start` to test the production version.

## Project structure

```text
src/
  app/                   Next.js routes, page titles and shared layout
    events/[eventId]/    Event details, including LUMICODE 24
    organizers/          Committee directory
    register/            Demo registration, optionally with ?event=<id>
    schedule/            Proposed programme
  components/            Shared navigation and footer
  features/
    home/                Festival landing page and lunar viewer
    events/              Catalogue, filters, search and detail views
    program/             Schedule, committee views and directory data
    registration/        Event selection, participant details and review
  data/                  Typed event definitions grouped by category
  middleware/            Frontend registration and eligibility checks
  services/              Catalogue lookup, search and demo registration logic
  types/                 Registration types shared by the form, rules and services
  styles/                Shared theme, fonts and layout
public/art/              Optimised local festival artwork
scripts/prepare-build.mjs  Windows OneDrive compatibility for repeat builds
```

## Maintaining the demo

Use the latest proposal, `recursion 27.pdf`, for event names, participation rules and proposed dates. The committee page follows the dedicated organising directory. Edit an event in `src/data` to update its catalogue entry, detail view and registration rules together. Update festival highlights in `src/features/home/spotlights.ts`.

Registration runs in browser memory. Completing a demo clears the form and shows a sample confirmation. Fees and unconfirmed entry rules stay pending. There is no payment gateway or application database in this version. The middleware folder contains client-side form checks. A production registration service must validate entries on the server.
