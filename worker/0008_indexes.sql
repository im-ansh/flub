-- Performance indexes to reduce row reads on D1
-- Every query that filters by a column needs an index on that column

-- Messages: queried by channel_id on every chat load
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel_id);

-- Messages: queried by user_id for bookmarks/pins
CREATE INDEX IF NOT EXISTS idx_messages_user ON messages(user_id);

-- Messages: queried by timestamp for ordering
CREATE INDEX IF NOT EXISTS idx_messages_channel_ts ON messages(channel_id, timestamp);

-- Channels: queried by server_id when loading a server
CREATE INDEX IF NOT EXISTS idx_channels_server ON channels(server_id);

-- Server members: queried by server_id and user_id
CREATE INDEX IF NOT EXISTS idx_server_members_server ON server_members(server_id);
CREATE INDEX IF NOT EXISTS idx_server_members_user ON server_members(user_id);

-- Bookmarks: queried by user_id on every bookmark fetch
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_message ON bookmarks(message_id);

-- Read receipts: queried by user_id + channel_id
CREATE INDEX IF NOT EXISTS idx_read_receipts_user ON read_receipts(user_id);
CREATE INDEX IF NOT EXISTS idx_read_receipts_channel ON read_receipts(user_id, channel_id);

-- DM channels: queried by user1_id and user2_id
CREATE INDEX IF NOT EXISTS idx_dm_channels_user1 ON dm_channels(user1_id);
CREATE INDEX IF NOT EXISTS idx_dm_channels_user2 ON dm_channels(user2_id);

-- Followers: queried by follower_id and following_id
CREATE INDEX IF NOT EXISTS idx_followers_follower ON followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following ON followers(following_id);

-- Kanban tasks: queried by server_id
CREATE INDEX IF NOT EXISTS idx_kanban_tasks_server ON kanban_tasks(server_id);

-- Discussion rooms: queried by server_id
CREATE INDEX IF NOT EXISTS idx_discussion_rooms_server ON discussion_rooms(server_id);

-- Message reactions: queried by message_id
