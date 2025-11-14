import { NextRequest, NextResponse } from 'next/server';
import { migrations, logs } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const migration = migrations.getById(params.id);
    
    if (!migration) {
      return NextResponse.json(
        { error: 'Migration not found' },
        { status: 404 }
      );
    }
    
    const migrationLogs = logs.getForMigration(params.id);
    
    return NextResponse.json({
      migration,
      logs: migrationLogs,
    });
  } catch (error: any) {
    console.error('Failed to fetch migration details:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch migration details' },
      { status: 500 }
    );
  }
}
