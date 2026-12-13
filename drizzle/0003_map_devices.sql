CREATE TABLE map_devices (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  code_hash TEXT UNIQUE,
  verifier_hash TEXT,
  token_hash TEXT UNIQUE,
  CHECK (
    (code_hash IS NOT NULL AND verifier_hash IS NOT NULL AND token_hash IS NULL)
    OR (code_hash IS NULL AND verifier_hash IS NULL AND token_hash IS NOT NULL)
  )
);
--> statement-breakpoint
CREATE INDEX map_devices_account ON map_devices (user_id, created_at);
--> statement-breakpoint
CREATE INDEX map_devices_expiry ON map_devices (expires_at);
