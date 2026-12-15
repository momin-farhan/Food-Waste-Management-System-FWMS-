# 🍱 Food Waste Management System (FWMS)

> A full-stack web application that connects **Donors**, **Volunteers**, and **NGOs** to reduce food waste by tracking surplus food donations from submission to distribution — powered by MySQL triggers, stored procedures, and a live React dashboard.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Database Design](#database-design)
- [Triggers](#triggers)
- [Stored Procedures](#stored-procedures)
- [Analysis Queries](#analysis-queries)
- [Project Structure](#project-structure)
- [How to Run](#how-to-run)
- [API Endpoints](#api-endpoints)
- [Demo Flow](#demo-flow)

---

## 📌 Overview

FWMS manages the complete lifecycle of a food donation:

```
Donor → Food_Donation → Pickup (Volunteer) → Distribution → NGO → Community
```

When a **Pickup** is recorded → trigger auto-sets status = `Picked`  
When a **Distribution** is recorded → trigger auto-sets status = `Distributed`  

No manual UPDATE statements needed — everything is automated at the database level.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MySQL 8.0 |
| DB Features | Triggers, Stored Procedures, Cursors |
| HTTP Client | Axios |

---

## 🗄️ Database Design

### 6 business tables plus the administrator account

| Table | Description |
|---|---|
| `Donor` | Stores donor name, contact, address |
| `NGO` | Stores NGO name, location, contact |
| `Volunteer` | Stores volunteer name and contact |
| `Food_Donation` | Core table — tracks all donations with status |
| `Pickup` | Records volunteer pickup assignments |
| `Distribution` | Records NGO distribution with people served |

### Relational Schema

```
Donor         (donor_id PK, name, contact_no UNIQUE, address, created_at)
NGO           (ngo_id PK, ngo_name, location, contact_no UNIQUE, created_at)
Volunteer     (volunteer_id PK, name, contact_no UNIQUE, created_at)
Food_Donation (donation_id PK, donor_id FK, ngo_id FK, food_type, quantity,
               expiry_time, donation_date, status)
Pickup        (pickup_id PK, donation_id FK, volunteer_id FK, pickup_time, pickup_status)
Distribution  (distribution_id PK, donation_id FK, ngo_id FK, people_served, distribution_date)
```

---

## ⚡ Triggers

5 triggers implemented — all run automatically at the database level:

| Trigger | Event | Table | Purpose |
|---|---|---|---|
| `trg_check_expiry` | BEFORE INSERT | Food_Donation | Blocks expired food donations |
| `trg_validate_quantity` | BEFORE INSERT | Food_Donation | Blocks zero or negative quantity |
| `trg_after_pickup` | AFTER INSERT | Pickup | Auto sets status = `Picked` |
| `trg_after_distribution` | AFTER INSERT | Distribution | Auto sets status = `Distributed` |
| `trg_prevent_status_downgrade` | BEFORE UPDATE | Food_Donation | Prevents reverting Distributed status |

### Trigger Demo

```sql
-- Check the seed without changing any records.
SELECT status, COUNT(*) AS donations
FROM Food_Donation GROUP BY status;

-- Inspect the triggers installed in the selected database.
SHOW TRIGGERS;
```

---

## 📦 Stored Procedures

4 stored procedures — 3 use MySQL CURSOR constructs:

| Procedure | Uses Cursor | Description |
|---|---|---|
| `get_pending_donations()` | ✅ Yes | Loops through all pending donations |
| `total_food_quantity()` | ❌ No | Returns total, count, avg of all donations |
| `get_ngo_distribution_report()` | ✅ Yes | Per-NGO food received and people served |
| `get_volunteer_report()` | ✅ Yes | Per-volunteer pickup count and food handled |

```sql
CALL get_pending_donations();
CALL total_food_quantity();
CALL get_ngo_distribution_report();
CALL get_volunteer_report();
```

---

## 📊 Analysis Queries

25 SQL queries covering all major concepts:

| # | Query | Concepts Used |
|---|---|---|
| 1 | All donations with donor and NGO | JOIN, LEFT JOIN |
| 2 | All Pending donations | WHERE, JOIN |
| 3 | Picked donations with volunteer info | JOIN (3 tables) |
| 4 | Distributed donations with NGO info | JOIN (4 tables) |
| 5 | Donations with no NGO assigned | WHERE IS NULL |
| 6 | Total quantity donated per donor | GROUP BY, SUM |
| 7 | NGO-wise people served and food received | GROUP BY, SUM |
| 8 | Volunteer pickup count | LEFT JOIN, COUNT |
| 9 | Food type breakdown | GROUP BY, AVG |
| 10 | Status-wise donation count | GROUP BY, COUNT |
| 11 | Donors who donated above average | HAVING, Subquery |
| 12 | Volunteers with no pickups | NOT IN, Subquery |
| 13 | NGOs with no distributions | NOT IN, Subquery |
| 14 | Full donation journey (all 6 tables) | LEFT JOIN (5 tables) |
| 15 | Top donor by total quantity | ORDER BY, LIMIT |
| 16 | Donations made today | CURDATE() |
| 17 | Donations expiring in next 24 hours | DATE_ADD, BETWEEN |
| 18 | Monthly donation summary | YEAR(), MONTH() |
| 19 | Distribution efficiency percentage | Nested Subqueries, ROUND |
| 20 | Min, max, avg quantity stats | AVG, MIN, MAX |
| 21 | NGOs serving more than 10 people | WHERE filter, JOIN |
| 22 | Full system summary report | UNION ALL |
| 23 | Donor leaderboard with avg per donation | GROUP BY, AVG, COUNT |
| 24 | Donation with maximum quantity | Subquery + MAX |
| 25 | Volunteer food handled leaderboard | LEFT JOIN, COALESCE, SUM |

---

## 📁 Project Structure

```
Food-Waste-Management-System/
│
├── database/
│   ├── create_tables.sql        ← DDL: creates all 6 tables with constraints
│   ├── triggers.sql             ← 5 triggers for automation and validation
│   ├── procedures.sql           ← 4 stored procedures (3 with cursors)
│   ├── insert_into_table.sql    ← Sample data (50 donations across 3 calendar months)
│   └── sql_queries.sql     ← 25 analysis queries
│
├── backend/
│   ├── server.js                ← Express.js REST API and protected workflows
│   ├── db.js                    ← MySQL connection config
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx         ← Landing page with live stats
│   │   │   ├── Dashboard.jsx    ← All donations with filter and actions
│   │   │   ├── AddDonation.jsx  ← Form to add new donation
│   │   │   ├── Pickup.jsx       ← Assign volunteer to donation
│   │   │   ├── Distribution.jsx ← Assign NGO and record distribution
│   │   │   └── Reports.jsx      ← Analytics and insights
│   │   ├── Components/
│   │   │   └── Navbar.jsx
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

---

## ▶️ How to Run

### Step 1 — Database Setup (MySQL Workbench)

```sql
CREATE DATABASE IF NOT EXISTS FoodWasteManagement;
USE FoodWasteManagement;
```

Run SQL files in this exact order:

```
1. create_tables.sql
2. triggers.sql
3. procedures.sql
4. insert_into_table.sql
5. sql_queries.sql
```

### Sample data and existing installations

The seed adds 50 synthetic records to each table (300 rows). It reserves
`FWMS-D-`, `FWMS-N-` and `FWMS-V-` as contact prefixes. These are demo identifiers.
A repeat run skips insertion if any reserved prefix already exists. Check counts
manually if the sample data has been partially removed. The temporary seed
procedure is dropped after a successful run.

| Table | Added rows |
|---|---:|
| Donor | 50 |
| NGO | 50 |
| Volunteer | 50 |
| Food_Donation | 50 |
| Pickup | 50 |
| Distribution | 50 |

Each sample has a pickup and a distribution, so all 50 finish as Distributed.
Add a new donation with a future expiry to demonstrate Pending and Picked.
Dates cover the current and two preceding calendar months. Expiry timestamps
are relative to import time to exercise the insert trigger. The synthetic dates
and people counts are for demonstration only.

For an existing database with the same schema, back it up first. In a dedicated
MySQL session select FoodWasteManagement and run steps 2–4 only. The scripts
replace the named FWMS triggers and procedures. MySQL routine DDL commits
independently of the seed transaction. Existing data is retained and existing
statuses are not recalculated. Step 5 is optional analysis and explicitly selects
FoodWasteManagement. Do not run that script against a scratch schema.

```sql
SELECT 'Donor' AS entity, COUNT(*) AS sample_rows FROM Donor WHERE contact_no LIKE 'FWMS-D-%'
UNION ALL SELECT 'NGO', COUNT(*) FROM NGO WHERE contact_no LIKE 'FWMS-N-%'
UNION ALL SELECT 'Volunteer', COUNT(*) FROM Volunteer WHERE contact_no LIKE 'FWMS-V-%'
UNION ALL SELECT 'Food_Donation', COUNT(*) FROM Food_Donation f JOIN Donor d USING(donor_id) WHERE d.contact_no LIKE 'FWMS-D-%'
UNION ALL SELECT 'Pickup', COUNT(*) FROM Pickup p JOIN Volunteer v USING(volunteer_id) WHERE v.contact_no LIKE 'FWMS-V-%'
UNION ALL SELECT 'Distribution', COUNT(*) FROM Distribution x JOIN NGO n USING(ngo_id) WHERE n.contact_no LIKE 'FWMS-N-%';
```

Check these counts immediately after import, before adding new events for the demo participants.
The two cursor reports include entities with zero matching events and use session
temporary tables. Each event contributes the full donation quantity.
`total_food_quantity()` returns Total_Food, Donation_Count and Average_Quantity.
The pending cursor emits one result set per pending donation.

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

On first installation, copy `.env.example` to `.env.txt` inside `backend`.
Set `DB_USER` and `DB_PASSWORD` for your local MySQL account. Check `DB_HOST`
and `DB_NAME`. Keep `.env.txt` private. Existing installations can keep their
local file. The backend reads it directly, regardless of the working directory.

Start the backend server:

```bash
node server.js
```

You should see:
```
Server running on port 5000
Connected to MySQL
```

### Step 3 — Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open browser at: **http://localhost:5173**

---

## Admin panel

Open [Admin](http://localhost:5173/admin) after starting the backend and Vite.
Use localhost on both ports. The backend automatically creates the seventh table,
`FWMS_Admin`, using `database/admin.sql` without reseeding business data.

1. For the first launch, open `%USERPROFILE%\FWMS-setup-code.txt` on the backend computer.
   Paste the current code into the setup form. An unconfigured backend generates a
   new code at each restart. Keep the code private.
2. Choose a display name, email and password of 12–128 characters. Successful
   setup removes the code file and disables account creation.
3. Open **Admin** to search, add or edit donors, NGOs and volunteers.
   Only unlinked entries can be deleted. **Profile** changes the display name.
   **Sign out** ends the active session. Sign in again at /login.

This local installation supports one administrator. Passwords use salted scrypt.
A signed JWT in an HttpOnly SameSite=Strict cookie expires after eight hours.
Restarting the backend invalidates existing sessions. Run this local HTTP setup
on a trusted workstation only. Remote deployment requires HTTPS and revised
origin, cookie and API settings.

### Additional API routes

| Method | Path | Access |
|---|---|---|
| GET | /auth/setup | Public setup status |
| POST | /auth/setup | First account only, requires the local code |
| POST | /auth/login | Public credential check |
| GET, PUT | /auth/me | Admin profile and display name |
| POST | /auth/logout | End current session |
| POST | /donors, /ngos, /volunteers | Admin create |
| PUT, DELETE | /donors/:id, /ngos/:id, /volunteers/:id | Admin edit or remove unlinked entry |

## 🔌 API Endpoints

All workflow endpoints below except GET / require an admin session. Send JSON for writes from the local frontend on port 5173.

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

---

## 🎯 Demo Flow (For Presentation)

| Step | Action | What to Show |
|---|---|---|
| 1 | Workbench | `SHOW TABLES` — 7 tables after backend startup |
| 2 | Workbench | `SHOW TRIGGERS` — 5 triggers |
| 3 | Workbench | Insert expired food → error from trigger |
| 4 | Workbench | Check status before/after Pickup insert |
| 5 | Workbench | `CALL total_food_quantity()` |
| 6 | Workbench | `CALL get_ngo_distribution_report()` |
| 7 | Workbench | Run Q19 (efficiency) and Q22 (UNION summary) |
| 8 | Browser | Live dashboard at http://localhost:5173 |
| 9 | Browser | Add donation → appears in table |
| 10 | Browser | Assign pickup → status turns Picked live |

---

## 🔮 Future Improvements

- Separate donor, volunteer and NGO sign-ins with role-specific permissions
- Real-time expiry notifications via email or SMS
- Map-based volunteer tracking
- Cloud deployment (AWS / Railway)
- Mobile application for donors and volunteers

---

## ⭐ Conclusion

FWMS demonstrates how a full-stack application combined with **MySQL Triggers, Stored Procedures with Cursors, and 25 analytical queries** can automate and efficiently manage surplus food distribution — reducing food wastage while helping communities in need.
