import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check, ChevronDown, ChevronUp } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' }
];

export default function LanguageSelector({ token, apiBase = 'http://localhost:8081/api' }) {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const currentLangCode = i18n.language || 'en';
  const currentLang = LANGUAGES.find(l => l.code === currentLangCode) || LANGUAGES[0];

  const handleLanguageChange = async (langCode) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('carbontrack_lang', langCode);
    setIsOpen(false);
    
    // Sync with backend if token exists
    if (token) {
      try {
        await fetch(`${apiBase}/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ preferredLanguage: langCode })
        });
      } catch (err) {
        console.error('Failed to sync language preference', err);
      }
    }
  };

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left', marginTop: '25px' }}>
      <div 
        style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsOpen(!isOpen); }}
        aria-expanded={isOpen}
        aria-label="Toggle language selector"
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={16} /> Language / भाषा
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>
            {currentLang.native}
          </span>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      <div 
        style={{ 
          marginTop: isOpen ? '15px' : '0',
          maxHeight: isOpen ? '400px' : '0', 
          opacity: isOpen ? 1 : 0,
          overflow: 'hidden', 
          transition: 'all 250ms ease',
          display: 'flex', 
          flexDirection: 'column', 
          gap: '8px' 
        }}
      >
        {LANGUAGES.map((lang) => {
          const isSelected = currentLangCode === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderRadius: '8px',
                border: isSelected ? '1px solid var(--color-green)' : '1px solid rgba(255,255,255,0.05)',
                background: isSelected ? 'rgba(0, 255, 127, 0.1)' : '#0d1117',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: isSelected ? '0 0 10px rgba(0, 255, 127, 0.2)' : 'none',
                textAlign: 'left'
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = 'rgba(0, 255, 127, 0.5)';
                  e.currentTarget.style.boxShadow = '0 0 10px rgba(0, 255, 127, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
              aria-label={`Select ${lang.name} language`}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  {lang.native}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {lang.name}
                </span>
              </div>
              {isSelected && <Check size={18} color="var(--color-green)" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
