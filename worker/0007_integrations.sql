DROP TABLE IF EXISTS server_integrations;
CREATE TABLE server_integrations (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  metadata TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_integrations_server ON server_integrations(server_id);
