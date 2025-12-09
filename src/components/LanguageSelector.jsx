import React from 'react';

const LANGS = [
  ['English (India)', 'en-IN'],
  ['English (US)', 'en-US'],
  ['Hindi', 'hi-IN'],
  ['Marathi', 'mr-IN'],
  ['Spanish', 'es-ES'],
  ['French', 'fr-FR']
];

export default function LanguageSelector({ value, onChange }) {
  return (
    <div className="mb-2">
      <label className="form-label">Language</label>
      <select className="form-select" value={value} onChange={e => onChange(e.target.value)}>
        {LANGS.map(([label, code]) => <option key={code} value={code}>{label}</option>)}
      </select>
    </div>
  );
}
