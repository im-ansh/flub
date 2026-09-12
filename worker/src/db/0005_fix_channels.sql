PRAGMA foreign_keys=off;

CREATE TABLE channels_new (
  id TEXT PRIMARY KEY,
  server_id TEXT,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'text',
  category_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
);
INSERT INTO channels_new SELECT * FROM channels;
DROP TABLE channels;
ALTER TABLE channels_new RENAME TO channels;

INSERT OR IGNORE INTO channels (id, server_id, name, type) 
SELECT id, NULL, 'dm', 'dm' FROM dm_channels;

PRAGMA foreign_keys=on;
