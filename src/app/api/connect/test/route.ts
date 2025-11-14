import { NextRequest, NextResponse } from 'next/server';
import { testConnection } from '@/lib/cli/pg';
import { setSession } from '@/lib/session';
import { hash } from '@/lib/crypto';
import { connections } from '@/lib/db';
import { nanoid } from 'nanoid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sourceUrl, targetUrl } = body;
    
    if (!sourceUrl || !targetUrl) {
      return NextResponse.json(
        { error: 'Both source and target URLs are required' },
        { status: 400 }
      );
    }
    
    const sourceInfo = await testConnection(sourceUrl);
    const targetInfo = await testConnection(targetUrl);
    
    await setSession({
      sourceDbUrl: sourceUrl,
      targetDbUrl: targetUrl,
    });
    
    connections.upsert({
      id: nanoid(),
      name: 'source',
      url_hash: hash(sourceUrl),
      db_version: sourceInfo.version,
      schemas: JSON.stringify(sourceInfo.schemas),
      extensions: JSON.stringify(sourceInfo.extensions),
      last_tested_at: Date.now(),
    });
    
    connections.upsert({
      id: nanoid(),
      name: 'target',
      url_hash: hash(targetUrl),
      db_version: targetInfo.version,
      schemas: JSON.stringify(targetInfo.schemas),
      extensions: JSON.stringify(targetInfo.extensions),
      last_tested_at: Date.now(),
    });
    
    return NextResponse.json({
      success: true,
      source: sourceInfo,
      target: targetInfo,
    });
  } catch (error: any) {
    console.error('Connection test failed:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to connect to database' },
      { status: 500 }
    );
  }
}
