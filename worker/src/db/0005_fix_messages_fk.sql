-- Disable foreign key checks for this transaction (Note: D1 might ignore this, but we'll recreate anyway)
PRAGMA foreign_keys=off;

-- Create new messages table without the channel_id foreign key constraint
CREATE TABLE messages_new (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  edited BOOLEAN DEFAULT FALSE,
  attachments TEXT,
  reply_to_id TEXT,
  is_pinned BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Copy data
INSERT INTO messages_new SELECT * FROM messages;

-- Drop old and rename
DROP TABLE messages;
ALTER TABLE messages_new RENAME TO messages;

PRAGMA foreign_keys=on;
