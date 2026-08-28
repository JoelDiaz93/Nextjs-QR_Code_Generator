$ErrorActionPreference = "Stop"
$backendPath = (Resolve-Path (Join-Path $PSScriptRoot "..\backend")).Path

Write-Host "Running .NET 10 tests in Docker..."
docker run --rm --volume "${backendPath}:/src" --workdir /src mcr.microsoft.com/dotnet/sdk:10.0 `
  dotnet test QRFlow.slnx --configuration Release

if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
