# Food Waste Management System (FWMS)

FWMS separates community-facing food donation & volunteer onboarding from authenticated operations into two independent React applications sharing one Express.js + MySQL backend:

| Application | URL | Access |
|---|---|---|
| Public Website (`frontend/`) | http://localhost:5173 | Open without login |
| Admin Panel (`admin/`) | http://localhost:5174 | Authenticated administrator only |
| Backend API (`backend/`) | http://localhost:5000 | Shared Express.js REST API |
| Database | localhost:3306 | MySQL (`FoodWasteManagement`) |

## Folder Structure

```text
food_waste_management/
├── frontend/                 # Public user website (Vite port 5173, strictPort)
│   ├── src/
│   │   ├── Components/       # Navbar, Footer, PageHeader
│   │   ├── pages/            # Home, About, DonateFood, HowItWorks, Impact, NgoPartners, VolunteerSignup, Contact, Faq, NotFound
│   │   ├── assets/           # Local editorial imagery
│   │   ├── data/             # Shared FAQ content
│   │   ├── services/         # Public Axios client (withCredentials: false)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── admin/                    # Independent admin panel (Vite port 5174, strictPort)
│   ├── src/
│   │   ├── Components/       # ConfirmDialog, PickupModal, DistributeModal, StatusBadge, DirectoryManager
│   │   ├── pages/            # Login, Dashboard, ManageDonations, AddDonation, ManageDonors, ManageNgos, ManageVolunteers, Pickup, Distribution, Reports, Messages, Profile
│   │   ├── layouts/          # Collapsible sidebar, top bar, profile dropdown, mobile bottom nav
│   │   ├── services/         # Admin Axios client (withCredentials: true, X-FWMS-Admin: 1)
│   │   ├── context/          # AuthContext, ThemeContext (light/dark/system)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── server.js             # Express entry point, workflow routes, analytics & messages APIs
│   ├── publicRoutes.js       # Public read/submit endpoints (/api/public/*)
│   ├── admin.js              # Isolated admin auth, session middleware, directory CRUD
│   ├── db.js                 # MySQL connection pool (mysql2)
│   ├── .env.example
│   └── package.json
├── database/
│   ├── create_tables.sql
│   ├── triggers.sql
│   ├── procedures.sql
│   ├── admin.sql
│   ├── insert_into_table.sql
│   ├── sql_queries.sql
│   └── migrations/
│       └── 001_public_features.sql
├── AGENTS.md
├── README.md
└── package.json              # Root concurrently dev & build scripts
```

## Features

### Public Website (`http://localhost:5173`)
- Opens directly without login across 10 routes: Home, About Us, Donate Food, How It Works, Our Impact, NGO Partners, Become a Volunteer, Contact Us, FAQ, and 404.
- Live database-backed impact counters and partner NGO directory (without exposing private donor/volunteer/NGO contact details).
- Transactional **Donate Food** form with client & server validation, future-expiry enforcement, positive whole-kg quantity checks, duplicate-phone safety (associates existing donor without overwriting or exposing existing profile data), optional notes, and rate-limited honeypot spam protection.
- Footer link pointing directly to the Admin Panel on port `5174`.

### Admin Panel (`http://localhost:5174`)
- Isolated administrator login and first-time setup flow (`FWMS-setup-code.txt`).
- Collapsible sidebar, mobile drawer + bottom navigation, light/dark/system theme toggle, and profile dropdown.
- Dashboard with 10 real-time MySQL KPIs, donation status & monthly trend charts (Recharts), searchable/filterable/paginated table (and mobile cards), and modal quick actions for assigning pickups and recording distributions with actual `people_served` headcounts.
- Full directory management (Donors, NGOs, Volunteers) with confirmation dialogs and foreign-key safeguards against deleting records linked to donation history.
- Reports & Analytics powered by `get_ngo_distribution_report()` and `get_volunteer_report()` stored procedures, plus Contact Messages inbox.

## Local Setup & Installation

### 1. Database Setup & Migration
Start MySQL on `localhost:3306` and select `FoodWasteManagement`:

```sql
CREATE DATABASE IF NOT EXISTS FoodWasteManagement;
USE FoodWasteManagement;
```

For a **new installation**, execute in order:
1. [database/create_tables.sql](database/create_tables.sql)
2. [database/triggers.sql](database/triggers.sql)
3. [database/procedures.sql](database/procedures.sql)
4. [database/migrations/001_public_features.sql](database/migrations/001_public_features.sql)
5. Optional sample data: [database/insert_into_table.sql](database/insert_into_table.sql)

For an **existing installation**, back up your database and run:
1. [database/triggers.sql](database/triggers.sql) (ensures all 5 triggers are present)
2. [database/procedures.sql](database/procedures.sql) (ensures all 4 procedures are present)
3. [database/migrations/001_public_features.sql](database/migrations/001_public_features.sql) (idempotently adds `Food_Donation.pickup_address`, `Food_Donation.notes`, `Volunteer.availability`, `Volunteer.notes`, and `Contact_Message` without modifying existing records or `FWMS_Admin`)

