-- Add custom status fields to users table
ALTER TABLE users ADD COLUMN custom_status_text TEXT;
ALTER TABLE users ADD COLUMN custom_status_emoji TEXT;
