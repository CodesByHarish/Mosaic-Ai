$ErrorActionPreference = "Stop"

$uvicornExe = "backend\.venv\Scripts\uvicorn.exe"
if (-not (Test-Path $uvicornExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Write-Host "Starting Mosaic AI Backend (http://localhost:8000) & Frontend (http://localhost:3000)..." -ForegroundColor Cyan

$apiJob = Start-Job -ScriptBlock {
    param($root)
    Set-Location "$root\backend"
    & ".\.venv\Scripts\uvicorn.exe" app.main:app --reload --host 0.0.0.0 --port 8000
} -ArgumentList (Get-Location).Path

try {
    npm --prefix frontend run dev
} finally {
    Write-Host "Stopping backend..." -ForegroundColor Yellow
    Stop-Job $apiJob -ErrorAction SilentlyContinue
    Remove-Job $apiJob -ErrorAction SilentlyContinue
}
