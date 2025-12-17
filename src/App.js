import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import HeaderBar from './components/HeaderBar';
import SpeechEditor from './components/SpeechEditor';
import HistoryPanel from './components/HistoryPanel';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { darkMode } = useTheme();
  const [activeSection, setActiveSection] = useState('editor');
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('stt-history') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('stt-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    document.documentElement.classList.toggle('app-light', !darkMode);
  }, [darkMode]);

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div
      className="d-flex"
      style={{
        minHeight: '100vh',
        overflowX: 'hidden',   // 🔒 STOP PAGE SCROLL
        width: '100%',
      }}
    >
      {/* Sidebar */}
      <div style={{ width: 240, flexShrink: 0 }}>
        <Sidebar
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          onClearHistory={clearHistory}
        />
      </div>

      {/* Main content */}
      <div
        className="flex-grow-1"
        style={{
          minWidth: 0,          // ⭐ KEY FIX
          overflowX: 'hidden',
        }}
      >
        <HeaderBar />

        <main
          className="p-4"
          style={{
            overflowX: 'hidden',
            maxWidth: '100%',
          }}
        >
          {activeSection === 'editor' ? (
            <SpeechEditor history={history} setHistory={setHistory} />
          ) : (
            <HistoryPanel
              items={history}
              onLoad={() => setActiveSection('editor')}
              onClear={clearHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}
