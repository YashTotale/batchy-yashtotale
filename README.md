# Batchy

Batchy is a small batch-record app for Riverside Foods. Operators run production batches as a series of steps, such as Cook and Cold hold. Each step has a temperature spec, and a sensor records the temperature throughout. QA reviews every finished batch before it's released.

## Run it

You need Node 22.13 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:5173 (if that port is taken, Vite picks the next free one and prints it). The API runs on http://localhost:3001; Vite proxies `/api` to it.

The database is a SQLite file at `data/batchy.db`, created from `seed/` on first start. `npm run db:reset` re-creates it.

## Check it

```sh
npm run check   # typecheck, tests, build: the same as CI
npm test        # tests only
```

## How it fits together

| Path | What's there |
| --- | --- |
| `src/shared/` | Types and plant settings used by both the API and the web app |
| `src/server/db/` | Schema, seeding and queries (`node:sqlite`) |
| `src/server/routes/` | Express routes under `/api` |
| `src/server/sensors/` | Sensor reading conversion |
| `src/web/` | React app: pages, data hooks (TanStack Query), formatting helpers |
| `seed/` | Sensors, batches and raw readings loaded into a new database |

## Domain notes

- **Sensors** are 4–20 mA temperature transmitters. A reading's current maps linearly onto the sensor's span: 4 mA is the bottom of the span and 20 mA is the top.
- **Readings** arrive from a gateway on the plant floor about every 30 seconds and are stored exactly as received.
- **Times** are stored in UTC. People at the plant work in plant-local time (`src/shared/plant.ts`), so the UI shows that.

## Shipping

Open a PR against `main`. CI (`.github/workflows/ci.yml`) runs typecheck, tests and build. Once a change is merged and CI passes on `main`, `deploy.yml` deploys it to the preview environment.
