import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { getTables } from '@/lib/cli/pg';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session?.sourceDbUrl) {
      return NextResponse.json(
        { error: 'No active session. Please connect databases first.' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { schemas } = body;
    
    const tables = await getTables(session.sourceDbUrl, schemas || ['public']);
    
    return NextResponse.json({ tables });
  } catch (error: any) {
    console.error('Failed to fetch tables:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch tables' },
      { status: 500 }
    );
  }
}
