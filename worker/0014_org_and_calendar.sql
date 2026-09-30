-- Organization fields
ALTER TABLE users ADD COLUMN org_name TEXT;
ALTER TABLE users ADD COLUMN org_email TEXT;

-- Google Calendar integration
ALTER TABLE users ADD COLUMN google_calendar_token TEXT;
ALTER TABLE users ADD COLUMN google_calendar_refresh_token TEXT;
ALTER TABLE users ADD COLUMN google_calendar_connected INTEGER DEFAULT 0;
