---
name: tmal-update
description: Make a routine TMAL site change (pause or resume Saturday races, set the race start time, add a race result, list a published map, change the Discord invite), then check, commit and publish it.
disable-model-invocation: true
argument-hint: "e.g. resume races at 19:00 UTC | add result 2026-12-12 PlayerName | add map Name by Author https://trackmania.exchange/..."
---

# TMAL routine update

Request: $ARGUMENTS

Read `CLAUDE.md` first. Then make only the change asked for:

| Change | Where |
|---|---|
| Pause races | `src/_data/site.js`: `race.status: "paused"` |
| Resume races | `src/_data/site.js`: `race.status: "active"`. If a time is given, set `race.startUtc` as `"HH:MM"` in UTC (convert from the time zone the user names; ask if none is named) |
| Add a race result | `src/_data/results.json`: append `{ "date": "YYYY-MM-DD", "winner": "Name" }` |
| List a map | `src/_data/maps.json`: append `{ "name", "author", "url" }` (url must be https) |
| Change the Discord invite | `src/_data/site.js`: `discordInvite` and `discordInviteCode`, then run `npm run check:invite` |
| Change copy | `src/_data/i18n/en.json` and `ar.json`, same keys in both |

Rules:
- Never invent players, winners, results or maps. If a detail is missing, ask.
- Arabic strings: wrap Latin names in U+2066 ... U+2069. No em dashes.
- If race status changes, update the "Open items" line in `CLAUDE.md`.

Then:
1. Run `npm run ci`. It must pass. If a test fails, fix the cause, not the test.
2. Show the user a one-line summary of what changed and ask before pushing.
3. On a yes: commit with a short message and `git push`. GitHub Actions publishes the site in about two minutes.
