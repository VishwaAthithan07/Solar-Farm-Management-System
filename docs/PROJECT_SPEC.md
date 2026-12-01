# Project specification

## 1. Identity and runtime
- **Name:** Renewable Solar Farm Management System
- **Purpose:** A local academic DBMS website that manages seven renewable solar farm entities.
- **Runtime URL:** `http://localhost:3000`
- **Stack:** Node.js, Express, `mysql2`, MySQL 8.x, HTML5, CSS3, vanilla JavaScript, `dotenv`, `express-session`, and bcrypt.
- Use one Express application to serve both static frontend files and the JSON API.
- Do not use a frontend framework, ORM, second database, cloud service, or unrelated features.

## 2. Exactly seven domain tables
Do not add an authentication or administrator table. Use the field names and types listed below. Maintenance records reference power grid feeds through `feed_id`.

### SUBSTATION
| Field | Type | Rules |
|---|---|---|
| `substation_name` | `VARCHAR(50)` | Primary key |
| `location` | `VARCHAR(100)` | NOT NULL, UNIQUE |
| `voltage_kv` | `INT` | NOT NULL, CHECK in (115, 230, 400) |
| `operational_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `Operational`; CHECK in (`Operational`, `Maintenance`, `Standby`) |

### SOLAR_ARRAY
| Field | Type | Rules |
|---|---|---|
| `array_id` | `INT` | Primary key |
| `array_location` | `VARCHAR(100)` | NOT NULL, UNIQUE |
| `inverter_brand` | `VARCHAR(50)` | NOT NULL |
| `panel_count` | `INT` | NOT NULL, CHECK > 0 |

### POWER_GRID_FEED
| Field | Type | Rules |
|---|---|---|
| `feed_id` | `VARCHAR(20)` | Primary key |
| `substation_name` | `VARCHAR(50)` | NOT NULL, FK to `SUBSTATION.substation_name` |
| `line_voltage_kv` | `INT` | NOT NULL, CHECK in (115, 230, 400) |
| `megawatt_output_hr` | `DECIMAL(6,2)` | NOT NULL, CHECK >= 0 |
| `array_id` | `INT` | NOT NULL, FK to `SOLAR_ARRAY.array_id`, UNIQUE to implement the ER 1:1 maximum cardinality |

### SOLAR_PANEL
| Field | Type | Rules |
|---|---|---|
| `panel_id` | `VARCHAR(20)` | Primary key |
| `array_id` | `INT` | NOT NULL, FK to `SOLAR_ARRAY.array_id` |
| `panel_model` | `VARCHAR(50)` | NOT NULL |
| `rated_watt` | `INT` | NOT NULL, CHECK > 0 |
| `installation_date` | `DATE` | NOT NULL |
| `panel_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `Active`; CHECK in (`Active`, `Maintenance`, `Inactive`) |

