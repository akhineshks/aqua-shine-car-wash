
-- Run once as a MySQL administrator.
-- Tables are managed automatically by Spring Boot.
-- Replace the placeholder with a strong, unique password.

CREATE DATABASE IF NOT EXISTS aqua_shine
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'aqua_app'@'localhost'
  IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';

GRANT ALL PRIVILEGES ON aqua_shine.*
  TO 'aqua_app'@'localhost';

FLUSH PRIVILEGES;
