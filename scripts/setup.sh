#!/bin/bash
set -e

echo "🚀 Supabase Migrator Setup Script"
echo "=================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v bun &> /dev/null; then
    echo "❌ Bun not found. Please install from https://bun.sh"
    exit 1
fi
echo "✅ Bun installed"

if ! command -v psql &> /dev/null; then
    echo "⚠️  psql not found. Please install PostgreSQL client tools"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql-client"
fi

if ! command -v pg_dump &> /dev/null; then
    echo "⚠️  pg_dump not found. Please install PostgreSQL client tools"
fi

if ! command -v migra &> /dev/null; then
    echo "⚠️  migra not found. Installing..."
    pip install migra psycopg2-binary || echo "Failed to install migra. Please install manually: pip install migra"
else
    echo "✅ migra installed"
fi

echo ""
echo "📦 Installing dependencies..."
bun install

echo ""
echo "📁 Creating directories..."
mkdir -p data migrations backups

echo ""
echo "🔐 Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env file"
    echo "⚠️  Please edit .env and set SESSION_SECRET to a random 32-char string"
    echo "   Generate one with: openssl rand -hex 32"
else
    echo "ℹ️  .env already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and set SESSION_SECRET"
echo "2. Run 'make demo-up' to start demo databases"
echo "3. Run 'bun run dev' to start the app"
echo "4. Visit http://localhost:3000"
echo ""
echo "Demo credentials:"
echo "  Source: postgresql://postgres:postgres@localhost:5432/source_db"
echo "  Target: postgresql://postgres:postgres@localhost:5433/target_db"