### INVERTER
| Field | Type | Rules |
|---|---|---|
| `inverter_id` | `VARCHAR(20)` | Primary key |
| `array_id` | `INT` | NOT NULL, FK to `SOLAR_ARRAY.array_id` |
| `inverter_brand` | `VARCHAR(50)` | NOT NULL |
| `rated_capacity_kw` | `DECIMAL(8,2)` | NOT NULL, CHECK > 0 |
| `operational_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `Operational`; CHECK in (`Operational`, `Maintenance`, `Standby`) |

### MAINTENANCE_RECORD
| Field | Type | Rules |
|---|---|---|
| `maintenance_id` | `VARCHAR(20)` | Primary key |
| `feed_id` | `VARCHAR(20)` | NOT NULL, FK to `POWER_GRID_FEED.feed_id` |
| `maintenance_date` | `DATE` | NOT NULL |
| `maintenance_type` | `VARCHAR(50)` | NOT NULL |
| `cost` | `DECIMAL(10,2)` | NOT NULL, CHECK >= 0 |
| `technician_name` | `VARCHAR(80)` | NOT NULL |

`MAINTENANCE_RECORD` contains `feed_id` and does not contain `array_id`.

### ENERGY_READING
| Field | Type | Rules |
|---|---|---|
| `reading_id` | `VARCHAR(20)` | Primary key |
| `array_id` | `INT` | NOT NULL, FK to `SOLAR_ARRAY.array_id` |
| `reading_date` | `DATE` | NOT NULL |
| `energy_produced_mwh` | `DECIMAL(10,2)` | NOT NULL, CHECK >= 0 |
| `irradiance` | `DECIMAL(8,2)` | NOT NULL, CHECK >= 0 |

Implement constraints in the table definitions where practical and name them clearly. Do not add `AUTO_INCREMENT` to IDs.

## 3. Required ER relationships
1. `SOLAR_ARRAY` 1:N `SOLAR_PANEL`, via `SOLAR_PANEL.array_id`.
2. `SOLAR_ARRAY` 1:N `INVERTER`, via `INVERTER.array_id`.
3. `SOLAR_ARRAY` 1:N `ENERGY_READING`, via `ENERGY_READING.array_id`.
4. `SOLAR_ARRAY` 1:1 `POWER_GRID_FEED`, via `POWER_GRID_FEED.array_id`; `UNIQUE` is required.
5. `POWER_GRID_FEED` N:1 `SUBSTATION`, via `POWER_GRID_FEED.substation_name`.
6. `POWER_GRID_FEED` 1:N `MAINTENANCE_RECORD`, via `MAINTENANCE_RECORD.feed_id`.

Use restrictive foreign-key delete behavior. Do not add schema columns beyond those listed here.

## 4. Authentication and profile
- Exactly one administrator.
- No `USER`, `ADMIN`, `ROLE`, `LOGIN`, or profile table; no SQL session table.
- Admin username, bcrypt password hash, display name, optional email, and session secret are configured locally through `.env`.
- Profile is read-only and configuration-based.
- Login/logout/session check happen in Express. All protected APIs must check the session server-side.
- Keep actual passwords and secrets out of the repository. Provide a beginner-friendly local method to generate the bcrypt hash.
- The app is a local academic demo, not a production internet-facing service. Document any local-only session-store limitation.

## 5. Required pages
1. Login
2. Dashboard
3. Administrator Profile
4. Substations
5. Solar Arrays
6. Power Grid Feeds
7. Solar Panels
8. Inverters
9. Maintenance Records
10. Energy Readings

There is no SQL playground or separate SQL-demo page.

## 6. Design direction
Aim for a professional academic project that is warm, attractive, fun, and interactive without looking like industrial SCADA software. Use deep navy/charcoal, solar yellow, and restrained teal/green accents. Add responsive navigation, clean tables, form modals, visible validation, confirm-delete dialogs, toast messages, and loading/empty/error states. Keep motion subtle and accessibility in mind.

Dashboard counts, energy overview, and recent maintenance must come from MySQL/API, never hardcoded sample arrays.

## 7. CRUD and API naming
Full CRUD is required for all seven tables. Populate FK selectors using API data. Preserve sample data initially, but allow the administrator to change records through CRUD.

Use these consistent collection endpoints:
- `substations` → `/api/substations`
- `arrays` → `/api/arrays`
- `feeds` → `/api/feeds`
- `panels` → `/api/panels`
- `inverters` → `/api/inverters`
- `maintenance` → `/api/maintenance`
- `energy` → `/api/energy`

For each collection, provide GET list, GET `/:id`, POST, PUT `/:id`, and DELETE `/:id`. Also provide:
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/energy`
- `GET /api/dashboard/maintenance`

Use parameterized SQL, consistent JSON responses, server-side validation, and central error handling. Frontend validation is supplementary only.

## 8. Definition of done
The site is not complete just because files were generated. It must run locally at `http://localhost:3000`, connect to the user's local MySQL, preserve the agreed sample rows, pass all relationship/constraint checks, support CRUD with changes surviving refresh, protect routes behind login, and have a README explaining exact setup and troubleshooting. Distinguish tests actually run from tests not run.
