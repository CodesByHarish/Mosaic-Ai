$ErrorActionPreference = "Stop"

$pythonExe = "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $pythonExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Write-Host "Exporting OpenAPI schema from FastAPI..." -ForegroundColor Cyan
Set-Location "backend"
& ".\.venv\Scripts\python.exe" -m scripts.export_openapi
Set-Location ".."

Write-Host "Generating TypeScript contracts..." -ForegroundColor Cyan
npm --prefix frontend run generate:types
Write-Host "Contracts updated in shared/generated/ and frontend/src/types/api.generated.ts" -ForegroundColor Green
