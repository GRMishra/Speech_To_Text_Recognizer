import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar() {
  const { darkMode } = useTheme();
  return (
    <nav className="d-flex flex-column p-3" style={{ width: 240, minHeight: '100vh', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="mb-4">
        <h5 className="mb-0">Speech Dashboard</h5>
        <small className="text-muted">Transcribe • Export • History</small>
      </div>

      <div className="d-grid gap-2">
        <a className="btn btn-outline-primary" href="#editor">Editor</a>
        <a className="btn btn-outline-secondary" href="#history">History</a>
      </div>

      <div className="mt-auto pt-4 small text-muted">
        Theme: {darkMode ? 'Dark' : 'Light'}
      </div>
    </nav>
  );
}
