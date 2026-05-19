import sys
from youtube_transcript_api import YouTubeTranscriptApi

try:
    video_id = "-xkLB3VHXCs"
    transcript = YouTubeTranscriptApi.get_transcript(video_id, languages=['fr', 'en'])
    
    with open('transcript.txt', 'w', encoding='utf-8') as f:
        for item in transcript:
            f.write(f"{item['text']} ")
            
    print("Transcript saved to transcript.txt")
except Exception as e:
    print(f"Error: {e}")
