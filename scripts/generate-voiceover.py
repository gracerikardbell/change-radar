import asyncio
import edge_tts
import os

# Narration script with timing (text, output_file)
NARRATIONS = [
    ("Welcome to Change Radar. An AI-powered change orchestration engine.", "01-intro.mp3"),
    ("Organisations struggle to coordinate multiple change initiatives happening at the same time.", "02-problem.mp3"),
    ("The heatmap shows change load per team. Each cell represents the number of in-flight change initiatives affecting that team at any given time.", "03-heatmap.mp3"),
    ("Green means safe, with 0 to 3 initiatives. Amber means busy, with 4 to 6. Red means overloaded, with 7 or more.", "04-colours.mp3"),
    ("Submit initiative. This is where you input your change initiatives.", "05-submit.mp3"),
    ("You can describe your initiative in natural language. AI extracts dates, teams, and scope automatically.", "06-natural-language.mp3"),
    ("Or upload documents like project briefs and change proposals. AI will extract the details for you.", "07-upload.mp3"),
    ("The portfolio list shows all active initiatives. Track what's in flight across the organisation.", "08-portfolio.mp3"),
    ("Thinking about starting a new change initiative? When should you roll it out to minimise disruption?", "09-question.mp3"),
    ("Use Simulate Timing to test different rollout dates before committing to your change calendar.", "10-simulate.mp3"),
    ("Select your initiative and proposed dates. But how do you know if this timing works?", "11-dates.mp3"),
    ("Click AI Suggest. It analyses your entire change calendar and recommends optimal timing windows.", "12-ai-suggest.mp3"),
    ("The AI Timing Analysis panel appears with suggested timing windows.", "13-analysis.mp3"),
    ("Each suggestion shows risk level, dates, and rationale for why this timing works.", "14-suggestions.mp3"),
    ("Click any suggested window to apply it, then simulate to see the impact.", "15-apply.mp3"),
    ("Hit simulate to preview the impact on the entire organisation.", "16-simulate-btn.mp3"),
    ("The heatmap updates instantly. See how the new timing affects team load across months.", "17-heatmap-update.mp3"),
    ("Make data-driven decisions. Avoid overloading teams. Prevent change fatigue. Increase success rates.", "18-benefits.mp3"),
    ("Change Radar. Orchestrate transformation with confidence.", "19-finale.mp3"),
]

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

async def generate_audio(text, filename, voice="en-AU-NatashaNeural"):
    """Generate audio using Edge TTS with Australian accent"""
    output_path = os.path.join(OUTPUT_DIR, "voiceover", filename)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    communicate = edge_tts.Communicate(text, voice, rate="-5%")
    await communicate.save(output_path)
    print(f"Generated: {filename}")
    return output_path

async def main():
    print("Generating voice-over audio files...")
    print(f"Using Australian English voice: en-AU-NatashaNeural")
    print()
    
    for text, filename in NARRATIONS:
        await generate_audio(text, filename)
    
    print()
    print("All audio files generated in scripts/voiceover/")
    
    # Create combined audio with timing
    print("\nTo use: Run record-with-voiceover.ps1")

if __name__ == "__main__":
    asyncio.run(main())
