import { Client } from 'pg';
import { readFile } from 'fs/promises';

export interface ApplyOptions {
  lockTimeout?: string;
  statementTimeout?: string;
  inTransaction?: boolean;
}

export interface ApplyResult {
  success: boolean;
  duration: number;
  statementsExecuted: number;
  error?: string;
}

export async function applyMigration(
  connectionUrl: string,
  sql: string,
  onProgress?: (message: string, isError: boolean) => void,
  options: ApplyOptions = {}
): Promise<ApplyResult> {
  const startTime = Date.now();
  const client = new Client({ connectionString: connectionUrl });
  
  const lockTimeout = options.lockTimeout || '5s';
  const statementTimeout = options.statementTimeout || '60s';
  const useTransaction = options.inTransaction !== false;
  
  let statementsExecuted = 0;
  
  try {
    await client.connect();
    onProgress?.('Connected to database', false);
    
    if (useTransaction) {
      await client.query('BEGIN');
      onProgress?.('Transaction started', false);
      
      await client.query(`SET LOCAL lock_timeout = '${lockTimeout}'`);
      await client.query(`SET LOCAL statement_timeout = '${statementTimeout}'`);
      onProgress?.(`Set lock_timeout=${lockTimeout}, statement_timeout=${statementTimeout}`, false);
    }
    
    const statements = splitSqlStatements(sql);
    onProgress?.(`Executing ${statements.length} statements...`, false);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (!statement.trim()) continue;
      
      try {
        const preview = statement.substring(0, 80).replace(/\s+/g, ' ');
        onProgress?.(`[${i + 1}/${statements.length}] ${preview}...`, false);
        
        await client.query(statement);
        statementsExecuted++;
      } catch (error: any) {
        const errorMsg = `Statement ${i + 1} failed: ${error.message}\nSQL: ${statement.substring(0, 200)}`;
        onProgress?.(errorMsg, true);
        throw new Error(errorMsg);
      }
    }
    
    if (useTransaction) {
      await client.query('COMMIT');
      onProgress?.('Transaction committed successfully', false);
    }
    
    return {
      success: true,
      duration: Date.now() - startTime,
      statementsExecuted,
    };
  } catch (error: any) {
    if (useTransaction) {
      try {
        await client.query('ROLLBACK');
        onProgress?.('Transaction rolled back due to error', true);
      } catch (rollbackError) {
        onProgress?.('Failed to rollback transaction', true);
      }
    }
    
    return {
      success: false,
      duration: Date.now() - startTime,
      statementsExecuted,
      error: error.message,
    };
  } finally {
    await client.end();
  }
}

export async function applyMigrationFile(
  connectionUrl: string,
  filePath: string,
  onProgress?: (message: string, isError: boolean) => void,
  options?: ApplyOptions
): Promise<ApplyResult> {
  const sql = await readFile(filePath, 'utf-8');
  return applyMigration(connectionUrl, sql, onProgress, options);
}

function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inString = false;
  let inComment = false;
  let stringChar = '';
  
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const next = sql[i + 1];
    
    if (inComment) {
      current += char;
      if (char === '\n') {
        inComment = false;
      }
      continue;
    }
    
    if (!inString && char === '-' && next === '-') {
      inComment = true;
      current += char;
      continue;
    }
    
    if (!inString && (char === "'" || char === '"')) {
      inString = true;
      stringChar = char;
      current += char;
      continue;
    }
    
    if (inString && char === stringChar) {
      if (next === stringChar) {
        current += char + next;
        i++;
        continue;
      } else {
        inString = false;
        current += char;
        continue;
      }
    }
    
    if (!inString && char === ';') {
      current += char;
      statements.push(current.trim());
      current = '';
      continue;
    }
    
    current += char;
  }
  
  if (current.trim()) {
    statements.push(current.trim());
  }
  
  return statements.filter(s => s && !s.startsWith('--'));
}

export async function validateSql(sql: string): Promise<{ valid: boolean; errors: string[] }> {
  const errors: string[] = [];
  
  const dangerousPatterns = [
    /DROP\s+DATABASE/i,
    /DROP\s+SCHEMA\s+(?:auth|storage)/i,
    /TRUNCATE\s+(?:auth|storage)\./i,
  ];
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(sql)) {
      errors.push(`Dangerous operation detected: ${pattern.source}`);
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
