const fs = require('fs');

const mrTranslations = {
  "dashboard": "डॅशबोर्ड",
  "leaderboard": "लीडरबोर्ड",
  "goals": "ध्येय",
  "total_emissions": "एकूण उत्सर्जन",
  "active_streak": "सक्रिय स्ट्रीक",
  "earned_badges": "मिळवलेले बॅजेस",
  "switch_to_light_mode": "लाइट मोडवर स्विच करा",
  "switch_to_dark_mode": "डार्क मोडवर स्विच करा",
  "log_activity": "अॅक्टिव्हिटी नोंदवा",
  "download_csr_report": "CSR अहवाल डाउनलोड करा",
  "welcome_back": "पुन्हा स्वागत आहे",
  "rank": "रँक"
};

const hiTranslations = {
  "dashboard": "डैशबोर्ड",
  "leaderboard": "लीडरबोर्ड",
  "goals": "लक्ष्य",
  "total_emissions": "कुल उत्सर्जन",
  "active_streak": "सक्रिय स्ट्रीक",
  "earned_badges": "अर्जित बैज",
  "switch_to_light_mode": "लाइट मोड पर स्विच करें",
  "switch_to_dark_mode": "डार्क मोड पर स्विच करें",
  "log_activity": "गतिविधि दर्ज करें",
  "download_csr_report": "CSR रिपोर्ट डाउनलोड करें",
  "welcome_back": "वापसी पर स्वागत है",
  "rank": "रैंक"
};

function patch(lang, dict) {
  const data = JSON.parse(fs.readFileSync(`en.json`, 'utf8'));
  
  // Create a copy of english, then patch matches
  const patched = { ...data };
  
  for (const [key, val] of Object.entries(patched)) {
    // If the english string (case-insensitive) matches our dictionary
    const lowerStr = val.toLowerCase();
    for (const [dictKey, dictVal] of Object.entries(dict)) {
      if (lowerStr.includes(dictKey.replace(/_/g, ' '))) {
        patched[key] = dictVal;
      }
    }
  }
  
  // Specific hardcoded patches based on known strings
  for (const [k, v] of Object.entries(patched)) {
    if (v === 'Dashboard') patched[k] = dict['dashboard'];
    if (v === 'Leaderboard') patched[k] = dict['leaderboard'];
    if (v === 'Goals') patched[k] = dict['goals'];
    if (v === 'Total Emissions') patched[k] = dict['total_emissions'];
    if (v === 'Active Streak') patched[k] = dict['active_streak'];
    if (v === 'Earned Badges') patched[k] = dict['earned_badges'];
    if (v === 'Switch to Light Mode') patched[k] = dict['switch_to_light_mode'];
    if (v === 'Switch to Dark Mode') patched[k] = dict['switch_to_dark_mode'];
    if (v === 'Log Activity') patched[k] = dict['log_activity'];
  }

  fs.writeFileSync(`${lang}.json`, JSON.stringify(patched, null, 2), 'utf8');
}

patch('mr', mrTranslations);
patch('hi', hiTranslations);
console.log("Mock translations applied!");
