import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { createBackup } from '@/lib/cli/backup';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session?.targetDbUrl) {
      return NextResponse.json(
        { error: 'No active session. Please connect databases first.' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { migrationId, schemaOnly, schemas } = body;
    
    const backupId = `backup_${migrationId || Date.now()}`;
    
    const result = await createBackup(session.targetDbUrl, backupId, {
      schemas: schemas || ['public'],
      schemaOnly: schemaOnly !== false,
      format: 'custom',
    });
    
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Backup failed:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create backup' },
      { status: 500 }
    );
  }
}
