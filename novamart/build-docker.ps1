# NovaMart — Build & Run Backend in Docker
# Usage: .\build-docker.ps1
# Run from: C:\Users\hp\OneDrive\Documents\Ecom\novamart

$src = "$PSScriptRoot\server"
$tmp = "C:\nm_build"

Write-Host "`n[1/4] Stopping existing container..." -ForegroundColor Cyan
docker stop novamart-api 2>$null
docker rm   novamart-api 2>$null

Write-Host "[2/4] Copying server to $tmp ..." -ForegroundColor Cyan
if (Test-Path $tmp) { cmd /c "rmdir /S /Q $tmp" }
cmd /c "mkdir $tmp" | Out-Null
robocopy $src $tmp /E /XD node_modules .git /XF seed.js /NFL /NDL /NJH | Out-Null
# Copy .env separately (robocopy skips hidden/dot files on some systems)
cmd /c "copy ""$src\.env"" ""$tmp\.env"" >nul 2>&1"

Write-Host "[3/4] Building image novamart-api ..." -ForegroundColor Cyan
docker build -t novamart-api $tmp
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed!" -ForegroundColor Red; exit 1 }

Write-Host "[4/4] Starting container on port 5000 ..." -ForegroundColor Cyan
docker run -d --name novamart-api -p 5000:5000 --env-file $tmp\.env --restart unless-stopped novamart-api

Write-Host "`nDone! API running at http://localhost:5000/api/health" -ForegroundColor Green
Write-Host "Logs: docker logs -f novamart-api"
Write-Host "Stop: docker stop novamart-api`n"
