$ErrorActionPreference = "Stop"

$baseUrl = $env:SPARK_API_BASE_URL
if (-not $baseUrl) {
  $baseUrl = "http://localhost:3001"
}

Write-Host "Smoke test against $baseUrl"

$loginBody = @{ phone = "13800000000"; name = "SparkUser" } | ConvertTo-Json
$login = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
$token = $login.token
if (-not $token) { throw "Login failed: no token" }

$headers = @{ Authorization = "Bearer $token" }

$me = Invoke-RestMethod -Uri "$baseUrl/auth/me" -Headers $headers
if (-not $me.id) { throw "Auth/me failed" }

$zones = Invoke-RestMethod -Uri "$baseUrl/zones" -Headers $headers
if ($zones.Count -lt 1) { throw "Zones API failed" }

$rewriteBody = @{ text = "Please help me pick up a package today." } | ConvertTo-Json
$rewrite = Invoke-RestMethod -Uri "$baseUrl/tasks/rewrite" -Method Post -Headers $headers -ContentType "application/json" -Body $rewriteBody
if (-not $rewrite.rewritten) { throw "Task rewrite failed" }

$publishBody = @{
  title = "Smoke test task"
  description = "Please help me pick up a package today."
  aiRewritten = $rewrite.rewritten
  budgetRmb = 30
  deadline = "today"
  location = "library"
  zoneCodes = @("geo", "all")
} | ConvertTo-Json
$publish = Invoke-RestMethod -Uri "$baseUrl/tasks/publish" -Method Post -Headers $headers -ContentType "application/json" -Body $publishBody
if (-not $publish.taskId) { throw "Task publish failed" }

$reco = Invoke-RestMethod -Uri "$baseUrl/tasks/recommendations?zoneCode=all" -Headers $headers
if ($reco.Count -lt 1) { throw "Recommendations failed" }

$wallet = Invoke-RestMethod -Uri "$baseUrl/wallet/balance" -Headers $headers
if ($null -eq $wallet.starSandBalance) { throw "Wallet balance failed" }

Write-Host "Smoke test passed."
