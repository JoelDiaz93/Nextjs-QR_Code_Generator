$ErrorActionPreference = "Stop"
$backendPath = (Resolve-Path (Join-Path $PSScriptRoot "..\backend")).Path

Write-Host "Running .NET 10 tests in Docker from a clean restore..."

$testCommand = @'
set -euo pipefail
find src tests -type d \( -name bin -o -name obj \) -prune -exec rm -rf '{}' +
dotnet restore QRFlow.slnx --force --no-cache
dotnet test QRFlow.slnx --configuration Release --no-restore
'@

docker run --rm `
  --volume "${backendPath}:/src" `
  --workdir /src `
  mcr.microsoft.com/dotnet/sdk:10.0 `
  bash -lc $testCommand

if ($LASTEXITCODE -ne 0) {
    throw "Backend tests failed with Docker exit code $LASTEXITCODE."
}
