$ErrorActionPreference = "Stop"

Write-Host "Running Backend Tests..." -ForegroundColor Cyan
& "$PSScriptRoot\test-api.ps1"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Running Frontend Tests..." -ForegroundColor Cyan
npm --prefix frontend run test
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Running Extension Tests..." -ForegroundColor Cyan
npm --prefix extension run test
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "All tests passed!" -ForegroundColor Green
