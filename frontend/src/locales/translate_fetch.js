import fs from 'fs';

const languages = {
    'mr': 'Marathi',
    'hi': 'Hindi',
    'te': 'Telugu',
    'ta': 'Tamil',
    'ml': 'Malayalam',
    'kn': 'Kannada'
};

async function translateText(text, targetLang) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data[0].map(item => item[0]).join('');
    } catch (e) {
        throw e;
    }
}

async function run() {
    const data = JSON.parse(fs.readFileSync('en.json', 'utf8'));
    const keys = Object.keys(data);
    const values = Object.values(data);
    
    for (const [code, langName] of Object.entries(languages)) {
        console.log(`\nTranslating to ${langName} (${code})...`);
        const translatedData = {};
        
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const value = values[i];
            
            try {
                const result = await translateText(value, code);
                translatedData[key] = result;
            } catch (err) {
                console.log(`Failed on ${key}: ${err.message}`);
                translatedData[key] = value;
            }
            
            if (i % 50 === 0) {
                console.log(`  Translated ${i} of ${keys.length}...`);
            }
            
            // tiny sleep
            await new Promise(r => setTimeout(r, 50));
        }
        
        fs.writeFileSync(`${code}.json`, JSON.stringify(translatedData, null, 2), 'utf8');
        console.log(`✓ Translation complete for ${langName}`);
    }
}

run();
