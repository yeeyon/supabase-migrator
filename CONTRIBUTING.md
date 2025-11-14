# Contributing to Supabase Migrator

Thank you for your interest in contributing! This document provides guidelines and instructions.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `bun install`
3. Copy `.env.example` to `.env` and configure
4. Start demo databases: `make demo-up`
5. Run dev server: `bun run dev`

## Project Architecture

- **Next.js 15 App Router** - Modern React framework with server components
- **Bun** - Fast JavaScript runtime and package manager
- **SQLite** - Local database for migration history
- **shadcn/ui** - Beautiful, accessible UI components
- **Server Actions** - Secure server-side API handling

## Code Style

- TypeScript strict mode enabled
- Use functional components with hooks
- Prefer server components where possible
- Keep components small and focused
- Add comments only where necessary

## Testing Changes

Before submitting a PR:

1. Test with demo databases: `make demo-up`
2. Run a full migration flow (connect → diff → plan → apply)
3. Check migration history
4. Test CI/CD workflow validation

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes with clear commits
3. Update README if adding features
4. Test thoroughly
5. Submit PR with description of changes

## Areas for Contribution

- Additional diff engines (Atlas, etc.)
- S3 backup support
- Visual ERD generator
- Rollback improvements
- Data migration strategies
- Performance optimizations
- Documentation improvements

## Bug Reports

Include:
- Steps to reproduce
- Expected vs actual behavior
- Environment (OS, Bun version, Postgres version)
- Logs/screenshots if applicable

## Questions?

Open a GitHub issue with the `question` label.
