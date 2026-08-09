import json
import time
import sys
from googletrans import Translator

def translate_dict():
    # Fix unicode printing on Windows console
    sys.stdout.reconfigure(encoding='utf-8')
    
    with open('en.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    languages = {
        'mr': 'Marathi',
        'hi': 'Hindi',
        'te': 'Telugu',
        'ta': 'Tamil',
        'ml': 'Malayalam',
        'kn': 'Kannada'
    }

    translator = Translator()
    
    # We can batch translate arrays to make it super fast
    keys = list(data.keys())
    values = list(data.values())

    for code, lang_name in languages.items():
        print(f"\nTranslating to {lang_name} ({code})...")
        translated_data = {}
        
        chunk_size = 50
        try:
            for i in range(0, len(values), chunk_size):
                print(f"  Translating chunk {i} to {i+chunk_size}...")
                chunk = values[i:i+chunk_size]
                chunk_keys = keys[i:i+chunk_size]
                
                translations = translator.translate(chunk, dest=code, src='en')
                
                # googletrans returns a list if input is a list
                for j, translation in enumerate(translations):
                    translated_data[chunk_keys[j]] = translation.text
                    
                time.sleep(1) # Small pause to avoid IP ban
                
            with open(f'{code}.json', 'w', encoding='utf-8') as f:
                json.dump(translated_data, f, ensure_ascii=False, indent=2)
            
            print(f"✓ Translation complete for {lang_name}. Saved to {code}.json")
            
        except Exception as e:
            print(f"❌ Failed to translate {lang_name}: {e}")

if __name__ == '__main__':
    translate_dict()
