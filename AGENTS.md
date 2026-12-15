# Repository Guidelines

## Project Structure

- `frontend/src/App.jsx` defines React routes. Keep screens in `pages/`, shared UI in `Components/` (capital C), imported assets in `assets/`, and static files in `frontend/public/`.
- `backend/server.js` handles donation workflows. `backend/admin.js` manages authentication and directories. `backend/db.js` connects to MySQL.
- `database/` contains schema, triggers, procedures, sample data and analysis queries. The backend applies `admin.sql` on startup.

## Local Setup and Commands

Use separate PowerShell terminals for `backend/` and `frontend/`. Run `npm.cmd ci` in each directory to install locked dependencies.

Create and select the MySQL database `FoodWasteManagement`. Run `create_tables.sql`, `triggers.sql` and `procedures.sql` in that order. Optionally load `insert_into_table.sql` in a development database.

In `backend/`, copy `.env.example` to `.env.txt` only if the latter is absent. Configure local credentials. Never commit credentials or `FWMS-setup-code.txt`.

| Directory | Command | Purpose |
|---|---|---|
| `backend/` | `npm.cmd start` | Start Express on port 5000 |
| `frontend/` | `npm.cmd run dev` | Start Vite at http://localhost:5173 |
| `frontend/` | `npm.cmd run lint` | Check JavaScript and JSX with ESLint |
| `frontend/` | `npm.cmd run build` | Generate the production bundle in `dist/` |

## Coding Style

Use two spaces for JavaScript and JSX, four for SQL. Use ES modules in React and CommonJS in Express. Name components and their files in PascalCase, handlers in camelCase and SQL columns in snake_case. Bind SQL values with placeholders.

## Testing

No automated test framework, naming convention or coverage threshold is configured. Backend `npm test` is a failing placeholder. Run frontend lint and build, then check sign-in, protected routes and logout. The sample donations are all distributed. Create a fresh donation with future expiry and verify Pending → Picked → Distributed.

## Commits and Pull Requests

Follow the recent imperative commit style, such as `Add volunteer search`. Keep changes focused. Describe behavior changes, link relevant issues, list verification steps and document SQL execution order. Include redacted desktop and mobile screenshots for UI changes.
