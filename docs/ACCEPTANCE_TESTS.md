# Acceptance checklist

## Database structure and sample data
- [ ] Exactly seven domain tables exist; no auth/profile/session table exists.
- [ ] Each of the seven tables starts with exactly five sample rows.
- [ ] Field names, types, lengths, precision, defaults, and checks match `docs/PROJECT_SPEC.md`.
- [ ] `POWER_GRID_FEED.array_id` is NOT NULL, FK, and UNIQUE.
- [ ] Seed data maps arrays 7201–7205 to the five feeds with no duplicate array mapping.
- [ ] All feeds reference existing substations.
- [ ] Every panel, inverter, and energy reading references an existing array.
- [ ] Every maintenance record references a valid feed through `feed_id`.
- [ ] Cost/output/energy/irradiance and status/voltage constraints behave as expected.
- [ ] Deleting a referenced parent is rejected clearly rather than silently deleting children.

## Authentication
- [ ] Correct configured admin credentials work.
- [ ] Incorrect credentials fail with a generic error.
- [ ] Logged-out users cannot read or mutate protected API resources.
- [ ] Logout invalidates the session.
- [ ] No auth, admin, profile, or session table is created.
- [ ] `.env` is not committed; actual passwords/hashes/secrets are not exposed in source or browser responses.

## CRUD for each of the seven entities
- [ ] List and detail reads work.
- [ ] Create persists in MySQL.
- [ ] Update persists in MySQL.
- [ ] Delete works for unreferenced rows and shows a clear conflict for referenced parents.
- [ ] Invalid values and foreign keys are rejected on the server.
- [ ] Changes survive page refresh.

## UI
- [ ] Login, logout, dashboard, and read-only administrator profile work.
- [ ] All seven CRUD pages exist.
- [ ] Dashboard figures and recent rows come from API/MySQL.
- [ ] FK selectors use data from the relevant APIs.
- [ ] Loading, empty, success, and error states are understandable.
- [ ] Layout works on desktop and narrow screens.
- [ ] No known browser-console errors or broken network requests remain in the tested flows.

## Delivery
- [ ] App runs at `http://localhost:3000`.
- [ ] README explains database setup/import, local environment variables, run/stop commands, and troubleshooting.
- [ ] Final QA report clearly separates tests run from tests not run.
