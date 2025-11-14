'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatDuration } from '@/lib/utils';

interface Migration {
  id: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'rolled_back';
  created_at: number;
  started_at?: number;
  completed_at?: number;
  backup_path?: string;
  error_message?: string;
}

export default function HistoryPage() {
  const [migrations, setMigrations] = useState<Migration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/history');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load history');
      }

      setMigrations(data.migrations);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Migration['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-600">Success</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'running':
        return <Badge className="bg-blue-600">Running</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Migration History</h1>
        <p className="text-muted-foreground mt-2">
          Complete audit trail of all migrations
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : migrations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No migrations found. Start by connecting databases.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {migrations.map((migration) => (
            <Link key={migration.id} href={`/history/${migration.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{migration.id}</CardTitle>
                      <CardDescription>
                        {formatDate(migration.created_at)}
                      </CardDescription>
                    </div>
                    {getStatusBadge(migration.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Duration</div>
                      <div className="font-medium">
                        {migration.started_at && migration.completed_at
                          ? formatDuration(migration.completed_at - migration.started_at)
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Backup</div>
                      <div className="font-medium">
                        {migration.backup_path ? '✓ Available' : '—'}
                      </div>
                    </div>
                    {migration.error_message && (
                      <div className="col-span-2">
                        <div className="text-red-600">Error</div>
                        <div className="font-medium text-sm truncate">
                          {migration.error_message}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
