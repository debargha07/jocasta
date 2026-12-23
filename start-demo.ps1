$ErrorActionPreference = 'Stop'

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir 'backend'
$PythonExe = Join-Path $BackendDir '.venv\Scripts\python.exe'
$CloudflaredExe = 'C:\Program Files (x86)\cloudflared\cloudflared.exe'
$VercelUrl = 'https://jocasta-hazel.vercel.app'

if (-not (Test-Path $PythonExe)) {
    Write-Error "Backend virtual environment not found at $PythonExe"
}
if (-not (Test-Path $CloudflaredExe)) {
    $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cmd) {
        $CloudflaredExe = $cmd.Source
    } else {
        Write-Error "cloudflared not found. Install it with: winget install Cloudflare.cloudflared"
    }
}

$uvicornProc = $null
$tunnelProc = $null
$tunnelLog = Join-Path $env:TEMP 'jocasta-cloudflared.log'
$uvicornLog = Join-Path $env:TEMP 'jocasta-uvicorn.log'

try {
    $backendReady = $false
    try {
        $resp = Invoke-WebRequest -Uri 'http://127.0.0.1:8000/api/health' -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) { $backendReady = $true }
    } catch { }

    if ($backendReady) {
        Write-Host '[1/3] FastAPI backend is already running on http://127.0.0.1:8000'
    } else {
        Write-Host '[1/3] Starting FastAPI + DeBERTa-v3 backend (first load takes ~20-60s)...'
        if (Test-Path $uvicornLog) { Remove-Item $uvicornLog -Force }
        $uvicornProc = Start-Process -FilePath $PythonExe `
            -ArgumentList '-m', 'uvicorn', 'app.main:app', '--app-dir', $BackendDir, '--host', '127.0.0.1', '--port', '8000' `
            -RedirectStandardOutput $uvicornLog `
            -RedirectStandardError ($uvicornLog + '.err') `
            -WindowStyle Hidden `
            -PassThru

        $deadline = (Get-Date).AddSeconds(120)
        while ((Get-Date) -lt $deadline) {
            if ($uvicornProc.HasExited) {
                throw "FastAPI exited unexpectedly. Check $uvicornLog.err"
            }
            try {
                $resp = Invoke-WebRequest -Uri 'http://127.0.0.1:8000/api/health' -UseBasicParsing -TimeoutSec 2
                if ($resp.StatusCode -eq 200) {
                    $backendReady = $true
                    break
                }
            } catch { }
            Start-Sleep -Seconds 2
        }
        if (-not $backendReady) {
            throw 'Timed out waiting for FastAPI /api/health'
        }
        Write-Host '[1/3] FastAPI backend ready!'
    }

    Write-Host '[2/3] Starting Cloudflare Tunnel...'
    if (Test-Path $tunnelLog) { Remove-Item $tunnelLog -Force }
    if (Test-Path ($tunnelLog + '.err')) { Remove-Item ($tunnelLog + '.err') -Force }

    $tunnelProc = Start-Process -FilePath $CloudflaredExe `
        -ArgumentList 'tunnel', '--url', 'http://127.0.0.1:8000' `
        -RedirectStandardOutput $tunnelLog `
        -RedirectStandardError ($tunnelLog + '.err') `
        -WindowStyle Hidden `
        -PassThru

    $tunnelUrl = $null
    $deadline = (Get-Date).AddSeconds(30)
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Milliseconds 500
        foreach ($f in @($tunnelLog, ($tunnelLog + '.err'))) {
            if (Test-Path $f) {
                $content = Get-Content $f -Raw -ErrorAction SilentlyContinue
                if ($content -match '(https://[a-z0-9-]+\.trycloudflare\.com)') {
                    $tunnelUrl = $Matches[1]
                    break
                }
            }
        }
        if ($tunnelUrl) { break }
    }

    if (-not $tunnelUrl) {
        throw "Could not read trycloudflare.com URL. Check $tunnelLog.err"
    }

    $demoUrl = "$VercelUrl/?api=$tunnelUrl"
    Set-Clipboard -Value $demoUrl

    Write-Host ''
    Write-Host '[3/3] Jocasta Live Demo Ready!' -ForegroundColor Cyan
    Write-Host "  Tunnel URL : $tunnelUrl"
    Write-Host "  Share URL  : $demoUrl  (copied to clipboard)" -ForegroundColor Green
    Write-Host ''
    Write-Host 'Opening browser... Press Ctrl+C in this window when finished to stop the tunnel and backend.'

    Start-Process $demoUrl

    while (-not $tunnelProc.HasExited) {
        Start-Sleep -Seconds 2
    }
} finally {
    Write-Host "`nStopping Jocasta demo processes..."
    if ($tunnelProc -and -not $tunnelProc.HasExited) {
        Stop-Process -Id $tunnelProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($uvicornProc -and -not $uvicornProc.HasExited) {
        Stop-Process -Id $uvicornProc.Id -Force -ErrorAction SilentlyContinue
    }
}
