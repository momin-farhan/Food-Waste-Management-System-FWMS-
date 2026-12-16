# Food Waste Management System (FWMS)

FWMS (publicly branded as **NourishBridge**) separates community-facing food donation and volunteer onboarding from authenticated operations into two independent React applications sharing one Express.js + MySQL backend:

| Application | Local URL | Access |
|---|---|---|
| Public Website (`frontend/`) | http://localhost:5173 | Open to everyone without login |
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
│   │   ├── data/             # Shared FAQ content (faqData.js)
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
│   │   ├── layouts/          # Collapsible sidebar, top bar, profile dropdown, mobile drawer & bottom nav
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
│   ├── db.js                 # MySQL connection pool (mysql2, connectionLimit: 10)
│   ├── .env.example
│   └── package.json
├── database/
│   ├── create_tables.sql     # 6 core business tables
│   ├── triggers.sql          # 5 triggers (expiry, quantity, status transitions, downgrade guard)
│   ├── procedures.sql        # 4 stored procedures (3 cursor-based + total aggregate)
│   ├── admin.sql             # FWMS_Admin table (applied automatically on backend startup)
│   ├── insert_into_table.sql # Optional 50-journey (300-row) synthetic demo dataset
│   ├── sql_queries.sql       # 25 analytical SQL queries + 5 inspection statements
│   └── migrations/
│       └── 001_public_features.sql  # Additive columns & Contact_Message table
├── AGENTS.md
├── MINI_PROJECT_REPORT_DATA.md
├── README.md
└── package.json              # Root concurrently dev, build, lint & install scripts
```

## Features

### Public Website (`http://localhost:5173`)
- Opens directly without login across 10 routes: Home, About Us, Donate Food, How It Works, Our Impact, NGO Partners, Become a Volunteer, Contact Us, FAQ, and 404.
- Live database-backed impact counters, lifecycle progress bars, food categories, and partner NGO directory (omitting private donor, volunteer, and NGO phone numbers).
- Transactional **Donate Food** form with client and server validation, strict future-expiry enforcement, positive whole-kg quantity checks, duplicate-phone safety (links an existing donor without exposing or overwriting their stored profile), optional notes, and rate-limited honeypot spam protection.
- Public **Become a Volunteer** signup (`Volunteer`) and **Contact Us** inquiry form (`Contact_Message`).
- Footer link pointing directly to the Admin Panel on port `5174`.

### Admin Panel (`http://localhost:5174`)
- Isolated administrator login and first-time setup flow (`FWMS-setup-code.txt`).
- Collapsible sidebar, mobile drawer + 5-tab bottom navigation, light/dark/system theme toggle, and profile dropdown.
- Dashboard with 10 real-time MySQL KPIs, Recharts donation status & monthly trend charts, searchable/filterable/paginated donation table (and mobile cards), and modal quick actions for assigning pickups and recording distributions with actual `people_served` headcounts.
- Dedicated pages for **Manage Donations**, **Add Donation**, **Assign Pickup**, and **Food Distribution**, backed by row-locking (`SELECT ... FOR UPDATE`) transactions and MySQL triggers (`Pending` → `Picked` → `Distributed`).
- Full directory management (Donors, NGOs, Volunteers) with confirmation dialogs and foreign-key safeguards against deleting records linked to donation history.
- **Reports & Analytics** powered by `get_ngo_distribution_report()` and `get_volunteer_report()` cursor stored procedures, plus **Contact Messages** inbox triage (`New` → `Read` → `Resolved`) and **Admin Profile** settings.

---

## How to Run Locally (Step-by-Step Beginner Guide)

Follow these steps in order to run the entire project on your own Windows computer (`localhost`).

### Step 1: Check Prerequisites
Make sure you have both of these installed before starting:
1. **Node.js** (LTS version, e.g., v20 or newer — includes `npm`).
2. **MySQL Server** (running locally on port `3306`, along with **MySQL Workbench** or the `mysql` command-line client).

You can check if they are installed by opening **Windows PowerShell** and running:

```powershell
node -v
npm.cmd -v
mysql --version
```

> **Tip for Windows PowerShell:** Use `npm.cmd` instead of `npm` if PowerShell blocks `.ps1` scripts.

---

### Step 2: Open the Project Folder
In PowerShell, go to the project root folder:

```powershell
Set-Location D:\Project\food_waste_management
```

---

### Step 3: Create and Set Up the MySQL Database
You need to create the `FoodWasteManagement` database and run the SQL files **in exact order**.

#### Option A: Using MySQL Workbench (Easiest for Beginners)
1. Open **MySQL Workbench** and connect to your local MySQL server (`localhost:3306`).
2. Open a new SQL query tab and run:
   ```sql
   CREATE DATABASE IF NOT EXISTS FoodWasteManagement;
   USE FoodWasteManagement;
   ```
