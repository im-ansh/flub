-- Migration 0013: Notion Integration and 2-Way Sync
CREATE TABLE IF NOT EXISTS notion_integrations (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL UNIQUE,
  access_token TEXT NOT NULL,
  workspace_id TEXT,
  workspace_name TEXT,
  workspace_icon TEXT,
  bot_id TEXT,
  owner_user_id TEXT,
  selected_database_id TEXT,
  selected_database_name TEXT,
  sync_status TEXT DEFAULT "synced",
  last_sync_error TEXT,
  last_sync_at DATETIME,
  created_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notion_sync_logs (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  action TEXT NOT NULL,
  status TEXT NOT NULL,
  message TEXT NOT NULL,
  error_details TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notion_server ON notion_integrations(server_id);
CREATE INDEX IF NOT EXISTS idx_notion_logs_server ON notion_sync_logs(server_id);

ALTER TABLE kanban_tasks ADD COLUMN notion_page_id TEXT;
ALTER TABLE kanban_tasks ADD COLUMN notion_page_url TEXT;
