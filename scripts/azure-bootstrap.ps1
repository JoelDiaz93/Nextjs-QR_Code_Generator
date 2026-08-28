param(
  [string]$ResourceGroup = "rg-qrflow",
  [string]$Location = "eastus2",
  [string]$EnvironmentName = "cae-qrflow",
  [string]$AppName = "qrflow-api",
  [Parameter(Mandatory = $true)]
  [string]$Image,
  [string]$AllowedOrigin = ""
)

$ErrorActionPreference = "Stop"

if (-not $env:QRFLOW_POSTGRES_CONNECTION) {
    throw "Set QRFLOW_POSTGRES_CONNECTION in the current PowerShell session with the Neon pooled Npgsql connection string."
}

if (-not $env:QRFLOW_JWT_SECRET) {
    $bytes = New-Object byte[] 64
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $env:QRFLOW_JWT_SECRET = [Convert]::ToBase64String($bytes)
    Write-Host "Generated an ephemeral JWT secret for this deployment session. Save it in your password manager if you want stable sessions across rebuilds."
}

if ($env:QRFLOW_JWT_SECRET.Length -lt 64) {
    throw "QRFLOW_JWT_SECRET should be at least 64 characters for the production deployment."
}

Write-Host "Ensuring Azure Container Apps CLI extension is available..."
az extension add --name containerapp --upgrade --only-show-errors | Out-Null
az provider register --namespace Microsoft.App --wait

$groupExists = az group exists --name $ResourceGroup
if ($groupExists -ne "true") {
    az group create --name $ResourceGroup --location $Location --output none
}

$environmentId = az containerapp env show --name $EnvironmentName --resource-group $ResourceGroup --query id -o tsv 2>$null
if (-not $environmentId) {
    Write-Host "Creating Consumption environment without persistent Log Analytics ingestion to minimize cost..."
    az containerapp env create `
      --name $EnvironmentName `
      --resource-group $ResourceGroup `
      --location $Location `
      --logs-destination none `
      --output none
}

$envVars = @(
    "ASPNETCORE_ENVIRONMENT=Production",
    "ConnectionStrings__Postgres=secretref:postgres-connection",
    "Jwt__Secret=secretref:jwt-secret",
    "Jwt__Issuer=QRFlow.Api",
    "Jwt__Audience=QRFlow.Web",
    "Jwt__LifetimeMinutes=120",
    "Database__Initialization=Migrate"
)
if ($AllowedOrigin) {
    $envVars += "AllowedOrigins__0=$AllowedOrigin"
}

$appExists = az containerapp show --name $AppName --resource-group $ResourceGroup --query id -o tsv 2>$null
if (-not $appExists) {
    Write-Host "Creating Azure Container App with scale-to-zero and the minimum Consumption allocation..."
    az containerapp create `
      --name $AppName `
      --resource-group $ResourceGroup `
      --environment $EnvironmentName `
      --image $Image `
      --ingress external `
      --target-port 8080 `
      --transport auto `
      --allow-insecure false `
      --cpu 0.25 `
      --memory 0.5Gi `
      --min-replicas 0 `
      --max-replicas 1 `
      --secrets "postgres-connection=$($env:QRFLOW_POSTGRES_CONNECTION)" "jwt-secret=$($env:QRFLOW_JWT_SECRET)" `
      --env-vars $envVars `
      --output none
} else {
    Write-Host "Container App exists; updating secrets, image, resources and environment variables..."
    az containerapp secret set `
      --name $AppName `
      --resource-group $ResourceGroup `
      --secrets "postgres-connection=$($env:QRFLOW_POSTGRES_CONNECTION)" "jwt-secret=$($env:QRFLOW_JWT_SECRET)" `
      --output none

    az containerapp update `
      --name $AppName `
      --resource-group $ResourceGroup `
      --image $Image `
      --cpu 0.25 `
      --memory 0.5Gi `
      --min-replicas 0 `
      --max-replicas 1 `
      --set-env-vars $envVars `
      --output none
}

$fqdn = az containerapp show --name $AppName --resource-group $ResourceGroup --query properties.configuration.ingress.fqdn -o tsv
$apiUrl = "https://$fqdn"

az containerapp update `
  --name $AppName `
  --resource-group $ResourceGroup `
  --set-env-vars "PublicApiBaseUrl=$apiUrl" `
  --output none

Write-Host "QRFlow API: $apiUrl"
Write-Host "Health:     $apiUrl/health"
Write-Host "The first request can be slower because min-replicas=0 and Neon can also scale to zero."