3. Open and execute each file below **one by one in this exact order** (**File → Open SQL Script**, make sure `FoodWasteManagement` is selected as the default schema, then click the lightning bolt **Execute** icon):
   1. `database/create_tables.sql` *(creates the 6 main tables)*
   2. `database/triggers.sql` *(creates the 5 automatic safety & status triggers)*
   3. `database/procedures.sql` *(creates the 4 reporting & query stored procedures)*
   4. `database/migrations/001_public_features.sql` *(adds pickup address/notes, volunteer availability, and contact messages table)*
   5. *(Optional)* `database/insert_into_table.sql` *(adds 50 sample donations, donors, NGOs, and volunteers so the dashboard isn't empty)*

> **Note:** You do **not** need to run `database/admin.sql` manually — the backend runs it automatically when it starts.

#### Option B: Using PowerShell (`mysql` command)
If `mysql` is in your PATH, run:

```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS FoodWasteManagement;"
Get-Content database\create_tables.sql | mysql -u root -p FoodWasteManagement
Get-Content database\triggers.sql | mysql -u root -p FoodWasteManagement
Get-Content database\procedures.sql | mysql -u root -p FoodWasteManagement
Get-Content database\migrations\001_public_features.sql | mysql -u root -p FoodWasteManagement
# Optional sample data:
Get-Content database\insert_into_table.sql | mysql -u root -p FoodWasteManagement
```

*(If you are upgrading an **already populated** older database, back it up first and run `triggers.sql`, `procedures.sql`, and `migrations/001_public_features.sql` in order. Your existing records and `FWMS_Admin` account will be preserved.)*

---

### Step 4: Configure Your Local Environment File (`backend/.env.txt`)
The backend reads database credentials from `backend/.env.txt` (note the `.txt` extension).

1. In PowerShell (from `D:\Project\food_waste_management`), copy the example file only if `backend/.env.txt` does not already exist:
   ```powershell
   if (-not (Test-Path backend\.env.txt)) { Copy-Item backend\.env.example backend\.env.txt }
   ```
2. Open `backend\.env.txt` in Notepad or VS Code and fill in your MySQL username and password:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=FoodWasteManagement
   PORT=5000
   PUBLIC_ORIGIN=http://localhost:5173
   ADMIN_ORIGIN=http://localhost:5174
   ```
3. *(Optional)* Only if you want to change the default local ports/URLs, copy `frontend\.env.example` to `frontend\.env` and `admin\.env.example` to `admin\.env`. For standard localhost setup, you can skip this.

---

### Step 5: Install Dependencies
Install packages for the root project, `backend`, `frontend`, and `admin`:

```powershell
Set-Location D:\Project\food_waste_management
npm.cmd install
npm.cmd run install:all
```

*(Wait until all installations finish without errors.)*

---

### Step 6: Start the Project Locally
Run all three servers (Backend API, Public Website, and Admin Panel) together from the project root:

```powershell
Set-Location D:\Project\food_waste_management
npm.cmd run dev
```

You should see output from `[API]`, `[PUBLIC]`, and `[ADMIN]`, including `Connected to MySQL` and `FWMS API running on http://localhost:5000`.

<details>
<summary>Alternative: Start each server in 3 separate PowerShell windows</summary>

```powershell
# Terminal 1 — Backend API (http://localhost:5000)
Set-Location D:\Project\food_waste_management\backend
npm.cmd start

# Terminal 2 — Public Website (http://localhost:5173)
Set-Location D:\Project\food_waste_management\frontend
npm.cmd run dev

# Terminal 3 — Admin Panel (http://localhost:5174)
Set-Location D:\Project\food_waste_management\admin
npm.cmd run dev
```

</details>

Once running, open these links in your browser:
- **Public Website:** [http://localhost:5173](http://localhost:5173)
- **Admin Panel:** [http://localhost:5174](http://localhost:5174)
- **Backend Health Check:** [http://localhost:5000](http://localhost:5000) *(displays `Server working`)*

---

### Step 7: Create Your Admin Account (First Run Only) & Try the App
1. When the backend starts for the very first time (with no admin in `FWMS_Admin`), it generates a one-time setup code and prints its location in the terminal, for example:
   `First admin setup code saved to C:\Users\<YourUsername>\FWMS-setup-code.txt`
2. Open [http://localhost:5174](http://localhost:5174). You will see the **Create Administrator Account** form.
3. Open `FWMS-setup-code.txt` from your Windows user folder (`%USERPROFILE%\FWMS-setup-code.txt`), copy the code, and enter:
   - **Setup Code**
   - **Display Name**
   - **Email Address**
   - **Password** *(must be **12 to 128 characters**)*
4. Submit to sign in. Once created, the setup code file is deleted automatically; on future visits, simply sign in with your email and password.
5. **Try the full flow:**
   - Open [http://localhost:5173/donate](http://localhost:5173/donate) and submit a food donation (pick a **future** expiry date/time).
   - Switch to [http://localhost:5174](http://localhost:5174), refresh, find the new `Pending` donation, click **Assign Pickup** (needs at least one volunteer in **Manage Volunteers**), and then click **Distribute** (needs at least one NGO in **Manage NGOs**) and enter the actual number of people served.

---

## Lint & Production Builds

Run ESLint and Vite production builds for both `frontend/` and `admin/`:

```powershell
# From project root
Set-Location D:\Project\food_waste_management
npm.cmd run lint
npm.cmd run build

# Or per app
Set-Location D:\Project\food_waste_management\frontend; npm.cmd run lint; npm.cmd run build
Set-Location D:\Project\food_waste_management\admin; npm.cmd run lint; npm.cmd run build
```

---

## API Reference

### Public Endpoints (`/api/public/*`, `credentials: false`)
| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Backend health check (`Server working`) |
| `GET` | `/api/public/stats` | Aggregated non-PII donation, kg, `people_served`, NGO, volunteer counts & top 8 food categories |
| `GET` | `/api/public/ngos` | Public partner NGO list (`ngo_id`, `ngo_name`, `location` only) |
| `POST` | `/api/public/donations` | Transactional public food donation creation (returns `donation_id`, `status: 'Pending'`, `message`) |
| `POST` | `/api/public/volunteers` | Public volunteer registration into `Volunteer` |
| `POST` | `/api/public/contact` | Store contact inquiry in `Contact_Message` |

### Admin Endpoints (Requires `:5174` Origin, `X-FWMS-Admin: 1`, and valid `fwms_session` HttpOnly JWT cookie)
| Method | Path | Description |
|---|---|---|
| `GET` / `POST` | `/auth/setup` | Check setup requirement / create initial admin with local setup code |
| `POST` | `/auth/login` | Admin credential verification + rate limit (8 attempts/min) |
| `POST` | `/auth/logout` | Invalidate server session and clear cookie |
| `GET` / `PUT` | `/auth/me` | Read or update admin display name |
| `GET` | `/donations` | Full donation list with donor contact, pickup address, notes, volunteer, and preferred/distributed NGO details |
| `POST` | `/add-donation` | Admin donation entry (`201`) |
| `POST` | `/pickup` | Transactional pickup assignment (`Pending` → `Picked` via `trg_after_pickup`) |
| `POST` | `/distribution` | Transactional distribution recording with actual `people_served` (`Picked` → `Distributed` via `trg_after_distribution`) |
| `GET` / `POST` | `/donors`, `/ngos`, `/volunteers` | List or create directory records |
| `PUT` / `DELETE` | `/donors/:id`, `/ngos/:id`, `/volunteers/:id` | Update or delete unlinked directory records (`409` if linked to history) |
| `GET` | `/pending`, `/total-food` | Legacy stored procedure wrappers (`get_pending_donations`, `total_food_quantity`) |
| `GET` | `/api/admin/analytics` | Live dashboard KPIs, monthly trends, food breakdown, top donors, and cursor reports |
| `GET` | `/api/admin/messages` | View `Contact_Message` inquiries |
| `PATCH` | `/api/admin/messages/:id` | Update `Contact_Message` status (`New`, `Read`, `Resolved`) |

## Authentication & Security Architecture
- **Port & Origin Isolation**: Public APIs allow `http://localhost:5173` (`127.0.0.1:5173`) with `credentials: false`. Admin APIs strictly require `Origin` in `{http://localhost:5174, http://127.0.0.1:5174}` and the custom header `X-FWMS-Admin: 1` on all requests, preventing `:5173` from issuing cross-port credentialed admin requests even though browsers share `localhost` cookies across ports.
- **Session & Password Security**: Passwords use salted `crypto.scrypt`; sessions use HS256 JWTs stored in `HttpOnly; SameSite=Strict` cookies with an in-memory session allowlist invalidated on logout or backend restart.
- **Database Integrity**: All SQL statements use parameterized bindings; triggers enforce positive quantities, future expiry times, automatic status transitions, and prevent reverting `Distributed` donations.

## Troubleshooting
- **`npm` is blocked in PowerShell ("running scripts is disabled")**: Use `npm.cmd` (for example `npm.cmd run dev`), which works without changing PowerShell execution policy.
- **Port already in use (`strictPort: true`)**: Stop any previous Node/Vite process occupying `5000`, `5173`, or `5174` before running `npm.cmd run dev`.
- **Database connection failed**: Make sure the MySQL service is running, the `FoodWasteManagement` database exists, and `DB_USER` / `DB_PASSWORD` in `backend/.env.txt` are correct.
- **Tables or procedures missing errors**: Re-run the 4 SQL scripts from Step 3 in exact order (`create_tables.sql` → `triggers.sql` → `procedures.sql` → `migrations/001_public_features.sql`).
- **Setup code rejected or file missing**: If the backend restarted before you finished setup, a new code was written to `C:\Users\<YourUsername>\FWMS-setup-code.txt`. Open the latest file and refresh `http://localhost:5174`.
- **Expired food rejected**: `trg_check_expiry` and the API reject donations whose `expiry_time` is in the past relative to MySQL `NOW()`. Choose a future date and time.
