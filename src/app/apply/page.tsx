'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LogEntry {
  message: string;
  isError: boolean;
  timestamp: number;
}

export default function ApplyPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [migrationId, setMigrationId] = useState('');
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = sessionStorage.getItem('migrationId');
    if (id) {
      setMigrationId(id);
      startMigration(id);
    }
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const startMigration = async (id: string) => {
    setStatus('running');
    setLogs([]);

    try {
      const response = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          migrationId: id,
          sqlFilename: 'latest_migration.sql',
        }),
      });

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));
            setLogs(prev => [...prev, data]);

            if (data.message.includes('completed successfully')) {
              setStatus('success');
            } else if (data.message.includes('failed')) {
              setStatus('failed');
            }
          }
        }
      }
    } catch (error: any) {
      setLogs(prev => [...prev, { message: `Error: ${error.message}`, isError: true, timestamp: Date.now() }]);
      setStatus('failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Apply Migration</h1>
        <p className="text-muted-foreground mt-2">
          Real-time migration progress and logs
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Migration: {migrationId}</CardTitle>
              <CardDescription>Streaming logs</CardDescription>
            </div>
            <div>
              {status === 'idle' && <Badge variant="outline">Idle</Badge>}
              {status === 'running' && (
                <Badge className="bg-blue-600">
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Running
                </Badge>
              )}
              {status === 'success' && (
                <Badge className="bg-green-600">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Success
                </Badge>
              )}
              {status === 'failed' && (
                <Badge variant="destructive">
                  <XCircle className="mr-1 h-3 w-3" />
                  Failed
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm h-96 overflow-y-auto">
            {logs.map((log, i) => (
              <div
                key={i}
                className={`mb-1 ${log.isError ? 'text-red-400' : 'text-green-400'}`}
              >
                [{new Date(log.timestamp).toLocaleTimeString()}] {log.message}
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </CardContent>
      </Card>

      {status === 'success' && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Migration Completed Successfully</AlertTitle>
          <AlertDescription>
            Your database has been migrated. A backup was created before applying changes.
          </AlertDescription>
        </Alert>
      )}

      {status === 'failed' && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertTitle>Migration Failed</AlertTitle>
          <AlertDescription>
            The migration was rolled back. Check logs above for details. Your backup is available.
          </AlertDescription>
        </Alert>
      )}

      {status !== 'running' && (
        <div className="flex gap-4">
          <Link href="/history">
            <Button variant="outline">View History</Button>
          </Link>
          <Link href="/connect">
            <Button>New Migration</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
