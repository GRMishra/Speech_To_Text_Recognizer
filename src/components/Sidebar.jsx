import React from 'react';

export default function Sidebar({ theme = 'light' }) {
  // theme prop: 'light' or 'dark'
  const isDark = theme === 'dark';

  return (
    <nav
      className="d-flex flex-column p-3"
      style={{
        width: '240px',
        minHeight: '95%', // full viewport height
        borderRight: '1px solid rgba(0,0,0,0.08)',
        backgroundColor: isDark ? '#1c1e26' : '#fff', // dark/light background
        color: isDark ? '#f1f1f1' : '#212529', // text color
        boxSizing: 'border-box', // include padding in width/height
        boxShadow: isDark
          ? '2px 0 8px rgba(0,0,0,0.5)'   // darker shadow for dark mode
          : '2px 0 8px rgba(0,0,0,0.1)',  // lighter shadow for light mode
      }}
    >
      {/* Header */}
      <div className="mb-4">
        <h5 className="mb-0">Speech Dashboard</h5>
        <small className="text-muted" style={{ color: isDark ? '#ccc' : '#6c757d' }}>
          Transcribe • Export • History
        </small>
      </div>

      {/* Navigation */}
      <div className="d-grid gap-2">
        <a
          className={`btn ${isDark ? 'btn-light' : 'btn-primary'}`}
          href="#editor"
        >
          🎤 Editor
        </a>
      </div>

     
    </nav>
  );
}
