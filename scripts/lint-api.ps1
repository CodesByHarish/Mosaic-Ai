$ErrorActionPreference = "Stop"

$ruffExe = "backend\.venv\Scripts\ruff.exe"
if (-not (Test-Path $ruffExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Push-Location "backend"
try {
    & ".\.venv\Scripts\ruff.exe" check app tests scripts
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
