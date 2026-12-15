# Food Waste Management System (FWMS)

FWMS helps one administrator manage donors, volunteers and NGOs, track food donations from **Pending → Picked → Distributed**, and review distribution reports. Participants are directory records managed by the administrator.

[Local setup](#local-setup) · [Admin access](#admin-access) · [Walkthrough](#walkthrough) · [Database](#database) · [API](#api) · [Development](#development)

## Local setup

Use Node.js with npm, MySQL Server and a MySQL client. The project has been run locally with Node.js 24. The commands below use Windows PowerShell. Start both terminals in the repository root.

### 1. Prepare MySQL

Start MySQL. For a new installation, run the following in MySQL Workbench or the MySQL command-line client.

```sql
CREATE DATABASE IF NOT EXISTS FoodWasteManagement;
USE FoodWasteManagement;
```

Run the scripts in the same session, in order.

| Order | Script | Purpose |
|---|---|---|
| 1 | [create_tables.sql](database/create_tables.sql) | Create the six business tables in an empty schema. |
| 2 | [triggers.sql](database/triggers.sql) | Install five validation and status triggers. |
| 3 | [procedures.sql](database/procedures.sql) | Install four stored procedures. |
| 4 | [insert_into_table.sql](database/insert_into_table.sql) | Optional demo data. Skip for an empty installation. |

**Existing installation:** Back up the database, select the correct schema and skip table creation. To upgrade from the earlier three-trigger version, run steps 2 and 3. These scripts replace the named routines without recalculating previous donation statuses. Run step 4 only if you want sample data.

### 2. Start the backend

In the first terminal, install the backend dependencies and create the local settings file if missing.

```powershell
Set-Location backend
npm.cmd ci
if (-not (Test-Path .env.txt)) { Copy-Item .env.example .env.txt }
notepad .env.txt
```

Set `DB_USER` and `DB_PASSWORD` for your MySQL account. Check `DB_HOST` and `DB_NAME` against your installation. Save the file, then start the server in the same terminal.

```powershell
npm.cmd start
```

The backend applies [admin.sql](database/admin.sql) automatically. Its MySQL account needs permission to create the admin table. The [API health check](http://localhost:5000/) returns `Server working` when the HTTP listener is running.

### 3. Start the frontend

In a second terminal, run the following commands.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

Keep both terminals running. Open [the admin panel](http://localhost:5173/admin). Use `localhost` consistently. The frontend calls port 5000 and the API accepts local browser origins on port 5173.

**On later runs**, start MySQL, run `npm.cmd start` in `backend/` and the Vite command above in `frontend/`. Repeat dependency installation when lockfiles change.

## Admin access

1. **First launch:** Open the setup code file on the backend computer. In PowerShell, run `notepad "$HOME\FWMS-setup-code.txt"`. If Windows cannot find it, check the exact path printed in the backend terminal.
2. Paste the current code into the setup form. Choose a display name, email and password of 12–128 characters. Click **Create admin account**.
3. **Returning users:** [Sign in](http://localhost:5173/login) with your admin email and password. Use **Admin → Profile** to change your display name and **Sign out** to end the session.

Before account creation, restarting the backend generates a new setup code. Successful setup disables registration and removes the code file. Keep both the code and `backend/.env.txt` private.

This local installation supports one administrator. Passwords use salted scrypt.
A signed JWT in an HttpOnly SameSite=Strict cookie expires after eight hours.
Restarting the backend invalidates existing sessions. Run this local HTTP setup
on a trusted workstation only. Remote deployment requires HTTPS and revised
origin, cookie and API settings.

## Walkthrough

| Page | Route | What to do |
|---|---|---|
| Home | `/` | Review status counts and quick actions. |
| Admin | `/admin` | Search, add or edit donors, NGOs and volunteers. Only unlinked entries can be deleted. |
| Add Donation | `/add` | Select a donor, food type, positive quantity in kg and future expiry. The initial NGO is optional. |
| Dashboard | `/dashboard` | Filter by status and check that the new donation is Pending. |
| Pickup | `/pickup` | Assign a volunteer. Recording the assignment immediately marks the donation Picked. |
| Distribution | `/distribution` | Select the receiving NGO and enter the people served. Confirm the donation becomes Distributed. |
| Reports | `/reports` | Review total kg, distributed kg, status counts, top donor and food-type breakdown. |

On small screens, **Track** opens the dashboard and **Deliver** opens Distribution. Cards replace the wide table. A phone's own `localhost` does not point to a development computer.

**Data entry notes**

- Use the Distribution page for actual headcounts. The dashboard shortcut sends a fixed value of 50.
- The dashboard shows the NGO assigned to the donation. The receiving NGO is stored separately in Distribution.
- Reports calculates distribution efficiency by **donation count**. SQL query 19 uses **kilograms**. These percentages can differ.

## Database

[Business ER diagram](er%20diagram.png) · [Business schema](database/create_tables.sql) · [Admin schema](database/admin.sql)

| Table | Description |
|---|---|
| `Donor` | Stores donor name, contact, address |
| `NGO` | Stores NGO name, location, contact |
| `Volunteer` | Stores volunteer name and contact |
| `Food_Donation` | Core table — tracks all donations with status |
| `Pickup` | Records volunteer pickup assignments |
| `Distribution` | Records NGO distribution with people served |
| `FWMS_Admin` | Single administrator's display name, unique email, password hash and creation time |

### Sample data

The optional seed adds 50 rows to each business table, **300 rows total**. It does not create an admin account. An isolated clean import produced **50 Distributed donations**, **1,363 kg** total and **27.26 kg** per donation on average. Add a fresh donation to demonstrate pickup.

Dates span three calendar months. Expiry times are relative to import time. People counts are synthetic. A repeat import skips the entire batch if a directory contains a reserved `FWMS-D-`, `FWMS-N-` or `FWMS-V-` contact prefix. It cannot repair a partially deleted batch.

Check sample counts before creating more events for these participants.

```sql
SELECT 'Donor' AS entity, COUNT(*) AS sample_rows FROM Donor WHERE contact_no LIKE 'FWMS-D-%'
UNION ALL SELECT 'NGO', COUNT(*) FROM NGO WHERE contact_no LIKE 'FWMS-N-%'
UNION ALL SELECT 'Volunteer', COUNT(*) FROM Volunteer WHERE contact_no LIKE 'FWMS-V-%'
UNION ALL SELECT 'Food_Donation', COUNT(*) FROM Food_Donation f JOIN Donor d USING(donor_id) WHERE d.contact_no LIKE 'FWMS-D-%'
UNION ALL SELECT 'Pickup', COUNT(*) FROM Pickup p JOIN Volunteer v USING(volunteer_id) WHERE v.contact_no LIKE 'FWMS-V-%'
UNION ALL SELECT 'Distribution', COUNT(*) FROM Distribution x JOIN NGO n USING(ngo_id) WHERE n.contact_no LIKE 'FWMS-N-%';
```

### Triggers

| Trigger | Event | Table | Purpose |
|---|---|---|---|
| `trg_check_expiry` | BEFORE INSERT | Food_Donation | Blocks expired food donations |
| `trg_validate_quantity` | BEFORE INSERT | Food_Donation | Blocks zero or negative quantity |
| `trg_after_pickup` | AFTER INSERT | Pickup | Auto sets status = `Picked` |
| `trg_after_distribution` | AFTER INSERT | Distribution | Auto sets status = `Distributed` |
| `trg_prevent_status_downgrade` | BEFORE UPDATE | Food_Donation | Prevents reverting Distributed status |

The UI filters eligible donations. The database guard prevents reversing Distributed status, but it does not enforce every transition or prevent every repeated event. Expiry is checked at donation creation.

### Stored procedures

| Procedure | Uses Cursor | Description |
|---|---|---|
| `get_pending_donations()` | ✅ Yes | Loops through all pending donations |
| `total_food_quantity()` | ❌ No | Returns total, count, avg of all donations |
| `get_ngo_distribution_report()` | ✅ Yes | Per-NGO food received and people served |
| `get_volunteer_report()` | ✅ Yes | Per-volunteer pickup count and food handled |

```sql
SHOW TABLES;
SHOW TRIGGERS;
SHOW PROCEDURE STATUS WHERE Db = DATABASE();
CALL get_pending_donations();
CALL total_food_quantity();
CALL get_ngo_distribution_report();
CALL get_volunteer_report();
```

The pending cursor emits one result set per pending donation. The two directory reports include participants with zero events and use temporary tables. Repeated events can count the same donation's full weight more than once.

### Analysis queries

[sql_queries.sql](database/sql_queries.sql) contains 25 analysis queries plus inspection statements. The script explicitly selects `FoodWasteManagement`. Review that statement before using a different database.

<details>
<summary>View all 25 queries</summary>

| # | Query | Concepts Used |
|---|---|---|
| 1 | All donations with donor and NGO | JOIN, LEFT JOIN |
| 2 | All Pending donations | WHERE, JOIN |
| 3 | Picked donations with volunteer info | JOIN (4 tables) |
| 4 | Distributed donations with NGO info | JOIN (4 tables) |
| 5 | Donations with no NGO assigned | WHERE IS NULL |
| 6 | Total quantity donated per donor | GROUP BY, SUM |
| 7 | NGO-wise people served and food received | GROUP BY, SUM |
| 8 | Volunteer pickup count | LEFT JOIN, COUNT |
| 9 | Food type breakdown | GROUP BY, AVG |
| 10 | Status-wise donation count | GROUP BY, COUNT |
| 11 | Donor totals above the average individual donation | HAVING, Subquery |
| 12 | Volunteers with no pickups | NOT IN, Subquery |
| 13 | NGOs with no distributions | NOT IN, Subquery |
| 14 | Full donation journey (all 6 tables) | JOIN and LEFT JOIN |
| 15 | Top donor by total quantity | ORDER BY, LIMIT |
| 16 | Donations made today | CURDATE() |
| 17 | Donations expiring in next 24 hours | DATE_ADD, BETWEEN |
| 18 | Monthly donation summary | YEAR(), MONTH() |
| 19 | Distribution efficiency percentage | Nested Subqueries, ROUND |
| 20 | Min, max, avg quantity stats | AVG, MIN, MAX |
| 21 | Distribution events serving more than 10 people | WHERE filter, JOIN |
| 22 | Full system summary report | UNION ALL |
| 23 | Donor leaderboard with avg per donation | GROUP BY, AVG, COUNT |
| 24 | Donation with maximum quantity | Subquery + MAX |
| 25 | Volunteer food handled leaderboard | LEFT JOIN, COALESCE, SUM |

</details>

## API

Base URL: `http://localhost:5000`. Public routes are `GET /`, `GET /auth/setup`, `POST /auth/setup` and `POST /auth/login`. All other routes require the admin session cookie. Send JSON for writes from the local frontend, including an empty object for logout and deletion.

| Method | Path | Access |
|---|---|---|
| GET | /auth/setup | Public setup status |
| POST | /auth/setup | First account only, requires the local code |
| POST | /auth/login | Public credential check |
| GET, PUT | /auth/me | Admin profile and display name |
| POST | /auth/logout | End current session |
| POST | /donors, /ngos, /volunteers | Admin create |
| PUT, DELETE | /donors/:id, /ngos/:id, /volunteers/:id | Admin edit or remove unlinked entry |

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Server health check |
| GET | `/donations` | All donations with donor and NGO names |
| GET | `/donors` | All donors |
| GET | `/ngos` | All NGOs |
| GET | `/volunteers` | All volunteers |
| GET | `/pending` | Call get_pending_donations() procedure |
| GET | `/total-food` | Call total_food_quantity() procedure |
| POST | `/add-donation` | Add a new food donation |
| POST | `/pickup` | Assign volunteer — triggers status = Picked |
| POST | `/distribution` | Record distribution — triggers status = Distributed |

`GET /total-food` returns the first result set with `Total_Food`, `Donation_Count` and `Average_Quantity`. The React Reports screen derives its metrics from `GET /donations`. The NGO and volunteer report procedures are available directly in MySQL.

## Development

| Location | Responsibility |
|---|---|
| [frontend/src/App.jsx](frontend/src/App.jsx) | React Router, session checks and Axios configuration |
| [frontend/src/pages](frontend/src/pages) | React screens, forms and reports |
| [frontend/src/Components](frontend/src/Components) | Shared navigation |
| [index.css](frontend/src/index.css) and [admin.css](frontend/src/admin.css) | Tailwind CSS and responsive layouts |
| [backend/server.js](backend/server.js) | Express workflow routes and error handling |
| [backend/admin.js](backend/admin.js) | Authentication, session checks and directory management |
| [backend/db.js](backend/db.js) | MySQL connection through mysql2 and dotenv |
| [database](database) | Schema, triggers, procedures, sample data and analytical SQL |

### Verification

Run these checks from `frontend/`.

```powershell
npm.cmd run lint
npm.cmd run build
```

The backend test script is a placeholder. For a manual check, follow the walkthrough in a disposable database. Confirm an expired donation is rejected, a linked donor cannot be deleted and signing out blocks access to the dashboard. Check desktop and mobile layouts. Redact credentials and personal information from screenshots.

For coding conventions and pull request guidance, see `AGENTS.md` in the repository root.

## Future work

- Separate donor, volunteer and NGO accounts with role-specific permissions
- Expiry notifications and map-based volunteer tracking
- Remote deployment and a dedicated mobile application
