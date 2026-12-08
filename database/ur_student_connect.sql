-- ============================================================================
-- UR Student Connect - Database Setup Script
-- University of Rwanda Student Community Platform
-- ============================================================================

-- 1. Create the database if it doesn't already exist
CREATE DATABASE IF NOT EXISTS ur_student_connect
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Select the database for subsequent table operations
USE ur_student_connect;

-- 3. Create the users table for account authentication
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Create the exchange table for student resource exchange listings
--    exchange.user_id references users.id — each listing belongs to one authenticated student
CREATE TABLE IF NOT EXISTS exchange (
  id          INT           AUTO_INCREMENT PRIMARY KEY,
  user_id     INT           NOT NULL,
  title       VARCHAR(200)  NOT NULL,
  description TEXT          NOT NULL,
  item_needed VARCHAR(200)  NOT NULL,
  status      VARCHAR(20)   NOT NULL DEFAULT 'active',
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_exchange_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
