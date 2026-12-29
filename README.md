# Framefy

Movie discovery app (portfolio) inspired by Netflix / Letterboxd, powered by **TMDB**. Built with a cinematic UI, fast navigation, and personalization features without requiring login.

## Features

- **Home** with hero + curated carousels (Trending, Top Rated, Upcoming, Now Playing)
- **Movie details** with cast and recommendations
- **Trailers** on the movie page, the home highlights and the roulette, in Portuguese when there is one (dubbed first), otherwise in the original language
- **Search** with autocomplete + **infinite scroll**
- **Explore** with genres + filters + infinite scroll, in two tabs: movies already released in Brazil and upcoming premieres
- **Mood recommendations** (`/mood`) based on curated Discover presets
- **Where to watch** in Brazil for each movie, plus an Explore filter for the streaming services you subscribe to
- **Roulette** (`/roulette`) that picks a movie from your watchlist, with runtime, mood and streaming filters
- **Diary** (`/diary`) with the date, your rating in half stars and a note for every movie you watch
- **Favorites** and **Watchlist** persisted on-device (Zustand + localStorage)
- **Your data** (`/data`) with a JSON backup you can download and restore on any device; restoring adds to what is already saved
- **Installable app (PWA)** that opens without internet, with the diary and your lists
- **Light/Dark/System** theme support

## Tech stack

- Vite + React + TypeScript
- TailwindCSS + shadcn-style components
- React Router
- React Query
- Axios
- Zustand
- Framer Motion
- Vitest + jsdom
- ESLint + Prettier

## Getting started

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```bash
cp .env.example .env
```

Then set **one** of the following:

- `TMDB_READ_TOKEN` (recommended) — TMDB v4 Read Access Token (Bearer)
- `TMDB_API_KEY` — TMDB v3 API Key

These have no `VITE_` prefix on purpose: requests go through `/api/tmdb` (a Vercel Function in production, the Vite proxy in development), so the token stays on the server and never ships in the browser bundle.

Run the app:

```bash
npm run dev
```

## Deploying to Vercel

1. Add `TMDB_READ_TOKEN` (or `TMDB_API_KEY`) under **Settings → Environment Variables**.
2. Redeploy. Variables only reach deployments created after they were added.

`vercel.json` sends every `/api/tmdb/*` request to `api/tmdb.ts` and serves `index.html` for all other routes, so links such as `/movie/550` can be opened directly.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run format:check
npm test
npm run test:watch
```

`npm run lint` fails on warnings too, and `npm run format:check` on files Prettier would change (`npm run format` fixes them).

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs `npm run lint`, `npm run format:check`, `npm test` and `npm run build` on Node 26 for every pull request and every push to `main`.

## Tests

Unit tests use Vitest. `npm test` runs them once, `npm run test:watch` again on every change.

- A test sits next to the file it covers, as `name.test.ts` (`.test.tsx` for components and hooks). The tests of `api/` and `plugins/` are in `test/`, because Vercel deploys every file in `api/` as a function.
- Tests run in Node. A file that needs the browser (DOM, `localStorage`, events) starts with `// @vitest-environment jsdom`.
- Tests always run in Brazil's time zone (set in `vite.config.ts`), so a date read as UTC, which is the day before there, fails them on any machine.
- `src/test/fixtures.ts` has sample movies and diary entries to build test data from.
- `src/test/render.tsx` renders a component inside the site's own providers and a router, and has helpers to click buttons and move fake timers forward.

## Notes

- Favorites, watchlist, diary and your streaming services are stored in **localStorage** (`framefy.favorites`, `framefy.watchlist`, `framefy.diary`, `framefy.providers`).
- Authentication (Supabase) is intentionally **not implemented yet** and can be added later to sync data across devices.
- The service worker (`src/service-worker.js`) is a template: at build time `plugins/serviceWorker.ts` writes `dist/sw.js` with the list of built files and a hash of their contents, so every deploy ships a new worker. It only runs in production builds.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data is provided by JustWatch.
