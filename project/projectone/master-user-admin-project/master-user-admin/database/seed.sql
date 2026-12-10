USE user_admin;
INSERT INTO users (name,email,password_hash,age,gender,country,languages_json,skills_json,bio,date,employment_status,company_name)
VALUES
('Peter Parker','peter@example.com',NULL,25,'male','USA','["english"]','["JavaScript","React","Node.js"]','Friendly neighborhood developer','2026-01-10','employed','Daily Bugle'),
('Miles Morales','miles@example.com',NULL,21,'male','USA','["english","spanish"]','["React","SQL"]','Frontend developer','2026-02-12','student',NULL),
('Gwen Stacy','gwen@example.com',NULL,24,'female','USA','["english"]','["JavaScript","MongoDB"]','Full-stack developer','2026-03-18','freelancer',NULL);
