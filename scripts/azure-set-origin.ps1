param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^https://')]
  [string]$Origin,
  [string]$ResourceGroup = "rg-qrflow",
  [string]$AppName = "qrflow-api"
)

$ErrorActionPreference = "Stop"
$normalized = $Origin.TrimEnd('/')

az containerapp update `
  --name $AppName `
  --resource-group $ResourceGroup `
  --set-env-vars "AllowedOrigins__0=$normalized" `
  --output none

Write-Host "Production CORS origin updated to $normalized"
