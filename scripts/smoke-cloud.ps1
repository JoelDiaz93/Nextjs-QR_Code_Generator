param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^https://')]
  [string]$ApiUrl,
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^https://')]
  [string]$WebUrl
)

$ErrorActionPreference = "Stop"
$smoke = Join-Path $PSScriptRoot "smoke-local.ps1"
& $smoke -ApiUrl $ApiUrl.TrimEnd('/') -WebUrl $WebUrl.TrimEnd('/')
