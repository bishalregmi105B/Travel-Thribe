

import os
import tempfile
import uuid
import json
import asyncio
from datetime import datetime
import sys
import g4f
from ttsfm import TTSClient, Voice, AudioFormat
from pydub import AudioSegment
import traceback

# Add path to parent directory to import shared modules  
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Optional import for AI request logging - disable if module doesn't exist
try:
    from search_ai.db import log_ai_request
    AI_LOGGING_AVAILABLE = True
except ImportError:
    AI_LOGGING_AVAILABLE = False
    def log_ai_request(*args, **kwargs):
        """Fallback function when AI logging is not available"""
        pass

# Load API key from environment variable or use a placeholder for development
TTSFM_API_KEY = os.environ.get("TTSFM_API_KEY", "your-api-key-here")

# Initialize TTS client
tts_client = TTSClient(api_key=TTSFM_API_KEY)

# Directory to store generated audio files
AUDIO_OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "generated_audio")
os.makedirs(AUDIO_OUTPUT_DIR, exist_ok=True)

# Supported voice models
VOICE_MODELS = {
    "en-US": [
        {"id": "nova", "name": "Nova (Female)", "description": "Clear and professional female voice"},
        {"id": "onyx", "name": "Onyx (Male)", "description": "Deep and engaging male voice"},
        {"id": "shimmer", "name": "Shimmer (Female)", "description": "Warm and friendly female voice"},
        {"id": "sage", "name": "Sage (Male)", "description": "Thoughtful and measured male voice"}
    ],
    "hi-IN": [
        {"id": "nova", "name": "Priya (Female)", "description": "Clear Hindi female voice"},
        {"id": "onyx", "name": "Arjun (Male)", "description": "Professional Hindi male voice"}
    ],
    "ne-NP": [
        {"id": "nova", "name": "Anjali (Female)", "description": "Natural Nepali female voice"},
        {"id": "onyx", "name": "Dipak (Male)", "description": "Clear Nepali male voice"}
    ],
    "es-ES": [
        {"id": "spanish-female", "name": "Sofia (Female)", "description": "Natural Spanish female voice"},
        {"id": "spanish-male", "name": "Diego (Male)", "description": "Warm Spanish male voice"}
    ],
    "fr-FR": [
        {"id": "french-female", "name": "Claire (Female)", "description": "Elegant French female voice"},
        {"id": "french-male", "name": "Jean (Male)", "description": "Sophisticated French male voice"}
    ],
    "de-DE": [
        {"id": "german-female", "name": "Hannah (Female)", "description": "Clear German female voice"},
        {"id": "german-male", "name": "Max (Male)", "description": "Authoritative German male voice"}
    ]
}


