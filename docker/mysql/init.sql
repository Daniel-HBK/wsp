-- Create database if not exists
CREATE DATABASE IF NOT EXISTS scraping_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Grant privileges
GRANT ALL PRIVILEGES ON scraping_db.* TO 'scraping_user'@'%';
FLUSH PRIVILEGES;

-- Use the database
USE scraping_db;

-- Add any initial data or configurations here if needed
