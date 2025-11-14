'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Database, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DbInfo {
  version: string;
  schemas: string[];
  extensions: { name: string; version: string }[];
}

export default function ConnectPage() {
  const router = useRouter();
  const [sourceUrl, setSourceUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ source: DbInfo; target: DbInfo } | null>(null);

  const handleTest = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/connect/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceUrl, targetUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to test connection');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    router.push('/diff');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Connect Databases</h1>
        <p className="text-muted-foreground mt-2">
          Enter your source and target Postgres connection strings. Credentials are encrypted and stored server-side only.
        </p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Security Notice</AlertTitle>
        <AlertDescription>
          We never store your DB passwords client-side. Tests run on the server with short timeouts.
        </AlertDescription>
      </Alert>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Source Database</CardTitle>
            <CardDescription>The database to copy schema/data FROM</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="source">Connection String</Label>
              <Input
                id="source"
                type="password"
                placeholder="postgresql://user:pass@host:port/db"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
              />
            </div>
            {result?.source && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-medium">Connected</span>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">
                    {result.source.version.split(',')[0]}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {result.source.schemas.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {result.source.extensions.length} extensions installed
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Target Database</CardTitle>
            <CardDescription>The database to migrate TO</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="target">Connection String</Label>
              <Input
                id="target"
                type="password"
                placeholder="postgresql://user:pass@host:port/db"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
              />
            </div>
            {result?.target && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-medium">Connected</span>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">
                    {result.target.version.split(',')[0]}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {result.target.schemas.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {result.target.extensions.length} extensions installed
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between">
        <Button
          onClick={handleTest}
          disabled={loading || !sourceUrl || !targetUrl}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Testing...
            </>
          ) : (
            <>
              <Database className="mr-2 h-4 w-4" />
              Test Connection
            </>
          )}
        </Button>

        {result && (
          <Button onClick={handleContinue}>
            Continue to Diff
          </Button>
        )}
      </div>
    </div>
  );
}
