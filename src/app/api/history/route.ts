import { NextResponse } from 'next/server';
import { migrations } from '@/lib/db';

export async function GET() {
  try {
    const allMigrations = migrations.getAll(50);
    return NextResponse.json({ migrations: allMigrations });
  } catch (error: any) {
    console.error('Failed to fetch history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch migration history' },
      { status: 500 }
    );
  }
}
