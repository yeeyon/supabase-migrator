# Setup Guide

Quick setup instructions for Supabase Migrator.

## Prerequisites

### 1. Install Bun

```bash
# macOS/Linux
curl -fsSL https://bun.sh/install | bash

# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1|iex"
```

### 2. Install PostgreSQL Client Tools

**macOS:**
```bash
brew install postgresql
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y postgresql-client
```

**Windows:**
Download from [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)

### 3. Install migra

```bash
pip install migra psycopg2-binary
```

Or with pipx:
```bash
pipx install migra
```

Verify installation:
```bash
migra --version
pg_dump --version
psql --version
```

## Project Setup

### 1. Install Dependencies

```bash
cd supabase-migrator
bun install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set `SESSION_SECRET`:
```env
SESSION_SECRET=your-random-32-character-secret-key-here
```

Generate a secure secret:
```bash
# Linux/macOS
openssl rand -hex 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### 3. Create Directories

```bash
mkdir -p data migrations backups
```

### 4. Start Development Server

```bash
bun run dev
```

Visit: http://localhost:3000

## Testing with Demo

Start demo Postgres containers:

```bash
make demo-up
```

Demo credentials:
- **Source**: `postgresql://postgres:postgres@localhost:5432/source_db`
- **Target**: `postgresql://postgres:postgres@localhost:5433/target_db`

Test the full flow:
1. Go to /connect
2. Paste demo credentials
3. Generate diff
4. Apply migration

Stop demo:
```bash
make demo-down
```

## Production Deployment

### Option 1: Vercel

```bash
vercel deploy
```

Add environment variables in Vercel dashboard:
- `SESSION_SECRET`

### Option 2: Docker

```bash
docker build -t supabase-migrator .
docker run -p 3000:3000 -e SESSION_SECRET=your-secret supabase-migrator
```

### Option 3: VPS/Server

```bash
bun run build
bun run start
```

## CI/CD Setup

### GitHub Actions

1. Go to repository Settings → Secrets
2. Add these secrets:
   - `SOURCE_DB_URL`
   - `DEV_TARGET_DB_URL`
   - `STAGING_TARGET_DB_URL`
   - `PROD_TARGET_DB_URL`

3. Workflow is already configured in `.github/workflows/migrations.yml`

4. Trigger with:
   - **Validation**: Push SQL to `migrations/`
   - **Apply**: Actions → Run workflow → Select environment

## Troubleshooting

### Error: "migra: command not found"

Add to PATH or set in `.env`:
```env
MIGRA_PATH=/usr/local/bin/migra
```

### Error: "Cannot connect to database"

Check:
1. Connection string format
2. Network access (Supabase IP allowlist)
3. Password correctness
4. Port (5432 for transaction pooler)

### Error: "Session secret not set"

Update `.env` with a secure random string:
```env
SESSION_SECRET=change-this-to-your-random-secret
```

## Next Steps

1. Read [README.md](README.md) for full documentation
2. Check [CONTRIBUTING.md](CONTRIBUTING.md) to contribute
3. Test with demo databases before using production
4. Always backup before applying migrations

## Support

- GitHub Issues: [Report bugs](https://github.com/yourusername/supabase-migrator/issues)
- Documentation: [README.md](README.md)
