CREATE TABLE IF NOT EXISTS server_roles (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#99aab5',
  position INTEGER DEFAULT 0,
  is_default BOOLEAN DEFAULT FALSE,
  permissions TEXT DEFAULT '{}',
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);

ALTER TABLE server_members ADD COLUMN role_id TEXT;

CREATE TABLE IF NOT EXISTS friend_requests (
  id TEXT PRIMARY KEY,
  from_user_id TEXT NOT NULL,
  to_user_id TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
