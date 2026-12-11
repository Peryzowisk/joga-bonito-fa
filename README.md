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
| src/rsvp-view.js | RSVP hub rendering |
| src/matchday.js | Matchday fixture selection and dashboard |
| src/analytics.js / analytics-view.js | Analytics calculations and presentation |
| src/lineup-export.js | Local PNG lineup export |
| src/seed.js | Built-in initial fixture and roster data |
| test/ | Node test runner regression coverage |

## Firebase rollout (required before merging/deploying)

All paths below are relative to `jogaBonitoFA/`. The existing production rules are not present in this repository. Back up data and current rules; review and merge **firebase-rules-fragment.json** into the existing rules under `rules/jogaBonitoFA`, preserving legacy read rules and user mappings. Do not deploy the fragment as the entire rules file. Check for ancestor grants (Realtime Database permissions cascade; a broad parent read/write can override a restrictive child rule). Restrict draft reads to the coach and validate own-player RSVP writes. Test against a staging Firebase project/emulator before production.

- `matchesById/{matchId}`: full match record including immutable ID, week, slot, teams, date and scores. Each score input changes only its field through a transaction scoped to this record.
- `playersById/{playerId}`: granular player records; legacy IDs remain valid for user mappings and stats.
- `rsvpsByMatch/{matchId}/{playerId}`: values `going` (Confirmed), `maybe`, `no` (Unavailable) or `unanswered` (No Response). Missing responses count as No Response. Explicit unanswered overrides a legacy response.
- `lineupDrafts/{matchId}`: coach-only saved lineup with formation, orientation, starters and bench.
- `publishedLineups/{matchId}`: public published snapshot, atomically updated with its draft upon Publish. Publish is allowed by the UI only when seven starters are confirmed. Save permits incomplete drafts. Later RSVP changes still affect confirmed counts.
- `matchPlayerStats/{week}`: legacy statistics baseline (read-only after cutover); new stats are stored by immutable match ID.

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

## Matchday, tactics and analytics

Matchday is the default landing page. It selects the next fixture (or the last fixture after the season) and lets you switch to any Joga Bonito fixture. The dashboard shows the four RSVP groups and the saved coach lineup or public published lineup; unsaved suggestions are not presented as selections. The tactics board marks goalkeeper slots separately and lists unavailable players outside the bench pool. **Export PNG** creates a 1080 × 1350 image locally in the browser with fixture, formation, pitch orientation and role labels; drafts and suggestions are visibly labelled.

The Analytics tab uses entered past fixture results (not official verification) for team clean sheets, last-five form and opponent results. The coach logs actual participation in the match statistics modal: Played, Attended but did not play, Absent, or Not recorded. RSVP confirmation alone never records an appearance or attendance. Rates divide goals/assists recorded in explicitly played matches by the number of those appearances; older totals without appearances remain visible, but are not included in these rates. Unknown records are not treated as zero attendance.

The new path `matchStatsById/{matchId}/{playerId}` stores goals, assists and participation. Individual changed fields are written atomically and overlay the legacy `matchPlayerStats/{week}` values using the original fixture mapping. The updated Firebase rules fragment includes this path, so apply the same staging/rollout checklist before deployment. Do not use the old client to change the legacy stats at cutover. Playoff projections and qualification highlighting are disabled because neither qualification rules nor official league results have been independently verified.

Additional verification: on a staging match, mark one person Played and another Attended but did not play, check known/unknown counts and per-appearance rates, reschedule the fixture and confirm stats stay attached to the match ID. Export a published and a draft lineup and inspect the PNG labels and goalkeeper marker. Verify the landing page on a phone and desktop.

### Repeatable integration verification

With Node.js 22+, Java 21, and Chromium installed:

```sh
npm ci --ignore-scripts
npx playwright-core install chromium
npm test
npm run build:css
npm run test:integration
```

The integration command starts an isolated `demo-joga-bonito` Firebase Auth/Realtime Database emulator, loads synthetic records, tests permissions and concurrent writes, then exercises actual Chromium desktop and mobile views. Set `BROWSER_EXECUTABLE` to an installed Chromium browser if desired. The browser test checks save/publish/reload, match identity, participation, own-player RSVP access, layout overflow and exported PNG dimensions. Screenshots and exports are written to `verification/artifacts/` (ignored by Git). The localhost-only `?emulator=1` option is used for these tests; it never targets the production project.

`verification/database.rules.json` combines the existing legacy rules and the new additive rule fragment for testing. The production transition initially keeps the previous rules intact, avoiding an outage while the new client rolls out. Once the new client is deployed, disable legacy write access as part of cutover so older clients cannot change the migration baseline. Do not deploy the verification emulator configuration directly to production.
