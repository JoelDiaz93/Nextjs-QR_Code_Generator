param(
  [string]$ApiUrl = "http://localhost:8081",
  [string]$WebUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$stamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
$email = "smoke+$stamp@qrflow.local"
$password = "Qrflow123!"

function Get-RedirectProbe([string]$url) {
  return (& curl.exe -s -o NUL -w "%{http_code}|%{redirect_url}" $url).Trim()
}

Write-Host "[1/11] Health"
$health = Invoke-WebRequest "$ApiUrl/health" -UseBasicParsing
if ($health.StatusCode -ne 200) { throw "Health check failed" }

Write-Host "[2/11] Frontend"
$homeResponse = Invoke-WebRequest $WebUrl -UseBasicParsing
if ($homeResponse.StatusCode -ne 200) {
  throw "Frontend returned HTTP $($homeResponse.StatusCode)"
}

Write-Host "[3/11] Register + immediate JWT session"
$authBody = @{ email = $email; password = $password } | ConvertTo-Json
$session = Invoke-RestMethod "$ApiUrl/api/auth/register" -Method Post -ContentType "application/json" -Body $authBody
if (-not $session.accessToken) { throw "Registration did not return a token" }

Write-Host "[4/11] Login with the created account"
$login = Invoke-RestMethod "$ApiUrl/api/auth/login" -Method Post -ContentType "application/json" -Body $authBody
if (-not $login.accessToken) { throw "Login did not return a token" }
$headers = @{ Authorization = "Bearer $($login.accessToken)" }

Write-Host "[5/11] Create dynamic QR"
$createBody = @{ name = "Smoke QR"; targetUrl = "https://example.com/first" } | ConvertTo-Json
$qr = Invoke-RestMethod "$ApiUrl/api/qrcodes" -Method Post -Headers $headers -ContentType "application/json" -Body $createBody
if (-not $qr.slug) { throw "QR creation failed" }

Write-Host "[6/11] First redirect uses the original destination"
$firstProbe = Get-RedirectProbe "$ApiUrl/q/$($qr.slug)"
if ($firstProbe -ne "302|https://example.com/first") { throw "Unexpected first redirect: $firstProbe" }

Write-Host "[7/11] Update destination"
$updateBody = @{ name = "Smoke QR"; targetUrl = "https://example.com/second"; isActive = $true; expiresAt = $null } | ConvertTo-Json
$updated = Invoke-RestMethod "$ApiUrl/api/qrcodes/$($qr.id)" -Method Put -Headers $headers -ContentType "application/json" -Body $updateBody
if ($updated.targetUrl -ne "https://example.com/second") { throw "QR destination update failed" }

Write-Host "[8/11] Same slug redirects to the new destination"
$secondProbe = Get-RedirectProbe "$ApiUrl/q/$($qr.slug)"
if ($secondProbe -ne "302|https://example.com/second") { throw "Dynamic redirect did not change destination: $secondProbe" }

Write-Host "[9/11] Owner-scoped analytics include scans"
$analytics = Invoke-RestMethod "$ApiUrl/api/analytics/overview" -Headers $headers
if ($analytics.totalQrCodes -lt 1) { throw "Analytics did not include the created QR" }
if ($analytics.totalScans -lt 2) { throw "Analytics did not include both redirect scans" }

Write-Host "[10/11] Pause blocks the public redirect, then reactivate"
$pauseBody = @{ name = "Smoke QR"; targetUrl = "https://example.com/second"; isActive = $false; expiresAt = $null } | ConvertTo-Json
$paused = Invoke-RestMethod "$ApiUrl/api/qrcodes/$($qr.id)" -Method Put -Headers $headers -ContentType "application/json" -Body $pauseBody
if ($paused.isActive -ne $false) { throw "QR pause failed" }
$pausedStatus = (& curl.exe -s -o NUL -w "%{http_code}" "$ApiUrl/q/$($qr.slug)").Trim()
if ($pausedStatus -ne "404") { throw "Paused QR should return 404, got $pausedStatus" }

$reactivateBody = @{ name = "Smoke QR"; targetUrl = "https://example.com/second"; isActive = $true; expiresAt = $null } | ConvertTo-Json
$reactivated = Invoke-RestMethod "$ApiUrl/api/qrcodes/$($qr.id)" -Method Put -Headers $headers -ContentType "application/json" -Body $reactivateBody
if ($reactivated.isActive -ne $true) { throw "QR reactivation failed" }

Write-Host "[11/11] Delete removes the QR"
Invoke-RestMethod "$ApiUrl/api/qrcodes/$($qr.id)" -Method Delete -Headers $headers | Out-Null
$deletedStatus = (& curl.exe -s -o NUL -w "%{http_code}" "$ApiUrl/q/$($qr.slug)").Trim()
if ($deletedStatus -ne "404") { throw "Deleted QR should return 404, got $deletedStatus" }

Write-Host "QRFlow smoke test passed" -ForegroundColor Green
