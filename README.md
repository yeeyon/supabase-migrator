# Supabase DB Migrator

Production-ready database migration tool for Supabase **Free plan** projects. Works with standard Postgres connections—no Pro features required.

## Features

- 🆓 **Free Plan Compatible** - Uses standard Postgres connectivity and open-source tools
- 🔒 **Secure** - Server-side credential encryption, never exposed to browser
- 🔄 **Transactional** - All migrations wrapped in transactions with automatic rollback
- 💾 **Auto Backup** - Automatic pg_dump before every migration
- 📊 **Full Audit Trail** - Complete history with logs, artifacts, and exact SQL
- 🚀 **CI/CD Ready** - GitHub Actions workflow included
- 🎯 **Supabase-Aware** - Handles RLS policies, auth schema, storage schema, extensions

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) installed
- PostgreSQL client tools (`psql`, `pg_dump`)
- [migra](https://github.com/djrobstep/migra) (`pip install migra`)
- Two Supabase projects (or any Postgres databases)

### Installation

```bash
# Clone the repo
cd supabase-migrator

# Install dependencies
bun install

# Copy environment template
cp .env.example .env

# Edit .env and set SESSION_SECRET
# SESSION_SECRET=your-random-32-char-string-here

# Create required directories
mkdir -p data migrations backups

# Start development server
bun run dev
```

Visit `http://localhost:3000`

## Usage Flow

### 1. Connect Databases

Navigate to `/connect` and enter your Postgres connection strings:

```
Source: postgresql://postgres.[project-id]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres
Target: postgresql://postgres.[project-id]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres
```

**Note**: Credentials are encrypted server-side only. Never sent to the browser.

### 2. Generate Diff

Go to `/diff`:
- Select schemas (public, auth, storage)
- Enable "unsafe operations" if you need DROP statements
- Click "Generate Diff"
- Review risk analysis (CREATE/ALTER/DROP counts)
- Save migration to `migrations/` folder

### 3. (Optional) Select Data to Copy

Visit `/data-copy`:
- Browse tables from source database
- Select tables for data migration
- View row counts and sizes

### 4. Review Plan

At `/plan`:
- Review pre-flight checks
- Confirm what will happen (backup → transaction → apply)
- Type confirmation code
- Click "Apply Migration"

### 5. Apply with Streaming Logs

The `/apply` page shows:
- Real-time progress logs
- Backup creation status
- Transaction execution
- Success/failure with rollback

### 6. View History

Check `/history` for:
- All past migrations
- Status, duration, artifacts
- Detailed logs and SQL for each run

## Demo with Docker

Test the app locally with two demo Postgres containers:

```bash
# Start demo databases
make demo-up

# Generate diff
make demo-diff

# Apply migrations
make demo-apply

# Create backup
make backup

# Stop demo
make demo-down
```

Demo credentials:
- **Source**: `postgresql://postgres:postgres@localhost:5432/source_db`
- **Target**: `postgresql://postgres:postgres@localhost:5433/target_db`

## CI/CD with GitHub Actions

The included workflow (`.github/workflows/migrations.yml`) provides:

### On Pull Request
- Validates SQL syntax
- Checks for dangerous operations (DROP DATABASE, DROP auth/storage schemas)
- Posts diff preview as PR comment

### Manual Deployment (`workflow_dispatch`)
- Select environment (dev/staging/prod)
- Automatic backup before apply
- Sequential migration execution
- Backup artifact uploaded (30-day retention)

### Setup Secrets

Add these to your GitHub repository secrets:

```
SOURCE_DB_URL            # Source database (for diff checks)
DEV_TARGET_DB_URL        # Dev environment target
STAGING_TARGET_DB_URL    # Staging environment target
PROD_TARGET_DB_URL       # Production environment target
```

### Trigger Workflow

1. **PR validation**: Push changes to `migrations/*.sql`
2. **Manual apply**: Actions → "Apply DB Migrations" → Run workflow → Select environment

## Project Structure

```
supabase-migrator/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   │   ├── api/                # API routes
│   │   │   ├── connect/        # Connection testing
│   │   │   ├── diff/           # Schema diff generation
│   │   │   ├── data/           # Data table info
│   │   │   ├── backup/         # Backup creation
│   │   │   ├── apply/          # Migration apply (SSE)
│   │   │   └── history/        # Migration history
│   │   ├── connect/            # Connect page
│   │   ├── diff/               # Diff page
│   │   ├── data-copy/          # Data copy page
│   │   ├── plan/               # Plan confirmation
│   │   ├── apply/              # Apply with logs
│   │   └── history/            # History viewer
│   ├── components/ui/          # shadcn/ui components
│   └── lib/
│       ├── cli/                # CLI wrappers
│       │   ├── pg.ts           # Postgres client utilities
│       │   ├── migra.ts        # migra diff generation
│       │   ├── backup.ts       # pg_dump wrapper
│       │   └── apply.ts        # Migration execution
│       ├── db/                 # SQLite for history
│       │   ├── schema.sql      # Database schema
│       │   └── index.ts        # DB access layer
│       ├── crypto.ts           # AES-256 encryption
│       ├── session.ts          # Secure session management
│       └── utils.ts            # Shared utilities
├── migrations/                 # SQL migration files (tracked in Git)
├── backups/                    # pg_dump backups (local storage)
├── data/                       # SQLite database
├── demo/                       # Demo database init scripts
├── .github/workflows/          # CI/CD workflows
├── docker-compose.demo.yml     # Demo Postgres setup
├── Makefile                    # Development commands
└── README.md                   # This file
```

## Environment Variables

Create `.env` from `.env.example`:

| Variable | Required | Description |
|----------|----------|-------------|
| `SESSION_SECRET` | **Yes** | 32-char random string for encryption |
| `NEXT_PUBLIC_APP_NAME` | No | App display name |
| `APP_BASE_URL` | No | Base URL (default: http://localhost:3000) |
| `MIGRA_PATH` | No | Path to migra binary (default: migra) |
| `PG_DUMP_PATH` | No | Path to pg_dump (default: pg_dump) |
| `PSQL_PATH` | No | Path to psql (default: psql) |
| `S3_BUCKET` | No | S3 bucket for remote backups |
| `S3_REGION` | No | S3 region |
| `S3_ACCESS_KEY_ID` | No | S3 access key |
| `S3_SECRET_ACCESS_KEY` | No | S3 secret |

## Security Considerations

### Credential Handling
- Connection strings encrypted with AES-256-GCM
- Stored in HTTP-only cookies
- Never sent to client/browser
- Short session timeout (7 days)

### SQL Safety
- Pre-validation checks for dangerous operations
- Transaction-wrapped applies with timeouts
- Automatic rollback on error
- Lock timeout: 5s, Statement timeout: 60s

### Supabase Core Protection
Migrations are scanned for:
- `DROP DATABASE`
- `DROP SCHEMA auth` or `DROP SCHEMA storage`
- `TRUNCATE` on auth/storage schemas

These operations require explicit acknowledgment or are blocked.

## Troubleshooting

### "migra: command not found"

Install migra:
```bash
pip install migra psycopg2-binary
```

Or set path in `.env`:
```
MIGRA_PATH=/path/to/migra
```

### "pg_dump: command not found"

Install PostgreSQL client tools:

**macOS**:
```bash
brew install postgresql
```

**Ubuntu/Debian**:
```bash
sudo apt-get install postgresql-client
```

**Windows**: Download from [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)

### Connection timeout

Check:
1. Connection pooler URL (port 5432 for transaction mode)
2. IP allowlist in Supabase project settings
3. Password correctness

### Migration fails mid-way

All migrations are transactional and automatically roll back on error. Check:
1. `/history` for detailed logs
2. `backups/` folder for the pre-migration backup
3. Error message in apply logs

Restore from backup:
```bash
pg_restore --clean --if-exists -d $TARGET_DB_URL backups/backup_<id>.dump
```

## Development

```bash
# Start dev server
bun run dev

# Build production
bun run build

# Start production server
bun run start
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## License

MIT

## Credits

Built with:
- [Next.js 15](https://nextjs.org)
- [Bun](https://bun.sh)
- [migra](https://github.com/djrobstep/migra)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)

---

**Note**: This tool is designed for Supabase Free plan users but works with any PostgreSQL database. Always test migrations in a dev environment first.
