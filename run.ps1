# PowerShell wrapper for common commands (Windows alternative to Makefile)

param(
    [Parameter(Position=0)]
    [string]$Command = "help"
)

function Show-Help {
    Write-Host "Supabase Migrator - PowerShell Commands (Windows)" -ForegroundColor Cyan
    Write-Host "=================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Usage: .\run.ps1 [command]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Yellow
    Write-Host "  dev           - Start development server"
    Write-Host "  build         - Build production bundle"
    Write-Host "  start         - Start production server"
    Write-Host "  demo-up       - Start demo Postgres containers"
    Write-Host "  demo-down     - Stop demo containers"
    Write-Host "  demo-status   - Check demo container status"
    Write-Host "  demo-logs     - View demo container logs"
    Write-Host "  clean         - Clean build artifacts"
    Write-Host "  help          - Show this help"
    Write-Host ""
}

function Start-Dev {
    Write-Host "Starting development server..." -ForegroundColor Yellow
    bun run dev
}

function Start-Build {
    Write-Host "Building production bundle..." -ForegroundColor Yellow
    bun run build
}

function Start-Production {
    Write-Host "Starting production server..." -ForegroundColor Yellow
    bun run start
}

function Start-Demo {
    Write-Host "Starting demo Postgres containers..." -ForegroundColor Yellow
    docker-compose -f docker-compose.demo.yml up -d
    Write-Host ""
    Write-Host "Waiting for databases to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
    docker-compose -f docker-compose.demo.yml ps
    Write-Host ""
    Write-Host "Demo databases ready at:" -ForegroundColor Green
    Write-Host "  Source: postgresql://postgres:postgres@localhost:5432/source_db" -ForegroundColor Cyan
    Write-Host "  Target: postgresql://postgres:postgres@localhost:5433/target_db" -ForegroundColor Cyan
}

function Stop-Demo {
    Write-Host "Stopping demo containers..." -ForegroundColor Yellow
    docker-compose -f docker-compose.demo.yml down
    Write-Host "Demo containers stopped" -ForegroundColor Green
}

function Show-DemoStatus {
    Write-Host "Demo container status:" -ForegroundColor Yellow
    docker-compose -f docker-compose.demo.yml ps
}

function Show-DemoLogs {
    Write-Host "Demo container logs (Ctrl+C to exit):" -ForegroundColor Yellow
    docker-compose -f docker-compose.demo.yml logs -f
}

function Clean-Artifacts {
    Write-Host "Cleaning build artifacts..." -ForegroundColor Yellow
    if (Test-Path .next) {
        Remove-Item -Recurse -Force .next
        Write-Host "Removed .next/" -ForegroundColor Gray
    }
    if (Test-Path "data\*.db") {
        Remove-Item "data\*.db"
        Write-Host "Removed data/*.db" -ForegroundColor Gray
    }
    Write-Host "Clean complete" -ForegroundColor Green
}

# Execute command
switch ($Command.ToLower()) {
    "dev" { Start-Dev }
    "build" { Start-Build }
    "start" { Start-Production }
    "demo-up" { Start-Demo }
    "demo-down" { Stop-Demo }
    "demo-status" { Show-DemoStatus }
    "demo-logs" { Show-DemoLogs }
    "clean" { Clean-Artifacts }
    "help" { Show-Help }
    default {
        Write-Host "Unknown command: $Command" -ForegroundColor Red
        Write-Host ""
        Show-Help
        exit 1
    }
}
