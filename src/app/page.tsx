import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Database, GitBranch, Shield, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center space-y-4 py-12">
        <h1 className="text-5xl font-bold tracking-tight">
          Supabase DB Migrator
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Production-ready migration tool for Supabase Free plan. Safe, auditable, and CI/CD ready.
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Link href="/connect">
            <Button size="lg">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/history">
            <Button variant="outline" size="lg">
              View History
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <Database className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Free Plan Friendly</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              No Supabase Pro features required. Works with standard Postgres connections.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Shield className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Safe by Default</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Automatic backups, transaction-wrapped applies, and rollback on failure.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <GitBranch className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>CI/CD Ready</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              GitHub Actions workflow included. Manual approvals for production deploys.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Zap className="h-8 w-8 mb-2 text-primary" />
            <CardTitle>Full Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Complete migration history with logs, artifacts, and exact SQL applied.
            </CardDescription>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-center">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-3xl font-bold text-muted-foreground">1</span>
              </div>
              <CardTitle>Connect</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Enter source and target Postgres connection strings. All credentials are encrypted server-side.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-3xl font-bold text-muted-foreground">2</span>
              </div>
              <CardTitle>Generate Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Run migra to diff schemas, optionally include data copy, review risk analysis, and save to Git.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className="text-3xl font-bold text-muted-foreground">3</span>
              </div>
              <CardTitle>Apply Safely</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Automatic backup, transactional apply with streaming logs, rollback on error.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
