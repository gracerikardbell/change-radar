import asyncio
import edge_tts
import os
import subprocess
from pathlib import Path

SCRIPT_DIR = Path(__file__).parent
VOICEOVER_DIR = SCRIPT_DIR / "voiceover"

# Narration with timing (text, duration_after_in_seconds)
# Duration is how long to wait AFTER this audio before the next segment
# CONDENSED VERSION - targeting 70 seconds total
NARRATIONS = [
    ("Change Radar. AI-powered change orchestration.", 0.5),
    ("The heatmap shows change load per team. A traffic light system: green is safe, red is overloaded.", 1.5),
    ("Submit initiatives using natural language or document upload. AI extracts the details.", 1.5),
    ("The portfolio tracks all active initiatives across the organisation.", 1.0),
    ("When should you roll out a new change? Use Simulate Timing to find out.", 1.5),
    ("Click AI Suggest. It analyses your calendar and recommends optimal timing.", 3.0),
    ("AI shows suggested windows with risk levels and rationale.", 1.5),
    ("Apply a suggestion and simulate to see the impact.", 2.0),
    ("The heatmap updates instantly. Make data-driven decisions.", 1.0),
    ("Change Radar. Orchestrate transformation with confidence.", 1.0),
]

async def generate_audio_segment(text, filename, voice="en-AU-NatashaNeural"):
    """Generate single audio segment"""
    output_path = VOICEOVER_DIR / filename
    communicate = edge_tts.Communicate(text, voice, rate="+10%")
    await communicate.save(str(output_path))
    return output_path

def get_audio_duration(filepath):
    """Get duration of audio file in seconds"""
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", str(filepath)],
        capture_output=True, text=True
    )
    import json
    data = json.loads(result.stdout)
    return float(data["format"]["duration"])

async def main():
    print("Generating complete voice-over track...")
    print()
    
    VOICEOVER_DIR.mkdir(exist_ok=True)
    
    # Generate all audio segments
    segments = []
    for i, (text, gap_after) in enumerate(NARRATIONS):
        filename = f"segment_{i:02d}.mp3"
        print(f"Generating: {filename}")
        await generate_audio_segment(text, filename)
        duration = get_audio_duration(VOICEOVER_DIR / filename)
        segments.append((VOICEOVER_DIR / filename, duration, gap_after))
    
    # Create silence file for gaps
    silence_file = VOICEOVER_DIR / "silence.mp3"
    subprocess.run([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", 
        "-t", "1", "-c:a", "libmp3lame", "-q:a", "4", str(silence_file)
    ], capture_output=True)
    
    # Create concat file for FFmpeg
    concat_file = VOICEOVER_DIR / "concat.txt"
    with open(concat_file, "w") as f:
        for segment_path, duration, gap_after in segments:
            f.write(f"file '{segment_path.name}'\n")
            if gap_after > 0:
                # Add silence for the gap
                for _ in range(int(gap_after)):
                    f.write(f"file 'silence.mp3'\n")
    
    # Concatenate all audio into single track
    output_file = SCRIPT_DIR / "voiceover" / "complete-voiceover.mp3"
    print()
    print("Concatenating into single track...")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", 
        "-i", str(concat_file), "-c:a", "libmp3lame", "-q:a", "2",
        str(output_file)
    ], capture_output=True)
    
    total_duration = get_audio_duration(output_file)
    print(f"\n✅ Complete voice-over generated!")
    print(f"   File: {output_file}")
    print(f"   Duration: {total_duration:.1f} seconds")
    print()
    print("Next step: Run record-demo.ps1 to record video, then merge will be automatic")

if __name__ == "__main__":
    asyncio.run(main())
