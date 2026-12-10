# Master User Management Admin

A production-style learning project for mastering complex React forms and admin dashboards.

## What this project covers

### React form
- React Hook Form
- Joi validation via `@hookform/resolvers/joi`
- Text, email, password, number, select, radio, checkbox, date, textarea
- react-select multi-select
- Dynamic nested experiences with `useFieldArray`
- Conditional/dependent fields
- Single and multiple file uploads
- Existing-file display/removal during edit
- Dirty state and reset
- Server-side validation errors

### Admin table
- AG Grid Community
- Server-side pagination
- Server-side search with debounce
- Server-side filtering
- Server-side sorting
- Page-size selection
- Client-side row selection
- Selection retained across pages
- Bulk delete
- Inline editing
- Custom avatar/document renderers
- Column visibility

### Data fetching
- TanStack Query
- Query keys
- Query/mutation hooks
- Cache invalidation
- Direct cache updates for inline edit/delete
- Optimistic bulk delete with rollback
- Query cancellation with AbortSignal
- Retry/error configuration

### Production UX
- URL-synchronized table state
- Loading, empty and error states
- Toast notifications
- Confirmation dialog
- API error normalization
- Request/response Axios interceptors

## Architecture

```text
client/
  src/
    api/                 Axios + API functions
    components/
      UserForm/          RHF form + field components
      UserTable/         AG Grid + toolbar
    hooks/               TanStack Query hooks
    pages/               Page composition + URL state
    validation/          Joi schemas

server/
  src/
    config/              Environment + database pool
    controllers/         Request orchestration
    middleware/          Upload + error middleware
    routes/              API routes
    utils/               DB/file helpers
  uploads/               Local development file storage

database/
  schema.sql             MySQL schema + indexes
```

## Setup

### 1. Database

Create a MySQL database and run:

```bash
mysql -u root -p < database/schema.sql
```

### 2. Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Server runs on `http://localhost:5000`.

### 3. Client

```bash
cd client
npm install
npm run dev
```

Client runs on the Vite URL, normally `http://localhost:5173`.

## URL state example

```text
/users?page=2&limit=20&search=john&country=India&gender=male&sortBy=name&sortOrder=asc
```

Opening or sharing this URL restores the same table state.

## API contract

`GET /api/users?page=1&limit=20&search=john&country=India&gender=male&sortBy=name&sortOrder=asc`

Response:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

Other endpoints:

- `POST /api/users` multipart create
- `PUT /api/users/:id` multipart update
- `DELETE /api/users/:id`
- `DELETE /api/users` bulk delete `{ "ids": [1,2,3] }`
- `PATCH /api/users/:id/inline` `{ "field": "name", "value": "Peter" }`

## Learning order

1. Run the project as-is.
2. Study `UserForm.jsx` and the RHF field registration.
3. Study `useFieldArray` for experiences.
4. Study `users.api.js` and the query hooks.
5. Study URL state in `UsersPage.jsx`.
6. Study `UserTable.jsx` and server-side query parameters.
7. Study `users.controller.js` and SQL filtering/sorting/pagination.
8. Add your own field and carry it through frontend → FormData → backend → database → table.
9. Add another filter and another sortable column.

The goal is not merely to copy the project. Use it as a reference implementation and then rebuild individual parts yourself.
