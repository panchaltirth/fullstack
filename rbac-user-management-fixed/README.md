# RBAC User & Employee Management — corrected full-stack project

Stack: React 18 + Vite + React Router + Axios + Node 20 + Express + MySQL 8.

## Run locally

### A. Database
Run the complete SQL file in MySQL Workbench:
`database/schema.sql`

It creates the database `rbac_user_management`, all tables, and sample India location data.

### B. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and strong random JWT secrets.
npm install
npm run seed:admin
npm run dev
```
Default first admin: `admin@example.com` / `Admin@12345`.
Change it immediately using Admin → My Profile → Change Password.

For real email OTP, configure SMTP settings in `.env`. When SMTP is absent, the OTP is logged to the backend terminal for local development only.

### C. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Implemented behavior
- One shared login page for Admin and User.
- Admin-only account creation. There is no public registration endpoint or page.
- A logged-in User who manually visits any `/admin/*` URL is redirected to `/user/dashboard`.
- A logged-in Admin who visits `/user/*` is redirected to `/admin/dashboard`.
- Backend checks JWT and role on every protected API. Frontend route guards are not treated as security.
- Access JWT is kept in memory; refresh JWT is HttpOnly cookie, hashed in database, rotated atomically, and reuse revokes all active refresh sessions for that user.
- Password reset OTP is hashed, single-use, expires in 10 minutes, limited by attempts, 60-second per-account resend cooldown, and per-IP rate limits.
- Profile photo, multiple user documents, and per-employment company logo uploads.
- Private files are not publicly served. Download API checks ownership or Admin role.
- Dynamic employment records support add/remove, multi-select skills, checkbox benefits, radio work mode, and company logo.
- User can view and edit their own profile, hobbies, skills, employment, profile photo, and documents. User cannot change role, email or password through profile edit.
- Admin can create, list, search, filter, sort, view, edit and delete users, and edit own profile/password.
- MySQL connection pool, parameterized queries, SQL sort allowlist, transactions, Joi API validation, frontend Joi validation, Multer file validation, centralized error handling, CORS and Helmet.
- Axios request/response interceptors with single-flight refresh to avoid parallel refresh races.

## File upload notes
Uploads are stored under `backend/private_uploads` and are served only through `/api/files/:fileId`. Do not expose that directory as a static folder. In production, configure HTTPS and move files to private object storage.

## Production deployment checklist
Use HTTPS, set `COOKIE_SECURE=true`, replace all secrets, configure SMTP, configure reverse proxy/body limits, add monitoring/backups, and run security testing. This project is designed to run locally; review your hosting environment before public deployment.
