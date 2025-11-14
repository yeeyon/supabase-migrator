import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

const DB_PATH = join(process.cwd(), 'data', 'migrator.db');

let db: Database.Database | null = null;

export function getDb() {
  if (!db) {
    const fs = require('fs');
    const dataDir = join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    
    const schema = readFileSync(join(process.cwd(), 'src', 'lib', 'db', 'schema.sql'), 'utf-8');
    db.exec(schema);
  }
  return db;
}

export interface Migration {
  id: string;
  source_url_hash: string;
  target_url_hash: string;
  sql_content: string;
  sql_hash: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'rolled_back';
  created_at: number;
  started_at?: number;
  completed_at?: number;
  created_by?: string;
  backup_path?: string;
  error_message?: string;
  metadata?: string;
}

export interface MigrationLog {
  id: number;
  migration_id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
}

export interface Connection {
  id: string;
  name: string;
  url_hash: string;
  db_version?: string;
  schemas?: string;
  extensions?: string;
  last_tested_at?: number;
  created_at: number;
}

export const migrations = {
  create(migration: Omit<Migration, 'id' | 'created_at'> & { id?: string }) {
    const database = getDb();
    const id = migration.id || Date.now().toString();
    const created_at = Date.now();
    
    database.prepare(`
      INSERT INTO migrations (id, source_url_hash, target_url_hash, sql_content, sql_hash, status, created_at, created_by, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      migration.source_url_hash,
      migration.target_url_hash,
      migration.sql_content,
      migration.sql_hash,
      migration.status,
      created_at,
      migration.created_by || null,
      migration.metadata || null
    );
    
    return { ...migration, id, created_at };
  },
  
  update(id: string, updates: Partial<Migration>) {
    const database = getDb();
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    
    database.prepare(`UPDATE migrations SET ${fields} WHERE id = ?`).run(...values, id);
  },
  
  getById(id: string): Migration | undefined {
    const database = getDb();
    return database.prepare('SELECT * FROM migrations WHERE id = ?').get(id) as Migration | undefined;
  },
  
  getAll(limit = 50): Migration[] {
    const database = getDb();
    return database.prepare('SELECT * FROM migrations ORDER BY created_at DESC LIMIT ?').all(limit) as Migration[];
  },
};

export const logs = {
  add(migration_id: string, level: MigrationLog['level'], message: string) {
    const database = getDb();
    database.prepare(`
      INSERT INTO migration_logs (migration_id, timestamp, level, message)
      VALUES (?, ?, ?, ?)
    `).run(migration_id, Date.now(), level, message);
  },
  
  getForMigration(migration_id: string): MigrationLog[] {
    const database = getDb();
    return database.prepare('SELECT * FROM migration_logs WHERE migration_id = ? ORDER BY timestamp ASC').all(migration_id) as MigrationLog[];
  },
};

export const connections = {
  upsert(connection: Omit<Connection, 'created_at'> & { created_at?: number }) {
    const database = getDb();
    const created_at = connection.created_at || Date.now();
    
    database.prepare(`
      INSERT INTO connections (id, name, url_hash, db_version, schemas, extensions, last_tested_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(url_hash) DO UPDATE SET
        name = excluded.name,
        db_version = excluded.db_version,
        schemas = excluded.schemas,
        extensions = excluded.extensions,
        last_tested_at = excluded.last_tested_at
    `).run(
      connection.id,
      connection.name,
      connection.url_hash,
      connection.db_version || null,
      connection.schemas || null,
      connection.extensions || null,
      connection.last_tested_at || null,
      created_at
    );
  },
  
  getByHash(url_hash: string): Connection | undefined {
    const database = getDb();
    return database.prepare('SELECT * FROM connections WHERE url_hash = ?').get(url_hash) as Connection | undefined;
  },
};
