const fs = require('fs');
const translate = require('translate');

translate.engine = 'google';

const languages = {
    'mr': 'Marathi',
    'hi': 'Hindi',
    'te': 'Telugu',
    'ta': 'Tamil',
    'ml': 'Malayalam',
    'kn': 'Kannada'
};

async function run() {
    const data = JSON.parse(fs.readFileSync('en.json', 'utf8'));
    const keys = Object.keys(data);
    const values = Object.values(data);
    
    for (const [code, langName] of Object.entries(languages)) {
        console.log(`\nTranslating to ${langName} (${code})...`);
        const translatedData = {};
        let success = true;
        
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const value = values[i];
            
            try {
                // Batch translates take too long, one-by-one is safer
                const result = await translate(value, { to: code });
                translatedData[key] = result;
            } catch (err) {
                console.log(`Failed on ${key}: ${err.message}`);
                translatedData[key] = value;
                success = false;
            }
            
            if (i % 50 === 0) {
                console.log(`  Translated ${i} of ${keys.length}...`);
            }
        }
        
        fs.writeFileSync(`${code}.json`, JSON.stringify(translatedData, null, 2), 'utf8');
        console.log(`✓ Translation complete for ${langName}`);
    }
}

run();
