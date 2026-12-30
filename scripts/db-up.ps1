$ErrorActionPreference = "Stop"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Warning "Docker is not installed or not in PATH."
    Write-Host "Options:" -ForegroundColor Yellow
    Write-Host "  1. Install Docker Desktop for Windows: https://docs.docker.com/desktop/install/windows-install/"
    Write-Host "  2. Use a local PostgreSQL installation or hosted Supabase PostgreSQL and set DATABASE_URL in backend\.env"
    exit 1
}

docker compose up -d postgres
Write-Host "PostgreSQL container started on localhost:5432." -ForegroundColor Green
