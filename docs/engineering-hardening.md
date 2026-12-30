# Engineering hardening notes

## Calendar and timetable

The overview uses the browser's local calendar date and builds a Monday-to-Sunday week without converting local dates through UTC. Its weekly schedule reads the same `daylia.orbit.timetable` key used by the Student Toolkit. Class times are interpreted as 24-hour local clock strings (`HH:mm`).

## Backup and restore

Daylia exports version 2 JSON backups. Imports are limited to 10 MiB and validate the required collections, record shapes, profile fields, theme, font, reminder preferences and date keys before updating application state. A rejected file leaves the current React state unchanged and displays a clear error.

Backups are local files. They are not encrypted and should be stored somewhere private. Daylia does not provide cloud sync or account-based recovery.

## Browser storage

App data is stored in the current browser profile using localStorage. Persistence is best-effort: browser privacy settings, storage quotas or user-cleared site data can prevent writes. The app now surfaces a warning when a write fails. Export a backup regularly if the data matters.

## Offline behaviour

The service worker caches the app shell and same-origin successful GET responses. Cache writes are best-effort so storage pressure does not turn a successful network response into a failed page load. First-time loading still requires a network connection, and external fonts may fall back to system fonts offline.

## Verification

Run:

- `npm run typecheck` for TypeScript checks.
- `npm test` for calendar and timetable utility tests.
- `npm run build` for the production build.

Manual checks still required on real mobile browsers: install/update behaviour, offline first-load versus repeat-load, localStorage quota handling, and backup import/export using representative user data.
