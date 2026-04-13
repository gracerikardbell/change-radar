# Record annotated demo with FFmpeg
# Records as AVI then converts to MP4 for maximum compatibility

$ErrorActionPreference = "Stop"

# Refresh PATH to include FFmpeg
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

$tempAvi = "C:\Users\grace\OneDrive\Desktop\Change-Radar-Demo-raw.avi"
$outputMp4 = "C:\Users\grace\OneDrive\Desktop\Change-Radar-Demo.mp4"
$projectDir = "C:\Users\grace\OneDrive\Desktop\Hackathon folder\001-ai-powered-change"

# Remove old files
Remove-Item $tempAvi -Force -ErrorAction SilentlyContinue
Remove-Item $outputMp4 -Force -ErrorAction SilentlyContinue

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Change Radar - Video Demo Recording  " -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start FFmpeg recording as AVI (more compatible intermediate format)
Write-Host "[1/4] Starting screen recording..." -ForegroundColor Yellow

$ffmpegProcess = Start-Process -FilePath "ffmpeg" -ArgumentList @(
    "-f", "gdigrab",
    "-framerate", "24",
    "-offset_x", "0",
    "-offset_y", "0",
    "-video_size", "1920x1080",
    "-draw_mouse", "1",
    "-i", "desktop",
    "-c:v", "mpeg4",
    "-q:v", "3",
    "-t", "75",
    "-y",
    $tempAvi
) -PassThru -WindowStyle Hidden

Start-Sleep -Seconds 2

# Run the annotated demo
Write-Host "[2/4] Running annotated demo..." -ForegroundColor Yellow
Set-Location $projectDir
node scripts/demo-annotated.cjs

# Wait for FFmpeg to finish
Write-Host "[3/4] Finishing recording..." -ForegroundColor Yellow
if (!$ffmpegProcess.HasExited) {
    Start-Sleep -Seconds 3
    if (!$ffmpegProcess.HasExited) {
        Stop-Process -Id $ffmpegProcess.Id -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Seconds 2

# Convert AVI to MP4 with Windows-compatible settings
if (Test-Path $tempAvi) {
    Write-Host "[4/4] Converting to MP4..." -ForegroundColor Yellow
    
    # Use h264_mf (Windows Media Foundation) for best Windows compatibility
    $convertResult = Start-Process -FilePath "ffmpeg" -ArgumentList @(
        "-i", $tempAvi,
        "-c:v", "libx264",
        "-profile:v", "baseline",
        "-level", "3.0",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-y",
        $outputMp4
    ) -Wait -PassThru -WindowStyle Hidden
    
    # Clean up temp file
    Remove-Item $tempAvi -Force -ErrorAction SilentlyContinue
}

# Check result
if (Test-Path $outputMp4) {
    $fileSize = (Get-Item $outputMp4).Length / 1MB
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  SUCCESS!                             " -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Video saved to: $outputMp4" -ForegroundColor White
    Write-Host "File size: $([math]::Round($fileSize, 2)) MB" -ForegroundColor White
    Write-Host ""
    Write-Host "This MP4 uses baseline H.264 profile for maximum compatibility." -ForegroundColor Cyan
    Write-Host "Should work in Clipchamp, Windows Media Player, and browsers." -ForegroundColor Cyan
} else {
    Write-Host "ERROR: Video file not created!" -ForegroundColor Red
}
