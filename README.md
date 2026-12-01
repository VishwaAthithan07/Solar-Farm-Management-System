# ☀️ Renewable Solar Farm Management System

<p align="center">
  <strong>A local academic DBMS application for managing solar farm assets, grid connections, maintenance, and energy readings.</strong>
</p>

<p align="center">
  <a href="https://nodejs.org/"><img alt="Node.js" src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white"></a>
  <a href="https://expressjs.com/"><img alt="Express" src="https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white"></a>
  <a href="https://www.mysql.com/"><img alt="MySQL" src="https://img.shields.io/badge/MySQL-8.x-4479A1?logo=mysql&logoColor=white"></a>
  <img alt="Frontend" src="https://img.shields.io/badge/Frontend-Vanilla%20JS-F7DF1E?logo=javascript&logoColor=222222">
  <img alt="License" src="https://img.shields.io/badge/License-ISC-blue.svg">
</p>

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology](#technology)
- [Data model](#data-model)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Run the application](#run-the-application)
- [API overview](#api-overview)
- [Project layout](#project-layout)
- [Tests](#tests)
- [Troubleshooting](#troubleshooting)
- [Security and intended use](#security-and-intended-use)

## Overview

Renewable Solar Farm Management System is a local web application built as an academic database-management project. It provides an administrator dashboard and CRUD screens for seven related solar-farm data entities. The Express server serves the browser interface and JSON API from the same application; MySQL stores the operational records.

The dashboard summarizes database counts, energy production, irradiance, and recent maintenance. Its data is queried through the API rather than embedded as sample dashboard values.

## Features

- Administrator sign-in, sign-out, and a read-only profile configured through environment variables.
- Dashboard with entity totals, recent energy output, production averages, maintenance costs, and recent maintenance records.
- Create, view, update, and delete screens for substations, solar arrays, power-grid feeds, solar panels, inverters, maintenance records, and energy readings.
- Searchable tables, related-record selectors, form validation, confirmation dialogs, loading feedback, and toast messages.
- Server-side validation, parameterized MySQL queries, foreign-key constraints, and centralized API error responses.
- A health endpoint that reports whether the application can connect to MySQL.
- A command-line helper that generates a bcrypt hash for the configured administrator password.
- Responsive interface styled with dark navy, electric blue, silver, and semantic status colors.

## Technology

| Area | Tools |
| --- | --- |
| Server and API | Node.js, Express 4 |
| Database | MySQL 8.x, `mysql2` promise pool |
| Browser UI | HTML5, CSS3, vanilla JavaScript, Fetch API |
| Sign-in | `express-session`, `bcryptjs`, `dotenv` |
| Tests | Node.js built-in test runner (`node:test`) |

## Data model

The schema defines exactly seven domain tables. Authentication and profile details come from local configuration; there is no administrator, user, profile, or session table in MySQL.

```mermaid
erDiagram
    SUBSTATION ||--o{ POWER_GRID_FEED : receives
    SOLAR_ARRAY ||--o| POWER_GRID_FEED : connects
    SOLAR_ARRAY ||--o{ SOLAR_PANEL : contains
    SOLAR_ARRAY ||--o{ INVERTER : uses
    SOLAR_ARRAY ||--o{ ENERGY_READING : records
    POWER_GRID_FEED ||--o{ MAINTENANCE_RECORD : has
```

`POWER_GRID_FEED.array_id` is unique, enforcing at most one feed per array. Maintenance records reference a feed through `feed_id`. Foreign keys use restrictive delete behavior, so a parent record cannot be deleted while dependent records remain.

The SQL seed script inserts five example rows into each of the seven tables. CRUD changes are stored in MySQL and remain after a page refresh.

## Getting started

### Prerequisites

- Node.js and npm. Node.js 18 or newer is recommended for the built-in test runner and Fetch API used by the tests.
- A running MySQL 8.x server and a MySQL client (or a GUI such as MySQL Workbench).

### 1. Install dependencies

From the project folder, run:

```sh
npm install
```

### 2. Create and populate the database

The schema script creates and selects a database named `solar_farm`; the seed script also selects `solar_farm`. Use that database name in the application configuration unless you also update both SQL scripts.

Run the scripts **once, in this order**, against a fresh database. On macOS, Linux, or Git Bash, you can use:

```sh
mysql -u root -p < database/01_schema.sql
mysql -u root -p < database/02_seed_data.sql
```

Enter your MySQL password when prompted. You can also open and run `database/01_schema.sql` and then `database/02_seed_data.sql` in MySQL Workbench. The schema script creates the database, seven tables, keys, and constraints; the seed script inserts the sample data. The table definitions are not written as a reset/migration script, and the seed inserts are not intended to be repeated on top of existing sample rows.

In Windows PowerShell, open each `.sql` file in MySQL Workbench and execute them in the order shown above.

### 3. Configure the local environment

Copy `.env.example` to `.env`, then edit `.env` with your local MySQL credentials and administrator settings.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```sh
cp .env.example .env
```

At minimum, set `DB_USER`, `DB_PASSWORD`, `SESSION_SECRET`, and `ADMIN_PASSWORD_HASH`. Keep `DB_NAME=solar_farm` to match the supplied SQL scripts. The example file documents the other available settings and their defaults.

Generate a bcrypt hash interactively so the password is not echoed in the terminal:

```sh
npm run hash
```

Copy the printed `ADMIN_PASSWORD_HASH=...` line into `.env`. Set `ADMIN_USERNAME`, `ADMIN_DISPLAY_NAME`, and `ADMIN_EMAIL` there if you want values other than the example defaults. The application does not provide a shared default password; sign in with the username and password you configure.

> Keep your real `.env` file private. Commit `.env.example` as the configuration template, never actual database passwords, password hashes, or session secrets.

## Configuration

| Variable | Purpose | Default / requirement |
| --- | --- | --- |
| `PORT` | Local web server port | `3000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | MySQL account | `root` in the template |
| `DB_PASSWORD` | MySQL account password | Set for your local MySQL account |
| `DB_NAME` | Database used by the app | `solar_farm` |
| `SESSION_SECRET` | Signs administrator session cookies | Required; set a long random value |
| `ADMIN_USERNAME` | Administrator sign-in name | `admin` |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the administrator password | Required; create with `npm run hash` |
| `ADMIN_DISPLAY_NAME` | Name shown in the interface | `System Administrator` |
| `ADMIN_EMAIL` | Email shown on the profile | `admin@solarfarm.local` |

For the complete data requirements and acceptance checklist, see [`docs/PROJECT_SPEC.md`](docs/PROJECT_SPEC.md) and [`docs/ACCEPTANCE_TESTS.md`](docs/ACCEPTANCE_TESTS.md).

## Run the application

Start the server from the project folder:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000) and sign in using the administrator values from `.env`. The server binds to `localhost`. Check database connectivity at [http://localhost:3000/api/health](http://localhost:3000/api/health). Stop the server with `Ctrl+C` in its terminal.

## API overview

All routes are served from the same origin. Except for the health and authentication endpoints, API routes require an active administrator session cookie.

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Authentication | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Dashboard | `GET /api/dashboard/summary`, `GET /api/dashboard/energy`, `GET /api/dashboard/maintenance` |
| Substations | `/api/substations` |
| Solar arrays | `/api/arrays` |
| Power-grid feeds | `/api/feeds` |
| Solar panels | `/api/panels` |
| Inverters | `/api/inverters` |
| Maintenance records | `/api/maintenance` |
| Energy readings | `/api/energy` |

Each of the seven entity collections supports `GET` for the list, `GET /:id` for one record, `POST` to create, `PUT /:id` to update, and `DELETE /:id` to delete. For example, `GET /api/arrays/7201` retrieves one array. The application validates submitted data on the server and reports conflicts when uniqueness or relationship constraints prevent a change.

## Project layout

```text
database/       MySQL schema and sample-data scripts
docs/           Project specification and acceptance checklist
public/         HTML pages, shared CSS, and browser JavaScript
scripts/        Interactive administrator bcrypt-hash helper
src/config/     Environment and MySQL connection-pool configuration
src/middleware/ Session authorization and API error handling
src/routes/     Health, authentication, dashboard, and entity APIs
src/utils/      Server-side request validators
tests/          Route, session, UI asset, middleware, and validator tests
server.js       Express application and local web-server entry point
package.json    Project metadata, dependencies, and npm scripts
package-lock.json Locked dependency versions for repeatable installs
```

## Tests

Run the automated suite with:

```sh
npm test
```

The test files cover request validation, authentication helpers and sessions, protected API routes, error handling, and serving the static UI assets. This README review did not run the test suite; no pass result is implied.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Startup reports missing `SESSION_SECRET` or `ADMIN_PASSWORD_HASH` | Confirm `.env` exists in the project root and both required values are set. Generate the password hash with `npm run hash`. |
| Dashboard reports MySQL offline or the API returns a database connection error | Start MySQL, then check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`. Open `/api/health` for the connection status. |
| `Unknown database 'solar_farm'` | Run `database/01_schema.sql`, then `database/02_seed_data.sql`. |
| SQL reports that a table already exists or seed rows conflict | The supplied SQL scripts are for initial setup, not repeatable migrations. Use a clean database before applying them; back up any data before removing existing tables. |
| A delete returns a conflict | Another record references that row. Remove or reassign dependent records first; foreign keys intentionally prevent cascading deletion. |
| Port 3000 is already in use | Stop the other local process using that port or set a different `PORT` in `.env`. |

## Security and intended use

This is a **local academic demonstration**, not a production or internet-facing deployment. The administrator profile is configuration-based, and protected APIs check the server-side session. The default `express-session` store is in memory: sessions are temporary and are not shared across multiple server instances. The app also configures its session cookie for local HTTP development (`secure: false`). Do not expose this setup to the public internet without a production-grade session store and deployment security review.

Never commit your real `.env` file or publish its secrets. The repository includes `.env.example` as a template; replace all placeholder values in your private `.env` before running the application.
