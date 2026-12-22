$url = 'http://localhost:8080'

# Tunggu server siap (maks. 90 detik)
for ($i = 0; $i -lt 90; $i++) {
  try {
    $c = New-Object System.Net.Sockets.TcpClient('localhost', 8080)
    $c.Close()
    break
  } catch {
    Start-Sleep -Seconds 1
  }
}

# Buka Chrome. Jika Chrome tidak ditemukan, pakai browser default.
$candidates = @(
  (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe')
)
$chrome = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if ($chrome) {
  Start-Process -FilePath $chrome -ArgumentList $url
} else {
  Start-Process $url
}
