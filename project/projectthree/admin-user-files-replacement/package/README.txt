REPLACEMENT FILES - users.avatar + users.gallery JSON

1. Run SQL first:

ALTER TABLE users
ADD COLUMN avatar VARCHAR(500) NULL,
ADD COLUMN gallery JSON NULL;

2. Replace backend files:
- backend/src/middleware/upload.js
- backend/src/routes/user.routes.js
- backend/src/controllers/user.controller.js
- backend/src/services/user.service.js
- backend/src/repositories/user.repository.js
- backend/src/validators/user.validator.js

3. Replace frontend files:
- frontend/src/components/UserForm.jsx
- frontend/src/services/user.service.js

4. The new admin create/edit flow sends user fields + avatar/gallery in ONE multipart/form-data request.

5. Existing files are read from users.avatar and users.gallery. Opening/deleting an existing file uses authenticated admin endpoints:
GET    /api/admin/users/:id/files/avatar
GET    /api/admin/users/:id/files/gallery/:index
DELETE /api/admin/users/:id/files/avatar
DELETE /api/admin/users/:id/files/gallery/:index

6. The old user_files table is NOT used by this new admin user flow. Do not drop it until you have verified the new flow works. Old /files routes may still exist elsewhere in the project.

7. Uploaded physical files remain under backend/src/uploads/users, matching the existing multer setup.
