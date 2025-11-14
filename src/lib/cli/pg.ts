import { spawn } from 'child_process';
import { Client } from 'pg';

export interface DbInfo {
  version: string;
  schemas: string[];
  extensions: { name: string; version: string }[];
}

export async function testConnection(connectionUrl: string): Promise<DbInfo> {
  const client = new Client({ connectionString: connectionUrl });
  
  try {
    await client.connect();
    
    const versionResult = await client.query('SELECT version()');
    const version = versionResult.rows[0].version;
    
    const schemasResult = await client.query(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      ORDER BY schema_name
    `);
    const schemas = schemasResult.rows.map(r => r.schema_name);
    
    const extensionsResult = await client.query(`
      SELECT extname as name, extversion as version 
      FROM pg_extension 
      ORDER BY extname
    `);
    const extensions = extensionsResult.rows;
    
    return { version, schemas, extensions };
  } finally {
    await client.end();
  }
}

export interface TableInfo {
  schema: string;
  table: string;
  row_count: number;
  size_bytes: number;
}

export async function getTables(connectionUrl: string, schemas: string[] = ['public']): Promise<TableInfo[]> {
  const client = new Client({ connectionString: connectionUrl });
  
  try {
    await client.connect();
    
    const result = await client.query(`
      SELECT 
        schemaname as schema,
        tablename as table,
        n_tup_ins as row_count,
        pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
      FROM pg_stat_user_tables
      WHERE schemaname = ANY($1)
      ORDER BY schemaname, tablename
    `, [schemas]);
    
    return result.rows;
  } finally {
    await client.end();
  }
}

export async function executeQuery(connectionUrl: string, query: string): Promise<any[]> {
  const client = new Client({ connectionString: connectionUrl });
  
  try {
    await client.connect();
    const result = await client.query(query);
    return result.rows;
  } finally {
    await client.end();
  }
}

export interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export function execCommand(
  command: string,
  args: string[],
  env?: Record<string, string>
): Promise<ExecResult> {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      env: { ...process.env, ...env },
      shell: true,
    });
    
    let stdout = '';
    let stderr = '';
    
    proc.stdout?.on('data', (data) => {
      stdout += data.toString();
    });
    
    proc.stderr?.on('data', (data) => {
      stderr += data.toString();
    });
    
    proc.on('error', (error) => {
      reject(new Error(`Failed to execute ${command}: ${error.message}`));
    });
    
    proc.on('close', (code) => {
      resolve({
        stdout,
        stderr,
        exitCode: code || 0,
      });
    });
  });
}

export async function streamCommand(
  command: string,
  args: string[],
  onData: (data: string, isError: boolean) => void,
  env?: Record<string, string>
): Promise<number> {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      env: { ...process.env, ...env },
      shell: true,
    });
    
    proc.stdout?.on('data', (data) => {
      onData(data.toString(), false);
    });
    
    proc.stderr?.on('data', (data) => {
      onData(data.toString(), true);
    });
    
    proc.on('error', (error) => {
      reject(new Error(`Failed to execute ${command}: ${error.message}`));
    });
    
    proc.on('close', (code) => {
      resolve(code || 0);
    });
  });
}
