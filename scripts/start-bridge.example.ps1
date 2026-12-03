# Example launcher for restricted Windows PCs (no admin rights required)
# Copy to start-bridge.local.ps1 and fill in your own VM/Tailscale values.
$ErrorActionPreference = "Stop"
$Host.UI.RawUI.WindowTitle = "Antigravity Mobile Bridge + Tunnel"

$agExe = "$env:LOCALAPPDATA\Programs\antigravity\Antigravity.exe"
$sshKey = "$env:USERPROFILE\.ssh\google_compute_engine"
$vmTarget = "<VM_USER>@<VM_PUBLIC_IP>"      # e.g. user@34.x.x.x
$tailscaleIp = "<VM_TAILSCALE_IP>"          # e.g. 100.x.y.z
$repoRoot = Split-Path -Parent $PSScriptRoot

# 1. Start Antigravity with CDP port 9333 if not listening yet
$cdpUp = netstat -ano | Select-String ":9333\s+LISTENING"
if (-not $cdpUp) {
    if (Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue) {
        Write-Host "[!] Antigravity is running without --remote-debugging-port=9333." -ForegroundColor Yellow
        Read-Host "Quit Antigravity from tray icon, then press Enter"
    }
    Start-Process -FilePath $agExe -ArgumentList "--remote-debugging-port=9333"
    Start-Sleep -Seconds 3
}

# 2. Start bridge bound strictly to 127.0.0.1:5000
$bridgeUp = netstat -ano | Select-String ":5000\s+LISTENING"
if (-not $bridgeUp) {
    Start-Process -FilePath "node" -ArgumentList "src/http-server.mjs" -WorkingDirectory $repoRoot -WindowStyle Minimized
    Start-Sleep -Seconds 2
}

Write-Host "Phone URL (Tailscale ON): http://${tailscaleIp}:5000" -ForegroundColor Green
Write-Host "PC Admin (set PIN here):  http://127.0.0.1:5000/admin" -ForegroundColor Yellow

# 3. Keep ssh -R reverse tunnel alive with auto-reconnect
while ($true) {
    ssh -N -R 127.0.0.1:5000:127.0.0.1:5000 -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes -i $sshKey $vmTarget
    Start-Sleep -Seconds 3
}
