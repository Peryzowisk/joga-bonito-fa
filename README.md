# Joga Bonito FA — 7v7 manager

A static club manager with Firebase Realtime Database and email/password authentication, schedules, standings, player stats, RSVP tracking and a tactical board.

## Development

Requires Node.js 20+ and npm. Run:

```sh
npm install
npm test
npm run build:css
python3 -m http.server 8000
```

Open http://localhost:8000. Serve via HTTP rather than opening index.html as a file (the browser loads ES modules). The Firebase browser SDK is loaded from Google's CDN. The checked-in, minified Tailwind 3.4.17 stylesheet is rebuilt from src/input.css, index.html and src/*.js; no Tailwind Play CDN is used. The repository remains deployable as a static site without a server-side build.

| File | Responsibility |
| --- | --- |
| index.html | Static interface and controls |
| src/app.js | Application state, auth coordination, tactical board interaction and persistence |
| src/firebase.js | Firebase SDK, authentication, subscriptions and write primitives |
| src/model.js | Match/player normalization, four-state availability, default lineups and pitch geometry |
| src/standings.js | Pure standings calculation |
| src/schedule-view.js | Fixture rendering and date parsing |
| src/rsvp-view.js | Shared RSVP rendering logic for dashboard and hub |
| src/seed.js | Built-in initial fixture and roster data |
| test/ | Node test runner regression coverage |

## Firebase rollout (required before merging/deploying)

All paths below are relative to `jogaBonitoFA/`. The existing production rules are not present in this repository. Back up data and current rules; review and merge **firebase-rules-fragment.json** into the existing rules under `rules/jogaBonitoFA`, preserving legacy read rules and user mappings. Do not deploy the fragment as the entire rules file. Check for ancestor grants (Realtime Database permissions cascade; a broad parent read/write can override a restrictive child rule). Restrict draft reads to the coach and validate own-player RSVP writes. Test against a staging Firebase project/emulator before production.

- `matchesById/{matchId}`: full match record including immutable ID, week, slot, teams, date and scores. Each score input changes only its field through a transaction scoped to this record.
- `playersById/{playerId}`: granular player records; legacy IDs remain valid for user mappings and stats.
- `rsvpsByMatch/{matchId}/{playerId}`: values `going` (Confirmed), `maybe`, `no` (Unavailable) or `unanswered` (No Response). Missing responses count as No Response. Explicit unanswered overrides a legacy response.
- `lineupDrafts/{matchId}`: coach-only saved lineup with formation, orientation, starters and bench.
- `publishedLineups/{matchId}`: public published snapshot, atomically updated with its draft upon Publish. Publish is allowed by the UI only when seven starters are confirmed. Save permits incomplete drafts. Later RSVP changes still affect confirmed counts.
- `matchPlayerStats/{week}`: existing stats schema retained; saves are now scoped to one week.

### Compatibility and rescheduling

The app reads legacy `scheduleData`, `players` and `rsvps` as a read-only baseline and overlays the new ID-keyed records. Existing seeded fixtures have explicit IDs. Legacy matches without IDs are assigned an initial ID of `winter26-w{originalWeek}-s{originalSlot}`. Legacy RSVP week keys are mapped against the original seeded Joga Bonito fixtures, not the current schedule. Before rollout, verify that the legacy schedule still matches these original fixtures, especially any previously rescheduled games; manually map ambiguous historical responses rather than assuming them.

Freeze legacy writes at cutover and remove the old client from service. Do not reorder/reschedule the **legacy** array in Firebase. To reschedule after cutover, copy the full original match record into matchesById, preserve its ID and change week, date, time, slot as needed. Newly created matches should have a new immutable unique ID. Do not reuse IDs. Backfill new records if retiring the legacy baseline; keep existing player IDs. No production migration, rules deployment, or data changes are performed by this PR.

### Verification checklist

- Guest and linked player see only published lineups; coach sees and can save drafts.
- Coach changes formation and orientation, saves, reloads, switches match and confirms each match retains its own lineup.
- Swap Sides preserves starter ordering, including goalkeeper. Undo and redo also restore formation/orientation.
- Confirmed-only counts agree across dashboard, hub and tactics; missing responses display No Response.
- Two coach sessions edit different scores and different players: neither change overwrites the other.
- A player cannot write another player's RSVP, and unauthorized users cannot save or publish a lineup.
- Verify legacy responses and scores before/after migration and after rescheduling.
