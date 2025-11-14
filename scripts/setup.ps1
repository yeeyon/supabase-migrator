# Supabase Migrator Setup Script for Windows
$ErrorActionPreference = "Stop"

Write-Host "🚀 Supabase Migrator Setup Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

if (-not (Get-Command bun -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Bun not found. Please install from https://bun.sh" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Bun installed" -ForegroundColor Green

if (-not (Get-Command psql -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️  psql not found. Please install PostgreSQL client tools" -ForegroundColor Yellow
    Write-Host "   Download from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
}

if (-not (Get-Command pg_dump -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️  pg_dump not found. Please install PostgreSQL client tools" -ForegroundColor Yellow
}

if (-not (Get-Command migra -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️  migra not found. Attempting to install..." -ForegroundColor Yellow
    try {
        pip install migra psycopg2-binary
        Write-Host "✅ migra installed" -ForegroundColor Green
    } catch {
        Write-Host "Failed to install migra. Please install manually: pip install migra" -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ migra installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
bun install

Write-Host ""
Write-Host "📁 Creating directories..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path data | Out-Null
New-Item -ItemType Directory -Force -Path migrations | Out-Null
New-Item -ItemType Directory -Force -Path backups | Out-Null

Write-Host ""
Write-Host "🔐 Setting up environment..." -ForegroundColor Yellow
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "✅ Created .env file" -ForegroundColor Green
    Write-Host "⚠️  Please edit .env and set SESSION_SECRET to a random 32-char string" -ForegroundColor Yellow
    Write-Host "   Generate one with: [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))" -ForegroundColor Gray
} else {
    Write-Host "ℹ️  .env already exists" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Edit .env and set SESSION_SECRET"
Write-Host "2. Run 'make demo-up' to start demo databases (requires Docker)"
Write-Host "3. Run 'bun run dev' to start the app"
Write-Host "4. Visit http://localhost:3000"
Write-Host ""
Write-Host "Demo credentials:" -ForegroundColor Yellow
Write-Host "  Source: postgresql://postgres:postgres@localhost:5432/source_db"
Write-Host "  Target: postgresql://postgres:postgres@localhost:5433/target_db"
