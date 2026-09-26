-- Migration 0011: GitHub Repositories & Access-Only Discussion Rooms
ALTER TABLE discussion_rooms ADD COLUMN is_private INTEGER DEFAULT 0;
ALTER TABLE discussion_rooms ADD COLUMN allowed_members TEXT DEFAULT '[]';
ALTER TABLE discussion_rooms ADD COLUMN attached_repo TEXT;

CREATE TABLE IF NOT EXISTS github_repositories (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  room_id TEXT,
  repo_name TEXT NOT NULL,
  branch TEXT NOT NULL DEFAULT 'main',
  token TEXT,
  description TEXT,
  attached_to TEXT DEFAULT 'kanban',
  abstained_users TEXT DEFAULT '[]',
  user_permissions TEXT DEFAULT '{}',
  created_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_gh_repos_server ON github_repositories(server_id);
CREATE INDEX IF NOT EXISTS idx_gh_repos_room ON github_repositories(room_id);
