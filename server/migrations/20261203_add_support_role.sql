-- add support role to user accounts
USE ticket_system;

ALTER TABLE users
  MODIFY COLUMN role ENUM('admin', 'user', 'support') NULL DEFAULT 'user';
