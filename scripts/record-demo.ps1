$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

$aviPath = "C:\Users\grace\OneDrive\Desktop\Change-Radar-Demo.avi"
$mp4Path = "C:\Users\grace\OneDrive\Desktop\Change-Radar-Demo.mp4"
$demoScript = "C:\Users\grace\OneDrive\Desktop\Hackathon folder\001-ai-powered-change\scripts\demo-annotated.cjs"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CHANGE RADAR VIDEO DEMO RECORDER" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check server
Write-Host "Checking server..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5
    Write-Host "Server running!" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Server not running. Start it with: npm start" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Starting browser and recording in 3 seconds..." -ForegroundColor Yellow
Write-Host ""
Start-Sleep -Seconds 3

# Start FFmpeg recording FULL SCREEN (video only)
Write-Host "Recording FULL SCREEN (video)..." -ForegroundColor Green
$ffmpegJob = Start-Job -ScriptBlock {
    param($output)
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    & ffmpeg -y -f gdigrab -framerate 24 -t 95 -i desktop -c:v mpeg4 -q:v 3 $output 2>&1
} -ArgumentList $aviPath

# Give FFmpeg a moment to start
Start-Sleep -Seconds 3

# Run the Puppeteer demo
Write-Host "Running demo..." -ForegroundColor Cyan
Push-Location "C:\Users\grace\OneDrive\Desktop\Hackathon folder\001-ai-powered-change"
node $demoScript
Pop-Location

# Wait for FFmpeg to finish (it has a time limit)
Write-Host "Waiting for recording to finalize..." -ForegroundColor Yellow
Wait-Job $ffmpegJob -Timeout 60 | Out-Null
Stop-Job $ffmpegJob -ErrorAction SilentlyContinue
Remove-Job $ffmpegJob -ErrorAction SilentlyContinue

Start-Sleep -Seconds 2

# Convert AVI to MP4 (no audio)
if (Test-Path $aviPath) {
    Write-Host "Converting to MP4..." -ForegroundColor Yellow
    
    # Convert video only (no audio)
    & ffmpeg -y -i $aviPath -c:v libx264 -profile:v baseline -level 3.0 -preset fast -crf 23 -pix_fmt yuv420p -movflags +faststart $mp4Path 2>&1 | Out-Null
    
    if (Test-Path $mp4Path) {
        $fileSize = (Get-Item $mp4Path).Length / 1MB
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "  DEMO VIDEO SAVED!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "Location: $mp4Path" -ForegroundColor White
        Write-Host "Size: $([math]::Round($fileSize, 2)) MB" -ForegroundColor White
        
        # Clean up AVI
        Remove-Item $aviPath -Force -ErrorAction SilentlyContinue
    } else {
        Write-Host "MP4 conversion failed, AVI available at: $aviPath" -ForegroundColor Yellow
    }
} else {
    Write-Host "Warning: Video file may not have saved correctly." -ForegroundColor Yellow
}
