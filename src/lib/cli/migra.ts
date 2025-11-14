import { execCommand } from './pg';
import { hash } from '../crypto';

export interface MigraOptions {
  schemas?: string[];
  unsafe?: boolean;
  withPrivileges?: boolean;
}

export interface DiffResult {
  sql: string;
  isEmpty: boolean;
  analysis: DiffAnalysis;
}

export interface DiffAnalysis {
  creates: number;
  alters: number;
  drops: number;
  risks: string[];
  objects: {
    tables: string[];
    views: string[];
    functions: string[];
    policies: string[];
  };
}

export async function generateDiff(
  sourceUrl: string,
  targetUrl: string,
  options: MigraOptions = {}
): Promise<DiffResult> {
  const migraPath = process.env.MIGRA_PATH || 'migra';
  
  const args = [sourceUrl, targetUrl];
  
  if (options.unsafe) {
    args.unshift('--unsafe');
  }
  
  if (options.schemas && options.schemas.length > 0) {
    options.schemas.forEach(schema => {
      args.unshift('--schema', schema);
    });
  }
  
  if (options.withPrivileges) {
    args.unshift('--with-privileges');
  }
  
  try {
    const result = await execCommand(migraPath, args);
    
    const sql = result.stdout.trim();
    const isEmpty = sql.length === 0 || sql === '-- No differences found';
    
    const analysis = analyzeDiff(sql);
    
    return {
      sql,
      isEmpty,
      analysis,
    };
  } catch (error: any) {
    throw new Error(`Migra failed: ${error.message}`);
  }
}

function analyzeDiff(sql: string): DiffAnalysis {
  const lines = sql.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('--'));
  
  let creates = 0;
  let alters = 0;
  let drops = 0;
  const risks: string[] = [];
  const objects = {
    tables: [] as string[],
    views: [] as string[],
    functions: [] as string[],
    policies: [] as string[],
  };
  
  for (const line of lines) {
    const upperLine = line.toUpperCase();
    
    if (upperLine.startsWith('CREATE')) {
      creates++;
      if (upperLine.includes('TABLE')) {
        const match = line.match(/CREATE TABLE (\S+)/i);
        if (match) objects.tables.push(match[1]);
      } else if (upperLine.includes('VIEW')) {
        const match = line.match(/CREATE (?:OR REPLACE )?VIEW (\S+)/i);
        if (match) objects.views.push(match[1]);
      } else if (upperLine.includes('FUNCTION')) {
        const match = line.match(/CREATE (?:OR REPLACE )?FUNCTION (\S+)/i);
        if (match) objects.functions.push(match[1]);
      }
    } else if (upperLine.startsWith('ALTER')) {
      alters++;
      if (upperLine.includes('DROP COLUMN')) {
        risks.push('ALTER TABLE with DROP COLUMN (potential data loss)');
      }
    } else if (upperLine.startsWith('DROP')) {
      drops++;
      if (upperLine.includes('TABLE')) {
        const match = line.match(/DROP TABLE (\S+)/i);
        if (match) {
          risks.push(`DROP TABLE ${match[1]} (data loss)`);
        }
      } else if (upperLine.includes('COLUMN')) {
        risks.push('DROP COLUMN (potential data loss)');
      }
    } else if (upperLine.includes('POLICY')) {
      const match = line.match(/(?:CREATE|ALTER|DROP) POLICY (\S+)/i);
      if (match) objects.policies.push(match[1]);
    }
  }
  
  if (sql.toLowerCase().includes('auth.')) {
    risks.push('Modification to auth schema detected');
  }
  if (sql.toLowerCase().includes('storage.')) {
    risks.push('Modification to storage schema detected');
  }
  
  return {
    creates,
    alters,
    drops,
    risks,
    objects,
  };
}

export function calculateSqlHash(sql: string): string {
  return hash(sql);
}
