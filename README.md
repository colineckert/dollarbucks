# Dollarbucks 💵

A chore tracker for kids. Pick an avatar, choose up to 5 chores for the week,
and tap them done each day — every completed chore earns 1 **Dollarbuck**
(max 5/day), with confetti. At the end of the week, cash in your Dollarbucks
and pick a prize at the store (that part happens in real life).

Built with Expo / React Native. Runs on iOS, Android, and the web.

## How it works

- **Kid select** — each kid gets a profile with an emoji avatar.
- **Pick chores** — up to 5 from a catalog of 14. The first confirm of the
  week becomes the week's default list; it can be tweaked any day.
- **Today** — tap a chore to complete it (tap again to undo). The Dollarbucks
  bar fills 20% per chore. Confetti on every completion.
- **Week** — daily breakdown, weekly total, a two-tap **Cash In** button, and
  history of past weeks. Weeks start Monday and roll over automatically.

## Storage

One repository interface ([src/data/types.ts](src/data/types.ts)) with two drivers,
selected automatically by platform:

- **iOS/Android** — SQLite via `expo-sqlite` ([src/data/driver.ts](src/data/driver.ts))
- **Web** — a JSON document in `localStorage` ([src/data/driver.web.ts](src/data/driver.web.ts)),
  so the app works on static hosting

Data is per-device; there is no server.

## Develop

```bash
npm install
npm run web      # web dev server
npm run ios      # iOS simulator / Expo Go
npm test         # unit tests (date + bucks math)
npm run lint
```

## Deploy to Vercel

[vercel.json](vercel.json) holds the build command, output directory, and an
SPA rewrite so deep links like `/kid/abc` resolve.

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) (framework preset: **Other**).
3. Every push to the default branch deploys automatically.

The app is served at **dollarbucks.colineckert.dev**: in the Vercel project,
Settings → Domains → add `dollarbucks.colineckert.dev` (DNS is handled
automatically since the domain is in the same Vercel account).
