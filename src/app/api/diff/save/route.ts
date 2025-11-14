import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sql, filename } = body;
    
    if (!sql || !filename) {
      return NextResponse.json(
        { error: 'SQL and filename are required' },
        { status: 400 }
      );
    }
    
    const migrationsDir = join(process.cwd(), 'migrations');
    if (!existsSync(migrationsDir)) {
      await mkdir(migrationsDir, { recursive: true });
    }
    
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9_-]/g, '_');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fullFilename = `${timestamp}_${sanitizedFilename}.sql`;
    const filePath = join(migrationsDir, fullFilename);
    
    await writeFile(filePath, sql, 'utf-8');
    
    return NextResponse.json({
      success: true,
      filename: fullFilename,
      path: filePath,
    });
  } catch (error: any) {
    console.error('Failed to save migration:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save migration file' },
      { status: 500 }
    );
  }
}
