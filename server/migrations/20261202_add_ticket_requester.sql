-- add requester information to tickets
USE ticket_system;

ALTER TABLE tickets
  ADD COLUMN requester VARCHAR(255) NOT NULL DEFAULT '' AFTER status;

ALTER TABLE tickets
  ALTER COLUMN requester DROP DEFAULT;

CREATE INDEX idx_tickets_requester ON tickets (requester);
