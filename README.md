# Per My Last Email

A text-adventure coding game set in corporate America. Drink coffee to fill your
caffeine timer, solve a coding ticket before you crash, earn swag, get promoted,
unlock better coffee and harder problems.

## Run it

```sh
cd client
npm install
npm run dev     # play at http://localhost:5173
npm test        # game-logic tests
```

## Layout

- `client/` – React + TypeScript + Vite game (Tailwind, Zustand, CodeMirror)
  - `src/game/config.ts` – the rules: ranks, swag thresholds, drinks, timers
  - `src/game/problems.json` – tickets (problems) and their tests; edit this to add or change problems
  - `src/game/problems.ts` – problem types and how a ticket is picked
  - `src/game/runner*.ts` – runs player code in a Web Worker with a time limit
  - `src/game/store.ts` – game state, saved in the browser
- `server/` – (coming) Express + PostgreSQL/Prisma, Google & LinkedIn login,
  Judge0 for server-side checking

## Roadmap

### Milestone 1 – game loop (no login)
- [x] Define ranks, swag thresholds, drinks, timer length and the crash rule
- [x] Set up React client
- [ ] Set up Express + PostgreSQL + Prisma
- [ ] Pick ~15 Exercism exercises, assign difficulty, add starter code, write the import script
- [x] Coffee station, timer and code editor screens (first pass)
- [ ] Connect Judge0 and run submissions against the tests (browser Web Worker for now)

### Accounts and scoring
- [ ] Database tables: users, problems, submissions, scores
- [ ] Google and LinkedIn (OpenID Connect) login
- [ ] Server-side timers, swag and promotions
- [ ] Rate-limit submissions

### Recruiter features
- [ ] Leaderboard and player profiles
- [ ] Recruiter opt-in (off by default) and optional LinkedIn URL

### Launch
- [ ] Privacy policy, account deletion, Exercism MIT notice on a credits page
- [ ] Test login, scoring, promotions, private-profile hiding
- [ ] Deploy with HTTPS, secrets out of code, database backups
- [ ] Playtest and tune timer and difficulty
