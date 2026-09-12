-- Update users table with new profile fields
ALTER TABLE users ADD COLUMN institution TEXT;
ALTER TABLE users ADD COLUMN website TEXT;
ALTER TABLE users ADD COLUMN public_profile BOOLEAN DEFAULT TRUE;

-- Drop friend requests
DROP TABLE IF EXISTS friend_requests;

-- Create followers table
CREATE TABLE followers (
  follower_id TEXT NOT NULL,
  following_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
);
