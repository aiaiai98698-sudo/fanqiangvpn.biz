param(
  [string]$HostName = "fanqiangvpn.biz",
  [string]$Key = $env:INDEXNOW_KEY,
  [string]$SitemapPath = "dist/sitemap-0.xml"
)

if (-not $Key) {
  Write-Error "INDEXNOW_KEY environment variable is not set. Aborting."
  exit 1
}
if (-not (Test-Path $SitemapPath)) {
  Write-Error "Sitemap not found at $SitemapPath. Run npm run build first."
  exit 1
}

[xml]$xml = Get-Content $SitemapPath
$urls = @($xml.urlset.url.loc | Where-Object { $_ -like "https://$HostName/*" })
Write-Host "Found $($urls.Count) canonical URLs for $HostName"

$payload = @{
  host = $HostName
  key = $Key
  keyLocation = "https://$HostName/$Key.txt"
  urlList = $urls
} | ConvertTo-Json -Depth 4

$resp = Invoke-WebRequest -Uri "https://api.indexnow.org/indexnow" -Method POST -ContentType "application/json; charset=utf-8" -Body $payload -UseBasicParsing
Write-Host "IndexNow HTTP Status: $($resp.StatusCode)"
