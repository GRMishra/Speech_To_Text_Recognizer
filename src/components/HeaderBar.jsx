import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function HeaderBar() {
  const { darkMode, toggle } = useTheme();
  return (
    <div className="d-flex align-items-center justify-content-between p-3 border-bottom" style={{ background: 'transparent' }}>
      <div className="fs-5">🎤 Live Transcription</div>
      <div>
        <button className="btn btn-sm btn-outline-light" onClick={toggle}>
          {darkMode ? '☀ Light' : '🌙 Dark'}
        </button>
      </div>
    </div>
  );
}
