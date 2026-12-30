$ErrorActionPreference = "Stop"

$pythonExe = "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $pythonExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Push-Location "backend"
try {
    & ".\.venv\Scripts\python.exe" -m scripts.seed_dev
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
