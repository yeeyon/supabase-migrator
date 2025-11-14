# Quick Start Guide

Get Supabase Migrator running in under 5 minutes.

## One-Command Setup

### Linux/macOS
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### Windows (PowerShell)
```powershell
.\scripts\setup.ps1
```

## Manual Setup

### 1. Install Prerequisites

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install migra
pip install migra psycopg2-binary
```

### 2. Install & Configure

```bash
# Install dependencies
bun install

# Copy environment file
cp .env.example .env

# Edit .env and set SESSION_SECRET
# Generate secret: openssl rand -hex 32
```

### 3. Start Demo

```bash
# Start demo databases (requires Docker)
make demo-up

# Start development server
bun run dev
```

### 4. Test the App

1. Open http://localhost:3000
2. Go to "Connect"
3. Enter demo credentials:
   - **Source**: `postgresql://postgres:postgres@localhost:5432/source_db`
   - **Target**: `postgresql://postgres:postgres@localhost:5433/target_db`
4. Click "Test Connection"
5. Go to "Diff" and generate schema diff
6. Review, then proceed to "Plan"
7. Confirm and "Apply"
8. Check "History" for results

## Using with Real Supabase Projects

1. Get your Supabase project connection strings:
   - Go to Project Settings → Database
   - Copy "Connection string" (Transaction pooler mode)
   - Replace `[YOUR-PASSWORD]` with your database password

2. Paste into the Connect page:
   ```
   Source: postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres
   Target: postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres
   ```

## CLI Quick Reference

```bash
# Development
bun run dev              # Start dev server
bun run build            # Build for production
bun run start            # Start production server

# Demo databases
make demo-up             # Start demo Postgres containers
make demo-down           # Stop demo containers
make demo-diff           # Run migra diff on demo DBs
make demo-apply          # Apply migrations to demo target

# Utilities
make backup              # Backup demo target database
make clean               # Clean build artifacts
```

## Troubleshooting

### "migra: command not found"
```bash
pip install migra psycopg2-binary
```

### "Connection refused"
- Check if Docker is running (`docker ps`)
- Restart demo: `make demo-down && make demo-up`

### "Cannot connect to Supabase"
- Verify connection string format
- Check IP allowlist in Supabase project settings
- Ensure using transaction pooler (port 5432)

## What's Next?

- Read [README.md](README.md) for full documentation
- Check [SETUP.md](SETUP.md) for detailed setup
- See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute
- Configure GitHub Actions for CI/CD (see README)

## Production Checklist

Before going to production:

- [ ] Set strong `SESSION_SECRET` in production environment
- [ ] Test migrations on staging environment first
- [ ] Set up GitHub Actions with proper secrets
- [ ] Configure backup retention policy
- [ ] Review dangerous operation settings
- [ ] Enable manual approval for production applies
- [ ] Document your migration workflow

## Getting Help

- 📖 Documentation: [README.md](README.md)
- 🐛 Issues: GitHub Issues
- 💬 Questions: Open a GitHub Discussion

---

**Ready to migrate!** 🚀
