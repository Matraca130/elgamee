CREATE TABLE map_chat (
  user_id TEXT PRIMARY KEY NOT NULL,
  id TEXT NOT NULL,
  question TEXT NOT NULL,
  context TEXT NOT NULL,
  answer TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
