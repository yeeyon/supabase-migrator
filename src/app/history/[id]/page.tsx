'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatDuration } from '@/lib/utils';
import { useParams } from 'next/navigation';

interface Migration {
  id: string;
  status: string;
  sql_content: string;
  created_at: number;
  started_at?: number;
  completed_at?: number;
  backup_path?: string;
  error_message?: string;
}

interface MigrationLog {
  id: number;
  timestamp: number;
  level: string;
  message: string;
}

export default function MigrationDetailPage() {
  const params = useParams();
  const [migration, setMigration] = useState<Migration | null>(null);
  const [logs, setLogs] = useState<MigrationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadMigration(params.id as string);
    }
  }, [params.id]);

  const loadMigration = async (id: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/history/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load migration');
      }

      setMigration(data.migration);
      setLogs(data.logs);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !migration) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error || 'Migration not found'}</AlertDescription>
        </Alert>
        <Link href="/history">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to History
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{migration.id}</h1>
          <p className="text-muted-foreground mt-2">
            {formatDate(migration.created_at)}
          </p>
        </div>
        <Link href="/history">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Migration Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">Status</div>
              <div className="mt-1">
                {migration.status === 'success' && <Badge className="bg-green-600">Success</Badge>}
                {migration.status === 'failed' && <Badge variant="destructive">Failed</Badge>}
                {migration.status === 'running' && <Badge className="bg-blue-600">Running</Badge>}
                {migration.status === 'pending' && <Badge variant="outline">Pending</Badge>}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Duration</div>
              <div className="mt-1 font-medium">
                {migration.started_at && migration.completed_at
                  ? formatDuration(migration.completed_at - migration.started_at)
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Backup</div>
              <div className="mt-1 font-medium">
                {migration.backup_path ? (
                  <span className="text-green-600">✓ Available</span>
                ) : (
                  '—'
                )}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">SQL Lines</div>
              <div className="mt-1 font-medium">
                {migration.sql_content.split('\n').length}
              </div>
            </div>
          </div>

          {migration.error_message && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{migration.error_message}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="sql" className="w-full">
        <TabsList>
          <TabsTrigger value="sql">SQL Content</TabsTrigger>
          <TabsTrigger value="logs">Logs ({logs.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="sql">
          <Card>
            <CardHeader>
              <CardTitle>Migration SQL</CardTitle>
              <CardDescription>Exact SQL that was executed</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={migration.sql_content}
                readOnly
                className="font-mono text-xs h-96"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Execution Logs</CardTitle>
              <CardDescription>Real-time logs from migration execution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-sm h-96 overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-muted">No logs available</div>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      className={`mb-1 ${
                        log.level === 'error' ? 'text-red-400' : 'text-green-400'
                      }`}
                    >
                      [{new Date(log.timestamp).toLocaleTimeString()}] [{log.level}] {log.message}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {migration.backup_path && (
        <Alert>
          <AlertTitle>Backup Location</AlertTitle>
          <AlertDescription>
            <code className="bg-muted px-2 py-1 rounded text-sm">
              {migration.backup_path}
            </code>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
