-- Migration 0012: Linear Integration and Push/Pull Diagnostics
CREATE TABLE IF NOT EXISTS linear_integrations (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  workspace_id TEXT,
  workspace_name TEXT,
  workspace_key TEXT,
  workspace_url TEXT,
  team_id TEXT,
  team_name TEXT,
  team_key TEXT,
  sync_status TEXT DEFAULT "synced",
  last_sync_error TEXT,
  last_sync_at DATETIME,
  created_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS linear_sync_logs (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  action TEXT NOT NULL,
  status TEXT NOT NULL,
  message TEXT NOT NULL,
  error_details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_linear_server ON linear_integrations(server_id);
CREATE INDEX IF NOT EXISTS idx_linear_logs_server ON linear_sync_logs(server_id);

ALTER TABLE kanban_tasks ADD COLUMN linear_issue_id TEXT;
ALTER TABLE kanban_tasks ADD COLUMN linear_identifier TEXT;
ALTER TABLE kanban_tasks ADD COLUMN linear_url TEXT;
ALTER TABLE kanban_tasks ADD COLUMN linear_priority INTEGER DEFAULT 0;
