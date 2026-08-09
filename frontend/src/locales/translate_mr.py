import json
from deep_translator import GoogleTranslator
import time

def translate_dict():
    with open('en.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    translated_data = {}
    translator = GoogleTranslator(source='en', target='mr')

    print("Translating...")
    count = 0
    for key, value in data.items():
        try:
            # simple retry logic
            res = translator.translate(value)
            translated_data[key] = res
        except Exception as e:
            print(f"Error on {key}: {e}")
            translated_data[key] = value
        
        count += 1
        if count % 20 == 0:
            print(f"Translated {count}/{len(data)} items")
            time.sleep(1) # throttle a bit to avoid ban

    with open('mr.json', 'w', encoding='utf-8') as f:
        json.dump(translated_data, f, ensure_ascii=False, indent=2)
    
    print("Translation complete. Saved to mr.json")

if __name__ == '__main__':
    translate_dict()
