'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, AlertTriangle, CheckCircle2, Download, GitBranch, Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface DiffResult {
  sql: string;
  isEmpty: boolean;
  analysis: {
    creates: number;
    alters: number;
    drops: number;
    risks: string[];
    objects: {
      tables: string[];
      views: string[];
      functions: string[];
      policies: string[];
    };
  };
}

export default function DiffPage() {
  const router = useRouter();
  const [schemas, setSchemas] = useState('public');
  const [unsafe, setUnsafe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DiffResult | null>(null);
  const [filename, setFilename] = useState('schema_migration');
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/diff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemas: schemas.split(',').map(s => s.trim()).filter(Boolean),
          unsafe,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate diff');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result?.sql) return;

    setSaving(true);
    try {
      const response = await fetch('/api/diff/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: result.sql, filename }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save migration');
      }

      alert(`Saved to migrations/${data.filename}`);
    } catch (err: any) {
      alert(`Failed to save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleContinue = () => {
    router.push('/plan');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Generate Migration Plan</h1>
        <p className="text-muted-foreground mt-2">
          Compare source and target schemas to generate SQL migration plan
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Diff Options</CardTitle>
          <CardDescription>Configure schema comparison settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="schemas">Schemas (comma-separated)</Label>
              <Input
                id="schemas"
                value={schemas}
                onChange={(e) => setSchemas(e.target.value)}
                placeholder="public, auth, storage"
              />
            </div>
            <div className="space-y-2">
              <Label>Options</Label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={unsafe}
                    onChange={(e) => setUnsafe(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Include unsafe operations (DROP)</span>
                </label>
              </div>
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <GitBranch className="mr-2 h-4 w-4" />
                Generate Diff
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <>
          {result.isEmpty ? (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>No Differences Found</AlertTitle>
              <AlertDescription>
                Source and target schemas are already in sync.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Risk Analysis</CardTitle>
                  <CardDescription>Review changes before applying</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Badge variant="default">
                      {result.analysis.creates} CREATE{result.analysis.creates !== 1 ? 'S' : ''}
                    </Badge>
                    <Badge variant="secondary">
                      {result.analysis.alters} ALTER{result.analysis.alters !== 1 ? 'S' : ''}
                    </Badge>
                    {result.analysis.drops > 0 && (
                      <Badge variant="destructive">
                        {result.analysis.drops} DROP{result.analysis.drops !== 1 ? 'S' : ''}
                      </Badge>
                    )}
                  </div>

                  {result.analysis.risks.length > 0 && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Risks Detected</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside space-y-1">
                          {result.analysis.risks.map((risk, i) => (
                            <li key={i}>{risk}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    {result.analysis.objects.tables.length > 0 && (
                      <div>
                        <div className="font-medium mb-1">Tables</div>
                        <div className="text-muted-foreground">
                          {result.analysis.objects.tables.join(', ')}
                        </div>
                      </div>
                    )}
                    {result.analysis.objects.functions.length > 0 && (
                      <div>
                        <div className="font-medium mb-1">Functions</div>
                        <div className="text-muted-foreground">
                          {result.analysis.objects.functions.join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Migration SQL</CardTitle>
                  <CardDescription>
                    Review and save this migration to migrations/ folder
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={result.sql}
                    readOnly
                    className="font-mono text-xs h-96"
                  />

                  <div className="flex items-center gap-4">
                    <Input
                      value={filename}
                      onChange={(e) => setFilename(e.target.value)}
                      placeholder="migration_name"
                      className="max-w-xs"
                    />
                    <Button onClick={handleSave} disabled={saving} variant="outline">
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save to Git
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button onClick={handleContinue}>
                  Continue to Plan
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
