$ErrorActionPreference = "Stop"

$pytestExe = "backend\.venv\Scripts\pytest.exe"
if (-not (Test-Path $pytestExe)) {
    Write-Error "Backend virtual environment not found. Run 'npm run setup' first."
    exit 1
}

Push-Location "backend"
try {
    & ".\.venv\Scripts\pytest.exe" -v
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
