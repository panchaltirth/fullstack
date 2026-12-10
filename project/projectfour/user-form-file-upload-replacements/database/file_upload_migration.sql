USE admin_dashboard;

-- Run this migration only if file_type does not already exist.
-- The users JSON fields (phone_numbers, addresses, experience, hobbies)
-- are expected to already exist in the current project database.

ALTER TABLE user_files
  ADD COLUMN file_type ENUM('AVATAR','GALLERY') NOT NULL DEFAULT 'GALLERY';

-- Existing rows are treated as gallery files unless you know that they are avatars.
-- If the current database contains the old single-avatar implementation,
-- run this after inspecting the rows and mark the appropriate rows as AVATAR.
