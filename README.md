# Joga Bonito FA — 7v7 Manager

A static GitHub Pages team dashboard with Firebase Authentication and Firebase Realtime Database for team and league data.

## Phase 1 — data integrity

- Standings and recent form include only nonnegative, whole-number final scores for matches dated today or earlier.
- A completed score may not be entered for a future fixture. Scores may be cleared by clearing both inputs.
- Unanswered RSVPs are **not confirmed**. Dashboard and Hub display separate confirmed and unanswered counts.
- The default tactics lineup auto-fills from confirmed players only. The coach can still change the lineup manually.
- The fallback roster no longer contains five duplicate demonstration player entries.
- The 12 future scores embedded in the fallback schedule were cleared. **This does not delete or rewrite existing Firebase data.**
- A shared validation module (`core.js`) detects duplicate match assignments, duplicate slots, invalid dates, invalid scores, contradictory byes, and future-dated results.

**Important:** Standings are still based on whichever schedule records the Firebase connection provides. A score recorded for a future match is ignored by the table, but it remains in Firebase until the coach corrects it. All original scores and player profiles in Firebase are preserved.

## Regression tests

With Node.js 22 or later:

```sh
node --test tests/data-integrity.test.cjs
```

GitHub Actions also runs these tests when relevant commits or pull requests are made.

## Deployment

Serve `index.html` from GitHub Pages. The page imports `core.js` from the same repository, so keep both files in the published root.

## Security note

Firebase client configuration is public by design. Actual permissions must be enforced by Firebase Realtime Database Security Rules. These rules are not included in this repository and must be audited separately. This Phase 1 change does not alter Firebase permissions.

## Remaining work

- Verify production Firebase security rules (Phase 2).
- Switch broad `set()` writes to per-record updates to reduce concurrent-edit collisions.
- Persist tactical lineups; improve their handling of RSVP changes.
- Confirm official season format, playoff qualification and game results.
