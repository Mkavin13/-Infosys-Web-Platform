import json
from deep_translator import GoogleTranslator
import time
import os

def translate_dict():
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

    for code, lang_name in languages.items():
        print(f"\nTranslating to {lang_name} ({code})...")
        translated_data = {}
        translator = GoogleTranslator(source='en', target=code)

        count = 0
        total = len(data)
        
        for key, value in data.items():
            try:
                res = translator.translate(value)
                translated_data[key] = res
            except Exception as e:
                print(f"Error on {key}")
                translated_data[key] = value
            
            count += 1
            if count % 50 == 0:
                print(f"  Translated {count}/{total} items...")
                time.sleep(1) 

        with open(f'{code}.json', 'w', encoding='utf-8') as f:
            json.dump(translated_data, f, ensure_ascii=False, indent=2)
        
        print(f"✓ Translation complete for {lang_name}. Saved to {code}.json")
        time.sleep(2)

if __name__ == '__main__':
    translate_dict()
