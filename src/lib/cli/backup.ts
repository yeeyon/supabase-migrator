import { execCommand } from './pg';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export interface BackupOptions {
  schemas?: string[];
  schemaOnly?: boolean;
  tables?: string[];
  format?: 'custom' | 'plain' | 'directory';
}

export interface BackupResult {
  path: string;
  size: number;
  duration: number;
}

export async function createBackup(
  connectionUrl: string,
  backupId: string,
  options: BackupOptions = {}
): Promise<BackupResult> {
  const startTime = Date.now();
  
  const backupDir = join(process.cwd(), 'backups');
  if (!existsSync(backupDir)) {
    await mkdir(backupDir, { recursive: true });
  }
  
  const format = options.format || 'custom';
  const extension = format === 'plain' ? 'sql' : format === 'directory' ? '' : 'dump';
  const backupPath = join(backupDir, `${backupId}.${extension}`);
  
  const pgDumpPath = process.env.PG_DUMP_PATH || 'pg_dump';
  const args = [
    '--no-owner',
    '--no-acl',
    `--format=${format}`,
  ];
  
  if (options.schemaOnly) {
    args.push('--schema-only');
  }
  
  if (options.schemas && options.schemas.length > 0) {
    options.schemas.forEach(schema => {
      args.push(`--schema=${schema}`);
    });
  }
  
  if (options.tables && options.tables.length > 0) {
    options.tables.forEach(table => {
      args.push(`--table=${table}`);
    });
  }
  
  args.push(`--file=${backupPath}`);
  args.push(connectionUrl);
  
  try {
    const result = await execCommand(pgDumpPath, args);
    
    if (result.exitCode !== 0) {
      throw new Error(`pg_dump failed: ${result.stderr}`);
    }
    
    const fs = require('fs');
    const stats = fs.statSync(backupPath);
    
    return {
      path: backupPath,
      size: stats.size,
      duration: Date.now() - startTime,
    };
  } catch (error: any) {
    throw new Error(`Backup failed: ${error.message}`);
  }
}

export async function restoreBackup(
  connectionUrl: string,
  backupPath: string,
  schemas?: string[]
): Promise<void> {
  const pgRestorePath = process.env.PG_RESTORE_PATH || 'pg_restore';
  const args = [
    '--no-owner',
    '--no-acl',
    '--clean',
    '--if-exists',
  ];
  
  if (schemas && schemas.length > 0) {
    schemas.forEach(schema => {
      args.push(`--schema=${schema}`);
    });
  }
  
  args.push(`--dbname=${connectionUrl}`);
  args.push(backupPath);
  
  try {
    const result = await execCommand(pgRestorePath, args);
    
    if (result.exitCode !== 0 && !result.stderr.includes('already exists')) {
      throw new Error(`pg_restore failed: ${result.stderr}`);
    }
  } catch (error: any) {
    throw new Error(`Restore failed: ${error.message}`);
  }
}
