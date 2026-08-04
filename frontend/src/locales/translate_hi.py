import json
from deep_translator import GoogleTranslator
import time

def translate_dict():
    with open('en.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    translated_data = {}
    translator = GoogleTranslator(source='en', target='hi')

    print("Translating to Hindi...")
    count = 0
    for key, value in data.items():
        try:
            res = translator.translate(value)
            translated_data[key] = res
        except Exception as e:
            translated_data[key] = value
        
        count += 1
        if count % 20 == 0:
            print(f"Translated {count}/{len(data)} items")
            time.sleep(1)

    with open('hi.json', 'w', encoding='utf-8') as f:
        json.dump(translated_data, f, ensure_ascii=False, indent=2)
    
    print("Translation complete. Saved to hi.json")

if __name__ == '__main__':
    translate_dict()