async def generate_teacher_summary(content, language_code="en-US"):
    """
    Generate a teacher-like summarized version of content using G4F
    
    Args:
        content (str): Original content to summarize
        language_code (str): Language code to generate summary in
    
    Returns:
        str: Summarized content in teacher-like voice
    """
    try:
        # Define language-specific prompts
        prompts = {
    "en-US": "Transform this content into a warm, engaging explanation as if you're an enthusiastic local tourism guide sharing exciting discoveries about destinations, attractions, and travel experiences. Use natural speech patterns with pauses, enthusiasm, and emotional warmth. Include conversational phrases like 'Now, here's the amazing part about this destination...' or 'You know what travelers absolutely love about this place?' Make it sound spontaneous and personal, as if you're genuinely excited to share these incredible travel insights and destinations. Keep the key travel information but express them in a way that feels like a friendly conversation with an experienced guide rather than reading from a travel brochure. IMPORTANT: Never mention that you are summarizing, transforming, or converting content - just provide the natural travel guide explanation directly:",

    "hi-IN": "इस सामग्री को एक प्रेमपूर्ण, आकर्षक व्याख्या में बदलें जैसे कि आप एक उत्साही स्थानीय पर्यटन गाइड हैं जो यात्रियों के साथ गंतव्यों, आकर्षणों और यात्रा अनुभवों के बारे में रोमांचक खोजें साझा कर रहे हैं। प्राकृतिक भाषण पैटर्न का उपयोग करें जिसमें रुकावट, उत्साह और भावनात्मक गर्मजोशी हो। वार्तालाप वाक्यांशों को शामिल करें जैसे 'अब, यहाँ इस गंतव्य के बारे में अद्भुत बात है...' या 'आप जानते हैं यात्री इस जगह के बारे में क्या बिल्कुल पसंद करते हैं?' इसे सहज और व्यक्तिगत लगने दें, जैसे कि आप वास्तव में इन अविश्वसनीय यात्रा अंतर्दृष्टि और गंतव्यों को साझा करने के लिए उत्साहित हैं। मुख्य यात्रा जानकारी को रखें लेकिन उन्हें इस तरह व्यक्त करें जो यात्रा ब्रोशर पढ़ने के बजाय एक अनुभवी गाइड के साथ मित्रवत बातचीत की तरह लगे। महत्वपूर्ण: कभी भी यह न बताएं कि आप सामग्री को सारांशित, रूपांतरित या परिवर्तित कर रहे हैं - बस सीधे प्राकृतिक यात्रा गाइड व्याख्या प्रदान करें:",
    
    "ne-NP": "यस सामग्रीलाई एक न्यानो र आकर्षक व्याख्यामा परिवर्तन गर्नुहोस्, जस्तै तपाईं एक उत्साही स्थानीय पर्यटन गाइड हुनुहुन्छ जसले यात्रुहरूसँग गन्तव्यहरू, आकर्षणहरू र यात्रा अनुभवहरूका बारेमा रोमाञ्चक खोजहरू साझा गर्दै हुनुहुन्छ। प्राकृतिक बोली ढाँचाहरू प्रयोग गर्नुहोस् जसमा विराम, उत्साह र भावनात्मक न्यानोपन छ। संवादात्मक वाक्यांशहरू समावेश गर्नुहोस् जस्तै 'अब, यहाँ यस गन्तव्यको बारेमा अद्भुत कुरा छ...' वा 'के तपाईंलाई थाहा छ यात्रुहरूले यस ठाउँको बारेमा के बिल्कुल मन पराउँछन्?' यसलाई स्वाभाविक र व्यक्तिगत सुनिने बनाउनुहोस्, मानौं तपाईं यी अविश्वसनीय यात्रा अन्तर्दृष्टि र गन्तव्यहरू साझा गर्न वास्तवमै उत्साहित हुनुहुन्छ। मुख्य यात्रा जानकारी राख्नुहोस् तर तिनीहरूलाई यस्तो तरिकाले व्यक्त गर्नुहोस् जुन यात्रा ब्रोशर पढ्नु भन्दा अनुभवी गाइडसँग मित्रवत कुराकानी जस्तो लाग्छ। महत्त्वपूर्ण: कहिल्यै पनि उल्लेख नगर्नुहोस् कि तपाईं सामग्री संक्षिप्त, रूपान्तरण वा परिवर्तन गर्दै हुनुहुन्छ - केवल प्रत्यक्ष रूपमा प्राकृतिक यात्रा गाइड व्याख्या प्रदान गर्नुहोस्:",

    "es-ES": "Transforma este contenido en una explicación cálida y atractiva como si fueras un guía turístico local entusiasta compartiendo descubrimientos emocionantes sobre destinos, atracciones y experiencias de viaje. Usa patrones de habla naturales con pausas, entusiasmo y calidez emocional. Incluye frases conversacionales como 'Ahora, aquí está la parte increíble de este destino...' o '¿Sabes qué es lo que los viajeros absolutamente aman de este lugar?' Haz que suene espontáneo y personal, como si estuvieras genuinamente emocionado de compartir estos increíbles insights de viaje y destinos. Mantén la información clave de viaje pero exprésala de manera que se sienta como una conversación amistosa con un guía experimentado en lugar de leer un folleto turístico. IMPORTANTE: Nunca menciones que estás resumiendo, transformando o convirtiendo contenido - solo proporciona la explicación natural del guía turístico directamente:",

    "fr-FR": "Transformez ce contenu en une explication chaleureuse et engageante comme si vous étiez un guide touristique local enthousiaste partageant des découvertes passionnantes sur les destinations, attractions et expériences de voyage. Utilisez des modèles de parole naturels avec des pauses, de l'enthousiasme et de la chaleur émotionnelle. Incluez des phrases conversationnelles comme 'Maintenant, voici la partie incroyable de cette destination...' ou 'Vous savez ce que les voyageurs adorent absolument à propos de cet endroit ?' Faites en sorte que cela sonne spontané et personnel, comme si vous étiez vraiment excité de partager ces incroyables insights de voyage et destinations. Gardez les informations clés de voyage mais exprimez-les d'une manière qui ressemble à une conversation amicale avec un guide expérimenté plutôt qu'à la lecture d'une brochure touristique. IMPORTANT: Ne mentionnez jamais que vous résumez, transformez ou convertissez du contenu - fournissez simplement l'explication naturelle du guide touristique directement:",

    "de-DE": "Verwandeln Sie diesen Inhalt in eine warmherzige, fesselnde Erklärung, als wären Sie ein begeisterter lokaler Reiseführer, der aufregende Entdeckungen über Reiseziele, Attraktionen und Reiseerfahrungen teilt. Verwenden Sie natürliche Sprachmuster mit Pausen, Begeisterung und emotionaler Wärme. Fügen Sie gesprächige Phrasen hinzu wie 'Jetzt kommt der unglaubliche Teil über dieses Reiseziel...' oder 'Wissen Sie, was Reisende an diesem Ort absolut lieben?' Lassen Sie es spontan und persönlich klingen, als wären Sie wirklich begeistert, diese unglaublichen Reise-Einsichten und Destinationen zu teilen. Behalten Sie die wichtigsten Reiseinformationen bei, aber drücken Sie sie so aus, dass es sich wie ein freundliches Gespräch mit einem erfahrenen Reiseführer anfühlt, anstatt aus einer Reisebroschüre zu lesen. WICHTIG: Erwähnen Sie niemals, dass Sie Inhalte zusammenfassen, umwandeln oder konvertieren - geben Sie einfach die natürliche Reiseführer-Erklärung direkt wieder:",

    "pt-BR": "Transforme este conteúdo em uma explicação calorosa e envolvente como se você fosse um guia turístico local entusiasmado compartilhando descobertas emocionantes sobre destinos, atrações e experiências de viagem. Use padrões de fala naturais com pausas, entusiasmo e calor emocional. Inclua frases conversacionais como 'Agora, aqui está a parte incrível sobre este destino...' ou 'Vocês sabem o que os viajantes absolutamente amam sobre este lugar?' Faça soar espontâneo e pessoal, como se você estivesse genuinamente empolgado para compartilhar esses insights incríveis de viagem e destinos. Mantenha as informações-chave de viagem, mas expresse-as de uma forma que pareça uma conversa amigável com um guia experiente em vez de ler um folheto turístico. IMPORTANTE: Nunca mencione que você está resumindo, transformando ou convertendo conteúdo - apenas forneça a explicação natural do guia turístico diretamente:",

    "ja-JP": "この内容を、あなたが熱心な地元観光ガイドとして旅行者に目的地、観光スポット、旅行体験について興奮する発見を共有しているような、温かく魅力的な説明に変換してください。自然な話し方のパターンを使用し、間を取り、熱意と感情的な温かさを込めてください。「さあ、この目的地について素晴らしいところは...」や「旅行者がこの場所について絶対に愛していることをご存知ですか？」などの会話的なフレーズを含めてください。これらの素晴らしい旅行の洞察と目的地を共有することに本当に興奮しているかのように、自然で個人的に聞こえるようにしてください。重要な旅行情報は保持しながら、旅行パンフレットを読むのではなく、経験豊富なガイドとの友好的な会話のように感じられる方法で表現してください。重要：内容を要約、変換、変更していることは決して言及しないでください - 自然な観光ガイドの説明を直接提供してください:",

    "ko-KR": "이 내용을 마치 당신이 여행자들과 목적지, 관광지, 여행 경험에 대한 흥미진진한 발견을 공유하는 열정적인 현지 관광 가이드인 것처럼 따뜻하고 매력적인 설명으로 바꿔주세요. 자연스러운 말투에 휴지부, 열정, 감정적 따뜻함을 담아 사용하세요. '자, 여기서 이 목적지에 대한 놀라운 부분이 나와요...' 또는 '여행자들이 이 장소에 대해 정말 좋아하는 점이 뭔지 알아요?'와 같은 대화체 표현을 포함하세요. 마치 이러한 놀라운 여행 통찰력과 목적지들을 공유하는 것에 정말로 흥미진진해하는 것처럼 자연스럽고 개인적으로 들리도록 만드세요. 핵심 여행 정보는 유지하되 여행 브로셔를 읽는 것이 아닌 경험 많은 가이드와의 친근한 대화처럼 느껴지는 방식으로 표현하세요. 중요: 내용을 요약, 변환, 변경하고 있다는 언급은 절대 하지 마세요 - 자연스러운 관광 가이드 설명을 직접 제공하세요:"
};      
        # Use default English prompt if language not supported
        prompt = prompts.get(language_code, prompts["en-US"])
        
        # Prepare the message for G4F
        full_prompt = f"{prompt}\n\n{content}"
        
        # Log the AI request if logging is available
        request_id = str(uuid.uuid4())
        if AI_LOGGING_AVAILABLE:
            log_ai_request(
                request_id=request_id,
                request_type="teacher_summary",
                request_data={"content": content[:500] + "..." if len(content) > 500 else content},
                model="gpt-5-nano",
                tokens_used=len(content.split()) * 1.3  # Rough estimation
            )
        
        try:
            print(f"Generating teacher summary using g4f default provider")
            # Let g4f use its default provider selection mechanism
            response = await g4f.ChatCompletion.create_async(
                model="gpt-5-nano",
                provider="PollinationsAI",
                messages=[{"role": "user", "content": full_prompt}],
                timeout=60
            )
            
            if response and len(response) > 100:  # Ensure we got a meaningful response
                summary = response
                print(f"Successfully generated summary")
            else:
                # If response is too short, use fallback
                print(f"Generated response too short, using fallback")
                raise Exception("Response too short")
                
        except Exception as e:
            print(f"Error with g4f: {str(e)}")
            # Use fallback summarization
            print("Using fallback summarization")
            # Simple fallback summary by extracting key sentences
            sentences = content.split('.')
            if len(sentences) > 10:
                summary = '. '.join(sentences[:3] + sentences[len(sentences)//2:len(sentences)//2+2] + sentences[-3:]) + '.'
            else:
                summary = content
            
            # Add tourism guide-like introduction
            summary = f"Let me share this amazing travel information with you. {summary} I hope this inspires your next adventure!"
        
        # Log the completion if logging is available
        if AI_LOGGING_AVAILABLE:
            log_ai_request(
                request_id=request_id,
                response_data={"summary": summary[:500] + "..." if len(summary) > 500 else summary},
                completion_time=datetime.now(),
                status="success"
            )
        
        return summary
    except Exception as e:
        print(f"Error in teacher summary generation: {str(e)}")
        # Return original content if summarization fails
        return content

def get_voice_enum(voice_id):
    """Convert voice ID string to Voice enum"""
    voice_mapping = {
        'alloy': Voice.ALLOY,
        'ash': Voice.ASH,
        'ballad': Voice.BALLAD, 
        'coral': Voice.CORAL,
        'echo': Voice.ECHO,
        'fable': Voice.FABLE,
        'nova': Voice.NOVA,
        'onyx': Voice.ONYX,
        'sage': Voice.SAGE,
        'shimmer': Voice.SHIMMER,
        'verse': Voice.VERSE
    }
    return voice_mapping.get(voice_id.lower(), Voice.NOVA)

def get_available_languages():
    """Return a list of available languages for TTS"""
    return list(VOICE_MODELS.keys())

def get_voices_for_language(language_code):
    """Return available voices for a specific language"""
    return VOICE_MODELS.get(language_code, [])

def get_all_voices():
    """Return all available voices organized by language"""
    return VOICE_MODELS

def clean_text_for_tts(text):
    """Clean and prepare text for TTS processing"""
    # Remove markdown syntax and formatting that might disrupt speech
    cleaned_text = text
    
    # Remove code blocks
    cleaned_text = cleaned_text.replace("```", "Code block: ")
    
    # Remove inline code
    cleaned_text = cleaned_text.replace("`", "")
    
    # Convert markdown headings to sentences
    for i in range(6, 0, -1):
        heading_marker = '#' * i + ' '
        cleaned_text = cleaned_text.replace(heading_marker, "")
    
    # Replace bullet points with verbal pauses
    cleaned_text = cleaned_text.replace("* ", ", ")
    cleaned_text = cleaned_text.replace("- ", ", ")
    
    # Remove markdown links and just keep the text
    # Find all occurrences of [text](url) and replace with just text
    import re
    # cleaned_text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', cleaned_text)
    
    # Remove any remaining special characters that might interfere with TTS
    # cleaned_text = re.sub(r'[*_~]', '', cleaned_text)
    
    # Remove problematic Unicode characters that might cause encoding issues
    # Replace common problematic characters with text equivalents
    unicode_replacements = {
        '⏳': 'Time',
        '✅': 'Check',
        '❌': 'X',
        '⚠️': 'Warning',
        '📋': 'List',
        '🔍': 'Search',
        '💡': 'Idea',
        '📝': 'Note',
        '⭐': 'Star',
        '🚀': 'Rocket'
    }
    
    for unicode_char, replacement in unicode_replacements.items():
        cleaned_text = cleaned_text.replace(unicode_char, replacement)
    
    # Remove any remaining non-ASCII characters that might cause issues
    # cleaned_text = re.sub(r'[^\x00-\x7F]+', ' ', cleaned_text)
    
    # Clean up extra spaces
    cleaned_text = re.sub(r'\s+', ' ', cleaned_text).strip()
    
    return cleaned_text

async def generate_audio_async(text, language_code="en-US", voice_id="sage", format=None, speed=1.0, summarize=True):
    """
    Async version of generate_audio that handles the G4F summarization
    """
    try:
        # First, generate a teacher-like summary if requested
        if summarize:
            print("Generating teacher-like summary of content...")
            summarized_text = await generate_teacher_summary(text, language_code)
            print(f"Summary generated: {len(summarized_text)} characters")
        else:
            summarized_text = text
            
        # Now proceed with TTS generation using the summarized text
        return generate_audio(summarized_text, language_code, voice_id, format, speed)
        
    except Exception as e:
        error_message = str(e)
        print(f"Error in async audio generation: {error_message}")
        return {
            "status": "error",
            "message": f"Failed to generate audio asynchronously: {error_message}"
        }
def generate_audio(text, language_code="en-US", voice_id="sage", format=None, speed=1.0, summarize=False):
    """
    Generate audio from text using ttsfm (WAV format only)
    
    Args:
        text (str): Text to convert to speech
        language_code (str): Language code (e.g., "en-US", "hi-IN")
        voice_id (str): Voice ID to use
        format: Ignored - always uses WAV format
        speed (float): Speech speed factor (0.5 to 2.0)
        summarize (bool): If True, summarize content first (handled by async version)
        
    Returns:
        dict: Response containing status and file information
    """
    # For synchronous calls with summarization requested, we need to run the async version
    if summarize:
        print("Synchronous call with summarize=True, running async loop")
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(generate_audio_async(text, language_code, voice_id, format, speed))
        loop.close()
        return result
    
    try:
        # Clean text for TTS
        cleaned_text = clean_text_for_tts(text)
        
        # Generate a unique filename base
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename_base = f"tts_{language_code}_{timestamp}_{uuid.uuid4().hex[:8]}"
        
        # Always use WAV format
        extension = "wav"
        filename = f"{filename_base}.{extension}"
        output_path = os.path.join(AUDIO_OUTPUT_DIR, filename)
        
        # Get the proper voice enum value
        voice = get_voice_enum(voice_id)
        
        # Generate audio using the simpler long text method
        responses = tts_client.generate_speech_long_text(
            text=cleaned_text,
            voice=voice,
            # response_format=AudioFormat.WAV,
            max_length=1000,
            preserve_words=True
        )
        
        # If only one response, save it directly
        if len(responses) == 1:
            # Save using the TTSResponse's save_to_file method
            responses[0].save_to_file(output_path)
            print(f"Audio saved to: {output_path}")
        else:
            # Multiple responses - use pydub to merge chunks into single file
            print(f"Processing {len(responses)} audio chunks...")
            
            # Initialize empty audio segment for combining
            combined_audio = None
            saved_chunks = []
            
            # Save chunks in WAV format
            for i, response in enumerate(responses):
                wav_filename = f"{filename_base}_temp_part{i}.wav"
                wav_path = os.path.join(AUDIO_OUTPUT_DIR, wav_filename)
                
                try:
                    response.save_to_file(wav_path)
                    if os.path.exists(wav_path):
                        print(f"Saved chunk {i + 1}/{len(responses)} as WAV")
                        saved_chunks.append({"path": wav_path, "format": "wav"})
                    else:
                        print(f"Failed to save chunk {i + 1}: file not created")
                except Exception as e:
                    print(f"Error saving chunk {i + 1} as WAV: {str(e)}")
                    print(f"Failed to save chunk {i + 1}")
            
            # Use WAV format
            output_path = os.path.join(AUDIO_OUTPUT_DIR, f"{filename_base}.wav")
            print(f"Output will be: {output_path}")
            
            # Process the chunks if we have any
            if saved_chunks:
                # Initialize with the first chunk
                first_chunk = saved_chunks[0]["path"]
                combined_audio = AudioSegment.from_wav(first_chunk)
                
                print(f"Started with chunk 1: {len(combined_audio)/1000:.2f}s")
                
                # Add each subsequent chunk
                for i, chunk_data in enumerate(saved_chunks[1:], 2):
                    try:
                        chunk_path = chunk_data["path"]
                        next_chunk = AudioSegment.from_wav(chunk_path)
                        
                        combined_audio += next_chunk
                        print(f"Combined chunk {i}/{len(saved_chunks)}")
                    except Exception as e:
                        print(f"Error adding chunk {i}: {str(e)}")
                
                # Export the final combined audio in WAV format
                combined_audio.export(output_path, format="wav")
                print(f"Combined audio exported to: {output_path} ({len(combined_audio)/1000:.2f}s)")
                
                # Set the filename to use in the response
                filename = f"{filename_base}.wav"
                
                # Clean up temporary chunk files
                for chunk_data in saved_chunks:
                    try:
                        if os.path.exists(chunk_data["path"]):
                            os.remove(chunk_data["path"])
                    except OSError as e:
                        print(f"Warning: Could not remove temporary file {chunk_data['path']}: {e}")
                
                print(f"Successfully processed {len(saved_chunks)} audio chunks")
            else:
                raise Exception("Failed to save any audio chunks")
        
        # Return success response with file details
        return {
            "status": "success",
            "message": "Audio generated successfully",
            "filename": filename,
            "path": output_path,
            "url": f"/api/audio_generation/audio/{filename}",
            "format": "wav",
            "parts": len(responses)
        }
        
    except Exception as e:
        error_message = str(e)
        print(f"Error generating audio: {error_message}")
        
        return {
            "status": "error",
            "message": f"Failed to generate audio: {error_message}"
        }
def get_audio_file_path(filename):
    """Get the full path to an audio file"""
    return os.path.join(AUDIO_OUTPUT_DIR, filename)

# Audio file cleanup (optional background task)
def cleanup_old_audio_files(max_age_hours=24):
    """Remove audio files older than the specified age"""
    try:
        current_time = datetime.now()
        deleted_count = 0
        
        for filename in os.listdir(AUDIO_OUTPUT_DIR):
            if not filename.startswith('tts_'):
                continue
                
            file_path = os.path.join(AUDIO_OUTPUT_DIR, filename)
            file_age = datetime.fromtimestamp(os.path.getctime(file_path))
            age_hours = (current_time - file_age).total_seconds() / 3600
            
            if age_hours > max_age_hours:
                os.remove(file_path)
                deleted_count += 1
                
        return {"deleted_count": deleted_count}
    except Exception as e:
        print(f"Error during audio cleanup: {e}")
        return {"error": str(e)}