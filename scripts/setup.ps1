$ErrorActionPreference = "Stop"

Write-Host "=== Mosaic AI Foundation Setup ===" -ForegroundColor Cyan

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed. Please install Node.js 20+ from https://nodejs.org/"
    exit 1
}

# Check Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed. Please install Python 3.11+ or 3.12 from https://www.python.org/"
    exit 1
}

# Copy env examples if missing
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created root .env from .env.example" -ForegroundColor Green
}
if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "Created backend\.env from backend\.env.example" -ForegroundColor Green
}
if (-not (Test-Path "frontend\.env.local")) {
    Copy-Item "frontend\.env.local.example" "frontend\.env.local"
    Write-Host "Created frontend\.env.local from frontend\.env.local.example" -ForegroundColor Green
}
if (-not (Test-Path "extension\.env")) {
    Copy-Item "extension\.env.example" "extension\.env"
    Write-Host "Created extension\.env from extension\.env.example" -ForegroundColor Green
}

# Setup Python venv
$venvPath = "backend\.venv"
if (-not (Test-Path $venvPath)) {
    Write-Host "Creating Python virtual environment in $venvPath..." -ForegroundColor Yellow
    python -m venv $venvPath
}

$pipExe = Join-Path $venvPath "Scripts\pip.exe"
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
& $pipExe install --upgrade pip
& $pipExe install -r backend\requirements.txt -r backend\requirements-dev.txt

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
npm --prefix frontend install

# Install extension dependencies
Write-Host "Installing Chrome extension dependencies..." -ForegroundColor Yellow
npm --prefix extension install

Write-Host "=== Setup complete! ===" -ForegroundColor Green
Write-Host "Next steps:"
Write-Host "  1. Start PostgreSQL: npm run db:up (or configure hosted Supabase DATABASE_URL in backend\.env)"
Write-Host "  2. Run migrations:   npm run db:migrate"
Write-Host "  3. Seed dev data:    npm run db:seed"
Write-Host "  4. Start dev server: npm run dev"
