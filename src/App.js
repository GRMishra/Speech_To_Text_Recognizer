import React, { useEffect } from 'react';
import Sidebar from './components/Sidebar';
import HeaderBar from './components/HeaderBar';
import SpeechEditor from './components/SpeechEditor';
import { useTheme } from './context/ThemeContext';

export default function App() {
  const { darkMode } = useTheme();

  // apply class to <html> so CSS vars can switch
  useEffect(() => {
    document.documentElement.classList.toggle('app-light', !darkMode);
  }, [darkMode]);

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      <div style={{ width: 240 }}>
        <Sidebar />
      </div>

      <div className="flex-grow-1">
        <HeaderBar />
        <main className="p-4">
          <SpeechEditor />
        </main>
      </div>
    </div>
  );
}
