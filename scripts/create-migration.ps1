param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[A-Za-z][A-Za-z0-9_]*$')]
  [string]$Name
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$backendPath = Join-Path $repoRoot "backend"
$migrationsPath = Join-Path $backendPath "src\QRFlow.Infrastructure\Data\Migrations"

Write-Host "Generating EF Core migration '$Name' with .NET 10 / EF 10.0.11..."

$efCommand = @'
set -euo pipefail

find src tests -type d \( -name bin -o -name obj \) -prune -exec rm -rf '{}' +

dotnet restore QRFlow.slnx --force --no-cache

dotnet tool install --tool-path /tmp/qrflow-tools dotnet-ef --version 10.0.11

dotnet build src/QRFlow.Api/QRFlow.Api.csproj --configuration Debug --no-restore

/tmp/qrflow-tools/dotnet-ef migrations add "$MIGRATION_NAME" \
  --project src/QRFlow.Infrastructure/QRFlow.Infrastructure.csproj \
  --startup-project src/QRFlow.Api/QRFlow.Api.csproj \
  --output-dir Data/Migrations \
  --no-build
'@

docker run --rm `
  -e "MIGRATION_NAME=$Name" `
  -v "${backendPath}:/src" `
  -w /src `
  mcr.microsoft.com/dotnet/sdk:10.0 `
  bash -lc $efCommand

if ($LASTEXITCODE -ne 0) {
    throw "EF Core migration '$Name' failed with Docker exit code $LASTEXITCODE."
}

$generatedMigration = Get-ChildItem $migrationsPath -Filter "*_${Name}.cs" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $generatedMigration) {
    throw "dotnet-ef exited successfully, but migration '$Name' was not found in $migrationsPath."
}

Write-Host "Migration created successfully: $($generatedMigration.Name)"
