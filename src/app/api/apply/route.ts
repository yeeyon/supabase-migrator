import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { applyMigration } from '@/lib/cli/apply';
import { createBackup } from '@/lib/cli/backup';
import { migrations, logs } from '@/lib/db';
import { hash } from '@/lib/crypto';
import { readFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const send = (message: string, isError = false) => {
        const line = JSON.stringify({ message, isError, timestamp: Date.now() }) + '\n';
        controller.enqueue(encoder.encode(`data: ${line}\n\n`));
      };

      try {
        const session = await getSession();
        
        if (!session?.targetDbUrl) {
          send('Error: No active session', true);
          controller.close();
          return;
        }

        const body = await request.json();
        const { migrationId, sqlFilename } = body;

        const migrationsDir = join(process.cwd(), 'migrations');
        const sqlPath = join(migrationsDir, sqlFilename);
        const sql = await readFile(sqlPath, 'utf-8');

        const sourceUrlHash = hash(session.sourceDbUrl || '');
        const targetUrlHash = hash(session.targetDbUrl);
        const sqlHash = hash(sql);

        const migration = migrations.create({
          source_url_hash: sourceUrlHash,
          target_url_hash: targetUrlHash,
          sql_content: sql,
          sql_hash: sqlHash,
          status: 'pending',
          id: migrationId,
        });

        logs.add(migration.id, 'info', 'Migration started');
        send('Migration started');

        migrations.update(migration.id, { status: 'running', started_at: Date.now() });

        send('Creating backup...');
        logs.add(migration.id, 'info', 'Creating backup');
        
        const backup = await createBackup(session.targetDbUrl, `backup_${migrationId}`, {
          schemas: ['public'],
          schemaOnly: false,
        });

        migrations.update(migration.id, { backup_path: backup.path });
        send(`Backup created: ${backup.path}`);
        logs.add(migration.id, 'info', `Backup saved to ${backup.path}`);

        send('Applying migration...');
        logs.add(migration.id, 'info', 'Applying SQL migration');

        const result = await applyMigration(
          session.targetDbUrl,
          sql,
          (msg, isErr) => {
            send(msg, isErr);
            logs.add(migration.id, isErr ? 'error' : 'info', msg);
          },
          {
            lockTimeout: '5s',
            statementTimeout: '60s',
            inTransaction: true,
          }
        );

        if (result.success) {
          migrations.update(migration.id, {
            status: 'success',
            completed_at: Date.now(),
          });
          send(`Migration completed successfully in ${result.duration}ms`);
          logs.add(migration.id, 'info', 'Migration completed successfully');
        } else {
          migrations.update(migration.id, {
            status: 'failed',
            completed_at: Date.now(),
            error_message: result.error,
          });
          send(`Migration failed: ${result.error}`, true);
          logs.add(migration.id, 'error', `Migration failed: ${result.error}`);
        }

        controller.close();
      } catch (error: any) {
        const msg = `Fatal error: ${error.message}`;
        send(msg, true);
        console.error('Apply failed:', error);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
