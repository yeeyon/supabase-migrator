-- SQLite schema for migration history and logs

CREATE TABLE IF NOT EXISTS migrations (
  id TEXT PRIMARY KEY,
  source_url_hash TEXT NOT NULL,
  target_url_hash TEXT NOT NULL,
  sql_content TEXT NOT NULL,
  sql_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending', 'running', 'success', 'failed', 'rolled_back')),
  created_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER,
  created_by TEXT,
  backup_path TEXT,
  error_message TEXT,
  metadata TEXT
);

CREATE TABLE IF NOT EXISTS migration_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  migration_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  level TEXT NOT NULL CHECK(level IN ('info', 'warn', 'error', 'debug')),
  message TEXT NOT NULL,
  FOREIGN KEY (migration_id) REFERENCES migrations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS connections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url_hash TEXT NOT NULL UNIQUE,
  db_version TEXT,
  schemas TEXT,
  extensions TEXT,
  last_tested_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_migrations_status ON migrations(status);
CREATE INDEX IF NOT EXISTS idx_migrations_created_at ON migrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_migration_logs_migration_id ON migration_logs(migration_id);
CREATE INDEX IF NOT EXISTS idx_migration_logs_timestamp ON migration_logs(timestamp);
