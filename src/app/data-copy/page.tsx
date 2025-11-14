'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Database, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatBytes } from '@/lib/utils';

interface TableInfo {
  schema: string;
  table: string;
  row_count: number;
  size_bytes: number;
}

export default function DataCopyPage() {
  const router = useRouter();
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/data/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schemas: ['public'] }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch tables');
      }

      setTables(data.tables);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleTable = (key: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.add(key);
    }
    setSelected(newSelected);
  };

  const handleContinue = () => {
    if (selected.size > 0) {
      sessionStorage.setItem('selectedTables', JSON.stringify([...selected]));
    }
    router.push('/plan');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Data Copy (Optional)</h1>
        <p className="text-muted-foreground mt-2">
          Select tables to copy data. Leave empty for schema-only migration.
        </p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Performance Note</AlertTitle>
        <AlertDescription>
          Large tables may take significant time. Consider data-only migrations for lookup/seed tables.
        </AlertDescription>
      </Alert>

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
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Available Tables</CardTitle>
              <CardDescription>
                {selected.size} of {tables.length} tables selected
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {tables.map((table) => {
                  const key = `${table.schema}.${table.table}`;
                  const isSelected = selected.has(key);
                  
                  return (
                    <div
                      key={key}
                      className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                      }`}
                      onClick={() => toggleTable(key)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded"
                        />
                        <Database className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{table.table}</div>
                          <div className="text-sm text-muted-foreground">
                            {table.schema}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline">
                          {table.row_count.toLocaleString()} rows
                        </Badge>
                        <Badge variant="outline">
                          {formatBytes(table.size_bytes)}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => router.push('/diff')}>
              Back to Diff
            </Button>
            <Button onClick={handleContinue}>
              Continue to Plan
              {selected.size > 0 && ` (${selected.size} tables)`}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
