CREATE DATABASE IF NOT EXISTS user_admin;
USE user_admin;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  age INT NULL,
  gender ENUM('male','female','other') NOT NULL DEFAULT 'male',
  country VARCHAR(80) NOT NULL,
  languages_json JSON NOT NULL,
  skills_json JSON NOT NULL,
  bio TEXT NULL,
  date DATE NULL,
  employment_status ENUM('student','employed','freelancer','unemployed') NOT NULL DEFAULT 'employed',
  company_name VARCHAR(160) NULL,
  profile_picture_url VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_users_name (name),
  INDEX idx_users_country (country),
  INDEX idx_users_gender (gender),
  INDEX idx_users_date (date)
);

CREATE TABLE IF NOT EXISTS user_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  url VARCHAR(500) NOT NULL,
  mimetype VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_documents_user (user_id),
  CONSTRAINT fk_documents_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS experiences (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  gender ENUM('male','female','other') NOT NULL DEFAULT 'male',
  languages_json JSON NOT NULL,
  skills_json JSON NOT NULL,
  date DATE NULL,
  single_file_url VARCHAR(500) NULL,
  single_file_name VARCHAR(255) NULL,
  single_file_mimetype VARCHAR(120) NULL,
  PRIMARY KEY (id),
  INDEX idx_experiences_user (user_id),
  CONSTRAINT fk_experiences_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS experience_files (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  experience_id BIGINT UNSIGNED NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  url VARCHAR(500) NOT NULL,
  mimetype VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_experience_files_experience (experience_id),
  CONSTRAINT fk_experience_files_experience FOREIGN KEY (experience_id) REFERENCES experiences(id) ON DELETE CASCADE
);
