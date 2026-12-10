# Admin User Dashboard

Production-style React + Node.js + Express + MySQL interview project covering server-side tables, JWT access/refresh authentication, refresh rotation, multi-session limits, inactivity logout, Joi validation, optimistic locking, transactions, file upload, Docker Compose and tests.

## Local

1. Create `backend/.env` from `.env.example`.
2. Create the MySQL database and run `database/schema.sql`.
3. `cd backend && npm install && npm run dev`
4. `cd frontend && npm install && npm run dev`

## Docker

`docker compose up --build`

Frontend: http://localhost:5173
Backend: http://localhost:5000/api/health

## Test

`cd backend && npm test`

## Important

Change JWT secrets before any real deployment. The database seed creates roles/permissions only; create the first ADMIN through SQL or an authenticated bootstrap process before normal use.
