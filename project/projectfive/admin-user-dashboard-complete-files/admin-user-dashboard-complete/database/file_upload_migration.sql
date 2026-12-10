-- Run this once on an existing database.
-- Fresh installations already get file_type from schema.sql.

ALTER TABLE user_files
ADD COLUMN file_type ENUM('AVATAR', 'GALLERY')
NOT NULL DEFAULT 'GALLERY';

-- If the database already contains legacy avatar rows from the old
-- avatar-only implementation, review them and mark the correct row
-- for each user as AVATAR before using the new gallery UI.
