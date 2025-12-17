import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function HeaderBar() {
  const { darkMode, toggle } = useTheme();

  return (
    <div
      className={`d-flex align-items-center justify-content-between p-3 mb-4`}
      style={{
        background: darkMode ? '#2c2c2c' : '#ffffff',
        color: darkMode ? '#fff' : '#000',
        borderRadius: '12px',
        boxShadow: darkMode
          ? '0 4px 12px rgba(0,0,0,0.5)'
          : '0 4px 12px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="d-flex align-items-center gap-2 fs-5 fw-semibold">
        🎤 <span>Live Transcription</span>
      </div>

      <button
        className={`btn btn-sm d-flex align-items-center gap-2 ${
          darkMode ? 'btn-light' : 'btn-dark text-white'
        }`}
        onClick={toggle}
        style={{
          borderRadius: '8px',
          padding: '0.4rem 0.8rem',
          fontWeight: 500,
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          transition: 'all 0.2s ease',
        }}
      >
        {darkMode ? '☀ Light Mode' : '🌙 Dark Mode'}
      </button>
    </div>
  );
}
