import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { generateDiff } from '@/lib/cli/migra';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session?.sourceDbUrl || !session?.targetDbUrl) {
      return NextResponse.json(
        { error: 'No active session. Please connect databases first.' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { schemas, unsafe, withPrivileges } = body;
    
    const diff = await generateDiff(
      session.sourceDbUrl,
      session.targetDbUrl,
      {
        schemas: schemas || ['public'],
        unsafe: unsafe || false,
        withPrivileges: withPrivileges || false,
      }
    );
    
    return NextResponse.json(diff);
  } catch (error: any) {
    console.error('Diff generation failed:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate diff' },
      { status: 500 }
    );
  }
}
