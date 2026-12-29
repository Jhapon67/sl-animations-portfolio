$ErrorActionPreference = "Stop"

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeDir = "C:\Users\Jhapon\AppData\Local\Programs\sl-animation-node-v22.24.0"
$nodeExe = Join-Path $nodeDir "node.exe"
$viteScript = Join-Path $projectDir "node_modules\vite\bin\vite.js"
$url = "http://127.0.0.1:5173/"
$logBase = Join-Path $env:TEMP "sl-animation-vite"
$stdoutLog = "$logBase-out.log"
$stderrLog = "$logBase-err.log"

try {
    if (-not (Test-Path $nodeExe)) {
        throw "Node.js was not found at $nodeExe. Install Node.js or update the path in start-website.ps1."
    }

    if (-not (Test-Path $viteScript)) {
        throw "Vite dependencies are missing. Open a terminal in the project folder and run: npm.cmd install"
    }

    $alreadyRunning = $false
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2
        $alreadyRunning = $response.Content.Contains("/@vite/client")
        if (-not $alreadyRunning) {
            throw "Port 5173 is already serving a different app. Stop that app or change the port in start-website.ps1."
        }
    } catch {
        if ($_.Exception.Message -like "Port 5173 is already*") {
            throw
        }
    }

    if (-not $alreadyRunning) {
        $arguments = "`"$viteScript`" --host 0.0.0.0 --port 5173 --strictPort"
        Start-Process -FilePath $nodeExe `
            -ArgumentList $arguments `
            -WorkingDirectory $projectDir `
            -WindowStyle Hidden `
            -RedirectStandardOutput $stdoutLog `
            -RedirectStandardError $stderrLog | Out-Null

        $ready = $false
        for ($attempt = 0; $attempt -lt 30; $attempt++) {
            Start-Sleep -Milliseconds 500
            try {
                $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2
                if ($response.Content.Contains("/@vite/client")) {
                    $ready = $true
                    break
                }
            } catch {
            }
        }

        if (-not $ready) {
            $details = ""
            if (Test-Path $stderrLog) {
                $details = Get-Content $stderrLog -Raw
            }
            throw "Vite did not start on port 5173. Check $stderrLog. $details"
        }
    }

    Start-Process $url
    Write-Host "Website is running at $url. You can close VS Code; use start-website.bat to open it again."
} catch {
    Write-Error $_
    exit 1
}
