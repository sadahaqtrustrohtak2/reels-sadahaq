param(
    [int]$Slot = 11
)

$Host.UI.RawUI.WindowTitle = "Sadahaq Harvester Bridge - Windows"

$SocksPort = 10800 + $Slot - 1
$ServerIP = "35.238.169.145"
$User = "sadahaqtrustrohtak2"

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "🔗 Initializing Sadahaq Harvester Bridge (Windows)" -ForegroundColor Cyan
Write-Host "🔌 Assigned Slot: #$Slot | SOCKS Proxy Port: $SocksPort" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. Setup .ssh directory and write private key
$sshDir = Join-Path $HOME ".ssh"
if (-not (Test-Path $sshDir)) {
    New-Item -ItemType Directory -Path $sshDir -Force | Out-Null
}

$keyPath = Join-Path $sshDir "id_scraper_bridge"
$privateKey = @"
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuAAAAKgCnOuLApzr
iwAAAAtzc2gtZWQyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuA
AAAEDRb381pRaITVhK05Z+JXri/6FS9/DSCgANXOEne8OicNcCI4vVToPV/PzhFb63a01O
u7MrAyD3gKaDaGNpp9G4AAAAJXNhZGFoYXF0cnVzdHJvaHRhazJAc2NyYXBlci1wZXJtYW
5lbnQ=
-----END OPENSSH PRIVATE KEY-----
"@

[System.IO.File]::WriteAllText($keyPath, $privateKey.Replace("`r`n", "`n") + "`n")

# Restrict permissions for OpenSSH on Windows
try {
    icacls $keyPath /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null
} catch {}

# 2. Check OpenSSH availability
$sshCmd = Get-Command "ssh" -ErrorAction SilentlyContinue
if (-not $sshCmd) {
    Write-Host "❌ OpenSSH client is not installed. Please enable it in Windows Settings > Optional Features." -ForegroundColor Red
    exit 1
}

# 3. Clean up any existing instances for this port
Get-Process -Name "ssh" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*$SocksPort*" } | Stop-Process -Force -ErrorAction SilentlyContinue

# 4. Supervisor & Live Monitor Loop
$sshArgs = @(
    "-N", "-T",
    "-R", "$($SocksPort)",
    "-i", "$keyPath",
    "-p", "22",
    "-o", "StrictHostKeyChecking=no",
    "-o", "UserKnownHostsFile=NUL",
    "-o", "ServerAliveInterval=5",
    "-o", "ServerAliveCountMax=2",
    "-o", "ConnectTimeout=6",
    "-o", "ExitOnForwardFailure=yes",
    "-o", "TCPKeepAlive=yes",
    "$User@$ServerIP"
)

$proc = $null

function Cleanup {
    Clear-Host
    Write-Host "============================================================" -ForegroundColor Red
    Write-Host "🛑 BRIDGE DISCONNECTED / TERMINAL CLOSED" -ForegroundColor Red
    Write-Host "============================================================" -ForegroundColor Red
    if ($proc -and -not $proc.HasExited) {
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Bridge stopped. To restart, run the command again." -ForegroundColor Yellow
    exit 0
}

try {
    while ($true) {
        # Check if SSH process is running; if not, launch it
        if (-not $proc -or $proc.HasExited) {
            $pinfo = New-Object System.Diagnostics.ProcessStartInfo
            $pinfo.FileName = "ssh.exe"
            $pinfo.Arguments = $sshArgs -join " "
            $pinfo.UseShellExecute = $false
            $pinfo.CreateNoWindow = $true
            $proc = [System.Diagnostics.Process]::Start($pinfo)
            Start-Sleep -Seconds 2
        }

        # Query public IP
        $myIP = "CHECKING..."
        try {
            $myIP = (Invoke-RestMethod -Uri "https://api.ipify.org" -TimeoutSec 3 -ErrorAction Stop).Trim()
        } catch {
            $myIP = $null
        }

        Clear-Host
        $now = (Get-Date).ToString("HH:mm:ss")
        Write-Host "============================================================" -ForegroundColor Cyan
        Write-Host "       🚀 SADAHAQ HARVESTER BRIDGE - WINDOWS LAPTOP 📡      " -ForegroundColor Cyan
        Write-Host "============================================================" -ForegroundColor Cyan
        Write-Host " 💻 Machine: $env:COMPUTERNAME ($env:USERNAME)"
        Write-Host " 🔌 Slot: #$Slot | SOCKS Proxy Port on GCP: $SocksPort"
        Write-Host " 🌐 Current Laptop Public IP: $(if ($myIP) { $myIP } else { 'NO INTERNET (CHECK WIFI/DATA)' })"
        Write-Host "------------------------------------------------------------"

        if ($proc -and -not $proc.HasExited -and $myIP) {
            Write-Host " 🟢 STATUS: [ONLINE & ROUTING HARVEST TRAFFIC]" -ForegroundColor Green
            Write-Host " ⏱️  Heartbeat: $now | Server: $ServerIP (ACTIVE)" -ForegroundColor Green
            Write-Host " 💡 Keep this PowerShell window open to route traffic." -ForegroundColor Yellow
        } elseif (-not $myIP) {
            Write-Host " 🔴 STATUS: [NO INTERNET ON THIS LAPTOP!]" -ForegroundColor Red
            Write-Host " ⚠️  Wi-Fi or Mobile Hotspot is disconnected. Waiting..." -ForegroundColor Red
        } else {
            Write-Host " 🟡 STATUS: [CONNECTING TO CLUSTER...]" -ForegroundColor Yellow
            Write-Host " 🔄 Establishing encrypted SSH reverse tunnel..." -ForegroundColor Yellow
        }

        Write-Host "============================================================" -ForegroundColor Cyan
        Write-Host " ⚡ Press [Ctrl+C] to Disconnect and Close Bridge." -ForegroundColor Gray

        Start-Sleep -Seconds 3
    }
} finally {
    Cleanup
}
