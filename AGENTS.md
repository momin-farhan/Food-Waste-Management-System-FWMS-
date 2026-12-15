# Repository Guidelines

## Project Structure

- `frontend/` is the **Public User Website** (`http://localhost:5173`, `strictPort: true`). Keep screens in `frontend/src/pages/`, shared UI in `frontend/src/Components/` (capital C), API client in `frontend/src/services/`, FAQ data in `frontend/src/data/`, and imported assets in `frontend/src/assets/`.
- `admin/` is the **Private Admin Panel** (`http://localhost:5174`, `strictPort: true`). Keep screens in `admin/src/pages/`, shared components in `admin/src/Components/`, shell layout in `admin/src/layouts/`, context providers in `admin/src/context/`, and API client in `admin/src/services/`.
- `backend/server.js` runs the Express API (`http://localhost:5000`), mounts `backend/publicRoutes.js` at `/api/public`, mounts `backend/admin.js` for isolated admin authentication and directory CRUD, and connects to MySQL via `backend/db.js`.
- `database/` contains `create_tables.sql`, `triggers.sql`, `procedures.sql`, `insert_into_table.sql`, `sql_queries.sql`, `admin.sql` (applied automatically on backend startup), and `migrations/` (backward-compatible schema migrations such as `001_public_features.sql`).

## Local Setup and Commands

Use Windows PowerShell. Run `npm.cmd install` (or `npm.cmd ci`) in root, `backend/`, `frontend/`, and `admin/`.

Create and select the MySQL database `FoodWasteManagement`. Run `create_tables.sql`, `triggers.sql`, `procedures.sql`, and `migrations/001_public_features.sql` in that order. Optionally load `insert_into_table.sql` in a development database.

In `backend/`, copy `.env.example` to `.env.txt` only if absent. Copy `.env.example` to `.env` in `frontend/` and `admin/` if overriding default local URLs. Never commit credentials or `FWMS-setup-code.txt`.

| Directory | Command | Purpose |
|---|---|---|
| `.` (root) | `npm.cmd run dev` | Start Backend (5000), Public (5173), and Admin (5174) concurrently |
| `.` (root) | `npm.cmd run build` | Build both `frontend/dist/` and `admin/dist/` |
| `backend/` | `npm.cmd start` | Start Express on port 5000 |
| `frontend/` | `npm.cmd run dev` | Start Public Website at `http://localhost:5173` |
| `admin/` | `npm.cmd run dev` | Start Admin Panel at `http://localhost:5174` |
| `frontend/` & `admin/` | `npm.cmd run lint` / `npm.cmd run build` | Lint with ESLint and build production bundles |

## Coding Style

Use two spaces for JavaScript and JSX, four for SQL. Use ES modules in React (`frontend/` and `admin/`) and CommonJS in Express (`backend/`). Name components and their files in PascalCase, handlers in camelCase, and SQL columns in snake_case. Bind SQL values with placeholders.

## Testing

No automated test runner is configured (`backend` `npm test` is a placeholder). Run `npm.cmd run lint` and `npm.cmd run build` in both `frontend/` and `admin/`, verify public submission + admin sign-in, protected routes, Pending → Picked → Distributed transitions with actual `people_served`, and logout.
