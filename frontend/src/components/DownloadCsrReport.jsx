import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Loader2 } from 'lucide-react';

export default function DownloadCsrReport({ token, orgId, apiBase = 'http://localhost:8081/api' }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [format, setFormat] = useState('pdf');
  const [error, setError] = useState(null);

  const handleDownload = async () => {
    setIsDownloading(true);
    setError(null);
    try {
      const endpoint = orgId 
        ? `${apiBase}/reports/csr/org/${orgId}?format=${format}`
        : `${apiBase}/reports/csr?format=${format}`;
        
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate report. Please try again.');
      }
      
      const blob = await response.blob();
      
      // Determine filename from Content-Disposition header if possible
      let filename = `CSR_Report_${orgId ? 'org' : 'personal'}.${format}`;
      const disposition = response.headers.get('Content-Disposition');
      if (disposition && disposition.indexOf('filename=') !== -1) {
        const matches = /filename="([^"]*)"/.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1];
        }
      }
      
      // Trigger browser download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading report:", err);
      setError(err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
      <select 
        value={format} 
        onChange={(e) => setFormat(e.target.value)}
        style={{
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-card)',
          borderRadius: '4px',
          padding: '6px',
          fontSize: '0.85rem',
          outline: 'none',
          cursor: 'pointer'
        }}
      >
        <option value="pdf">PDF</option>
        <option value="csv">CSV</option>
      </select>
      
      <button 
        onClick={handleDownload} 
        disabled={isDownloading}
        className="btn-primary"
        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.9rem' }}
      >
        {isDownloading ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
        {isDownloading ? 'Generating...' : 'Download CSR Report'}
      </button>
      
      {error && <span style={{ color: 'var(--color-pink)', fontSize: '0.8rem' }}>{error}</span>}
    </div>
  );
}
