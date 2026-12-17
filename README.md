# Kloudspot Crowd Management System

React + TypeScript + Vite + Tailwind CSS implementation based on the supplied Kloudspot assessment brief and Figma screenshots.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal. Use the staging credentials supplied in the assessment email:

- `test@test.com` / `1234567890`
- `dummy@example.com` / `1234567890`

## API integration

The app uses the staging API base URL by default (`https://hiring-dev.internal.kloudspot.com`). It implements:

- `POST /api/auth/login` with `{ email, password }`
- `GET /api/sites` and `GET /api/sites/{id}`-compatible site selection (the app uses the list endpoint)
- `POST /api/analytics/footfall`
- `POST /api/analytics/dwell`
- `POST /api/analytics/occupancy`
- `POST /api/analytics/demographics`
- `POST /api/analytics/entry-exit`
- `GET /api/sim/start` and `GET /api/sim/stop` functions are exposed in `src/lib/api.ts`

Analytics requests send `{ siteId, fromUtc, toUtc }` where the time values are epoch milliseconds. Entry-exit requests additionally send `{ pageSize, pageNumber }`. The UI computes today's UTC epoch-millisecond boundaries from the browser's local day; adjust this to the selected site's timezone if the assessment expects strict site-local day boundaries.

## Socket.IO

The dashboard connects to the configured socket URL using the stored JWT and listens for `live_occupancy` and `alert`. The payload readers accept common field names (`occupancy`, `count`, `liveOccupancy`, `action`, `zoneName`, `zoneId`, `severity`). Confirm the exact Socket.IO namespace, authentication handshake, and event payload contract with the backend team/Swagger because those details were not included in the supplied API schema excerpt.

## Important API contract notes

- No mock analytics or visitor records are used. If an API fails or returns no records, the UI displays an error/empty state.
- The supplied excerpt did not include the exact successful login response schema. Token extraction supports `token`, `accessToken`, `access_token`, `jwt`, and `data.token`; confirm the actual field in the live Swagger response if login succeeds but no token is stored.
- The supplied entry-exit schema did not include a gender/sex field, so the Sex column shows `--` unless the API actually returns one.
- Occupancy and demographics response examples in the excerpt omitted their array item schemas. The charts support common response shapes and field names; inspect the actual response to align any different keys exactly.

## Formatting

Prettier is included. Run `npm run format` to format the source files.
