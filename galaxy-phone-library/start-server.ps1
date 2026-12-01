param(
  [int]$Port = 8787
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = [System.Net.HttpListener]::new()
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()
Write-Host "GalaxyDex server running at http://localhost:$Port/"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".webp" = "image/webp"
  ".jpg"  = "image/jpeg"
}

try {
  while ($Listener.IsListening) {
    $Ctx = $Listener.GetContext()
    $ReqPath = [System.Uri]::UnescapeDataString($Ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($ReqPath)) { $ReqPath = "index.html" }

    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $ReqPath))
    if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $Ctx.Response.StatusCode = 403
      $Ctx.Response.Close()
      continue
    }

    if (-not (Test-Path $FullPath -PathType Leaf)) {
      $FullPath = Join-Path $Root "index.html"
    }

    $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
    $Ctx.Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
    $Ctx.Response.Headers.Add("Cache-Control", "no-cache")
    $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
    $Ctx.Response.ContentLength64 = $Bytes.Length
    $Ctx.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Ctx.Response.Close()
  }
} finally {
  $Listener.Stop()
}
