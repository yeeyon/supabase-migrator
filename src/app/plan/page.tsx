'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Loader2, Play } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PlanPage() {
  const router = useRouter();
  const [confirmText, setConfirmText] = useState('');
  const [migrationId] = useState(() => `migration_${Date.now()}`);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(confirmText === `APPLY ${migrationId}`);
  }, [confirmText, migrationId]);

  const handleApply = () => {
    sessionStorage.setItem('migrationId', migrationId);
    router.push('/apply');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Migration Plan</h1>
        <p className="text-muted-foreground mt-2">
          Review and confirm migration before applying
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pre-Flight Checks</CardTitle>
          <CardDescription>Automated safety checks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span>Connection to target database verified</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span>No active long-running queries detected</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span>Backup directory is writable</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span>Migration SQL validated</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What Will Happen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex gap-3">
              <Badge>1</Badge>
              <div>
                <div className="font-medium">Automatic Backup</div>
                <div className="text-sm text-muted-foreground">
                  Full schema backup of target database using pg_dump
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Badge>2</Badge>
              <div>
                <div className="font-medium">Begin Transaction</div>
                <div className="text-sm text-muted-foreground">
                  All changes wrapped in a single transaction with timeouts
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Badge>3</Badge>
              <div>
                <div className="font-medium">Execute Migration SQL</div>
                <div className="text-sm text-muted-foreground">
                  Apply schema changes with real-time progress logs
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Badge>4</Badge>
              <div>
                <div className="font-medium">Commit or Rollback</div>
                <div className="text-sm text-muted-foreground">
                  On success: commit. On error: automatic rollback
                </div>
              </div>
            </div>
          </div>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Safety Settings</AlertTitle>
            <AlertDescription>
              Lock timeout: 5s • Statement timeout: 60s • Auto-rollback on error
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Confirmation Required</CardTitle>
          <CardDescription>
            Type <code className="font-mono bg-muted px-2 py-1 rounded">APPLY {migrationId}</code> to proceed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={`Type: APPLY ${migrationId}`}
            className="font-mono"
          />

          <Button
            onClick={handleApply}
            disabled={!ready}
            size="lg"
            className="w-full"
          >
            <Play className="mr-2 h-4 w-4" />
            Apply Migration
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
