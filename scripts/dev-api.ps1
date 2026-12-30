$ErrorActionPreference = "Stop"

$uvicornExe = "backend\.venv\Scripts\uvicorn.exe"
if (-not (Test-Path $uvicornExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Set-Location "backend"
& ".\.venv\Scripts\uvicorn.exe" app.main:app --reload --host 0.0.0.0 --port 8000
