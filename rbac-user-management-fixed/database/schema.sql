CREATE DATABASE IF NOT EXISTS rbac_user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rbac_user_management;

CREATE TABLE IF NOT EXISTS countries (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS states (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, country_id INT UNSIGNED NOT NULL, name VARCHAR(100) NOT NULL,
 UNIQUE KEY uq_state(country_id,name),
 CONSTRAINT fk_states_country FOREIGN KEY(country_id) REFERENCES countries(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS cities (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, state_id INT UNSIGNED NOT NULL, name VARCHAR(100) NOT NULL,
 UNIQUE KEY uq_city(state_id,name),
 CONSTRAINT fk_cities_state FOREIGN KEY(state_id) REFERENCES states(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL, date_of_birth DATE NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 role ENUM('admin','user') NOT NULL DEFAULT 'user',
 gender ENUM('male','female','other') NULL, about TEXT NULL,
 profile_photo_file_id BIGINT UNSIGNED NULL,
 country_id INT UNSIGNED NULL, state_id INT UNSIGNED NULL, city_id INT UNSIGNED NULL,
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_user_name(name), INDEX idx_user_created(created_at),
 CONSTRAINT fk_users_country FOREIGN KEY(country_id) REFERENCES countries(id) ON DELETE SET NULL,
 CONSTRAINT fk_users_state FOREIGN KEY(state_id) REFERENCES states(id) ON DELETE SET NULL,
 CONSTRAINT fk_users_city FOREIGN KEY(city_id) REFERENCES cities(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS stored_files (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 owner_user_id BIGINT UNSIGNED NOT NULL,
 storage_name VARCHAR(255) NOT NULL UNIQUE,
 original_name VARCHAR(255) NOT NULL,
 mime_type VARCHAR(120) NOT NULL,
 size_bytes BIGINT UNSIGNED NOT NULL,
 purpose ENUM('profile','document','employment_logo') NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_file_owner FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_file_owner(owner_user_id)
);
CREATE TABLE IF NOT EXISTS user_hobbies (
 user_id BIGINT UNSIGNED NOT NULL, hobby VARCHAR(60) NOT NULL, PRIMARY KEY(user_id,hobby),
 CONSTRAINT fk_hobby_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS user_skills (
 user_id BIGINT UNSIGNED NOT NULL, skill VARCHAR(80) NOT NULL, PRIMARY KEY(user_id,skill),
 CONSTRAINT fk_skill_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS employment_details (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 company_name VARCHAR(150) NOT NULL, job_title VARCHAR(150) NOT NULL,
 employment_type VARCHAR(60) NULL, currently_working BOOLEAN NOT NULL DEFAULT FALSE,
 work_mode VARCHAR(60) NULL, experience_level VARCHAR(60) NULL, description TEXT NULL,
 company_logo_file_id BIGINT UNSIGNED NULL,
 CONSTRAINT fk_employment_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_employment_logo FOREIGN KEY(company_logo_file_id) REFERENCES stored_files(id) ON DELETE SET NULL,
 INDEX idx_employment_user(user_id)
);
CREATE TABLE IF NOT EXISTS employment_skills (
 employment_id BIGINT UNSIGNED NOT NULL, skill VARCHAR(80) NOT NULL, PRIMARY KEY(employment_id,skill),
 CONSTRAINT fk_emp_skill FOREIGN KEY(employment_id) REFERENCES employment_details(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS employment_benefits (
 employment_id BIGINT UNSIGNED NOT NULL, benefit VARCHAR(80) NOT NULL, PRIMARY KEY(employment_id,benefit),
 CONSTRAINT fk_emp_benefit FOREIGN KEY(employment_id) REFERENCES employment_details(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS user_documents (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 file_id BIGINT UNSIGNED NOT NULL,
 CONSTRAINT fk_doc_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 CONSTRAINT fk_doc_file FOREIGN KEY(file_id) REFERENCES stored_files(id) ON DELETE CASCADE,
 UNIQUE KEY uq_doc_file(file_id)
);
CREATE TABLE IF NOT EXISTS refresh_tokens (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 token_hash CHAR(64) NOT NULL UNIQUE, expires_at DATETIME NOT NULL, revoked_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_refresh_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_refresh_user(user_id)
);
CREATE TABLE IF NOT EXISTS password_otps (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 otp_hash CHAR(64) NOT NULL, expires_at DATETIME NOT NULL,
 attempts TINYINT UNSIGNED NOT NULL DEFAULT 0, used_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_otp_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 INDEX idx_otp_user(user_id,created_at)
);

INSERT IGNORE INTO countries(id,name) VALUES (1,'India');
INSERT IGNORE INTO states(id,country_id,name) VALUES
 (1,1,'Gujarat'),(2,1,'Maharashtra'),(3,1,'Rajasthan');
INSERT IGNORE INTO cities(id,state_id,name) VALUES
 (1,1,'Ahmedabad'),(2,1,'Surat'),(3,1,'Vadodara'),(4,2,'Mumbai'),(5,2,'Pune'),(6,3,'Jaipur');