`backend/admin.js` also applies [database/admin.sql](database/admin.sql) automatically at startup.

### 2. Environment Configuration
- Backend: copy `backend/.env.example` to `backend/.env.txt` and configure `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`, `PUBLIC_ORIGIN`, `ADMIN_ORIGIN`.
- Public Website (`frontend/`): optional `.env` from `frontend/.env.example` (`VITE_API_BASE_URL`, `VITE_ADMIN_URL`).
- Admin Panel (`admin/`): optional `.env` from `admin/.env.example` (`VITE_API_BASE_URL`, `VITE_PUBLIC_URL`).

### 3. Install Dependencies (Windows PowerShell)

```powershell
Set-Location D:\Project\food_waste_management
npm.cmd install
Set-Location backend; npm.cmd install
Set-Location ..\frontend; npm.cmd install
Set-Location ..\admin; npm.cmd install
```

## Development & Production Commands

### Start All Three Servers Concurrently (from repo root)

```powershell
Set-Location D:\Project\food_waste_management
npm.cmd run dev
```

### Start Each Application Independently (3 PowerShell Terminals)

```powershell
# Terminal 1 — Backend (http://localhost:5000)
Set-Location D:\Project\food_waste_management\backend
npm.cmd start

# Terminal 2 — Public Website (http://localhost:5173)
Set-Location D:\Project\food_waste_management\frontend
npm.cmd run dev

# Terminal 3 — Admin Panel (http://localhost:5174)
Set-Location D:\Project\food_waste_management\admin
npm.cmd run dev
```

### Lint & Production Builds

```powershell
# From root
npm.cmd run lint
npm.cmd run build

# Or per app
Set-Location D:\Project\food_waste_management\frontend; npm.cmd run lint; npm.cmd run build
Set-Location D:\Project\food_waste_management\admin; npm.cmd run lint; npm.cmd run build
```

## API Reference

### Public Endpoints (`/api/public/*`, `credentials: false`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | Backend health check (`Server working`) |
| GET | `/api/public/stats` | Aggregated non-PII donation, kg, people served, NGO, volunteer counts & food categories |
| GET | `/api/public/ngos` | Public partner NGO list (`ngo_id`, `ngo_name`, `location` only) |
| POST | `/api/public/donations` | Transactional public food donation creation (returns `donation_id` + `Pending` status only) |
| POST | `/api/public/volunteers` | Public volunteer signup into `Volunteer` |
| POST | `/api/public/contact` | Store contact inquiry in `Contact_Message` |

### Admin Endpoints (Requires `:5174` Origin, `X-FWMS-Admin: 1`, and valid `fwms_session` HttpOnly JWT cookie)
| Method | Path | Description |
|---|---|---|
| GET / POST | `/auth/setup` | Check setup requirement / create initial admin with local setup code |
| POST | `/auth/login` | Admin credential verification + rate limit (8 attempts/min) |
| POST | `/auth/logout` | Invalidate server session and clear cookie |
| GET / PUT | `/auth/me` | Read or update admin display name |
| GET | `/donations` | Full donation list with donor, pickup address, notes, volunteer, and NGO details |
| POST | `/add-donation` | Admin donation entry |
| POST | `/pickup` | Transactional pickup assignment (Pending → Picked via `trg_after_pickup`) |
| POST | `/distribution` | Transactional distribution recording with actual `people_served` (Picked → Distributed via `trg_after_distribution`) |
| GET / POST / PUT / DELETE | `/donors`, `/ngos`, `/volunteers` | Directory CRUD (deletion blocked when linked to donation history) |
| GET | `/pending`, `/total-food` | Legacy stored procedure wrappers |
| GET | `/api/admin/analytics` | Live dashboard KPIs, monthly trends, food breakdown, top donors, and cursor reports |
| GET / PATCH | `/api/admin/messages` | View and update `Contact_Message` statuses |

## Authentication & Security Architecture
- **Port & Origin Isolation**: Public APIs allow `http://localhost:5173` with `credentials: false`. Admin APIs strictly require `Origin` in `{http://localhost:5174, http://127.0.0.1:5174}` and the custom header `X-FWMS-Admin: 1` on all requests, preventing `:5173` from issuing cross-port credentialed admin requests even though browsers share `localhost` cookies across ports.
- **Session & Password Security**: Passwords use salted `crypto.scrypt`; sessions use HS256 JWTs stored in `HttpOnly; SameSite=Strict` cookies with an in-memory session allowlist invalidated on logout or backend restart.
- **Database Integrity**: All SQL statements use parameterized bindings; triggers enforce positive quantities, future expiry times, automatic status transitions, and prevent reverting `Distributed` donations.

## Troubleshooting
- **Port already in use (`strictPort: true`)**: Stop any previous Vite process occupying `5173` or `5174` before starting `npm.cmd run dev`.
- **Database connection failed**: Check MySQL service status and credentials in `backend/.env.txt`.
- **Expired food rejected**: `trg_check_expiry` rejects donations whose `expiry_time` is earlier than MySQL `NOW()`. Choose a future date and time.
