.PHONY: help dev install build clean demo-up demo-down demo-diff demo-apply backup

help:
	@echo "Supabase Migrator - Development Commands"
	@echo ""
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  dev         - Start development server"
	@echo "  install     - Install dependencies"
	@echo "  build       - Build production bundle"
	@echo "  clean       - Clean build artifacts and data"
	@echo "  demo-up     - Start demo Postgres containers"
	@echo "  demo-down   - Stop demo containers"
	@echo "  demo-diff   - Run migra diff on demo DBs"
	@echo "  demo-apply  - Apply migrations to demo target"
	@echo "  backup      - Create backup of demo target"

dev:
	@echo "Starting development server..."
	bun run dev

install:
	@echo "Installing dependencies..."
	bun install

build:
	@echo "Building production bundle..."
	bun run build

clean:
	@echo "Cleaning artifacts..."
	rm -rf .next
	rm -rf data/*.db
	rm -rf backups/*
	@echo "Clean complete"

demo-up:
	@echo "Starting demo Postgres containers..."
	docker-compose -f docker-compose.demo.yml up -d
	@echo "Waiting for databases to be ready..."
	sleep 5
	@echo "Demo DBs ready at:"
	@echo "  Source: postgresql://postgres:postgres@localhost:5432/source_db"
	@echo "  Target: postgresql://postgres:postgres@localhost:5433/target_db"

demo-down:
	@echo "Stopping demo containers..."
	docker-compose -f docker-compose.demo.yml down

demo-diff:
	@echo "Running migra diff on demo databases..."
	migra \
		postgresql://postgres:postgres@localhost:5432/source_db \
		postgresql://postgres:postgres@localhost:5433/target_db

demo-apply:
	@echo "Applying migrations to demo target..."
	@for f in $$(ls migrations/*.sql 2>/dev/null | sort); do \
		echo "Applying $$f..."; \
		psql postgresql://postgres:postgres@localhost:5433/target_db -v ON_ERROR_STOP=1 -f $$f; \
	done

backup:
	@echo "Creating backup of demo target..."
	@mkdir -p backups
	pg_dump --no-owner --no-acl --format=custom \
		postgresql://postgres:postgres@localhost:5433/target_db \
		-f backups/demo_backup_$$(date +%Y%m%d_%H%M%S).dump
	@echo "Backup created in backups/"
