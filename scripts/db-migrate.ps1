$ErrorActionPreference = "Stop"

$alembicExe = "backend\.venv\Scripts\alembic.exe"
if (-not (Test-Path $alembicExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Push-Location "backend"
try {
    & ".\.venv\Scripts\alembic.exe" upgrade head
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
