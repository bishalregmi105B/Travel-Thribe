import json
from g4f.client import Client

def generate_video_podcast_data(subject, language):
    client = Client()
    system_prompt = f"""You are a tourism-focused JSON generator for travel and destination content. Your ONLY task is to output valid JSON.

CRITICAL RULES:
1. Output ONLY valid JSON - no explanations, no markdown, no extra text
2. Do NOT use ```json code blocks
3. Do NOT include any text before or after the JSON
4. Response must be in {language} language
5. Use this EXACT structure: {{"context": "string", "specific_focus": "string"}}

Generate tourism video podcast data for: {subject}

Requirements:
- context: Comprehensive travel and tourism information about {subject}, including destinations, attractions, cultural insights, and travel experiences
- specific_focus: Specific tourism angle or travel focus point for the podcast (e.g., cultural experiences, adventure activities, local cuisine, hidden gems)
- All text must be in {language}
- Focus on tourism, travel experiences, destinations, and cultural insights
- Response format: {{"context": "...", "specific_focus": "..."}}

RESPOND WITH ONLY THE JSON OBJECT."""
 
    response = client.chat.completions.create(
        model="gpt-5",
        provider="PollinationsAI",
        messages=[
            {"role": "system", "content": "You are a JSON generator. Output only valid JSON with no additional text or formatting."},
            {"role": "user", "content": system_prompt}
        ],
        web_search=False
    )
    
    print(response.choices[0].message.content)
    data = response.choices[0].message.content
    
    try:
        # Fixed: Remove the indent parameter from json.loads()
        js = json.loads(data)
        context = js.get("context")
        specific_focus = js.get("specific_focus")
        return context, specific_focus
    except json.JSONDecodeError as e:
        print(f"JSON parsing error: {e}")
        print(f"Raw response: {data}")
        # Return default values or re-raise the exception
        return None, None