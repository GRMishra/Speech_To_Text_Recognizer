import React, { useEffect, useRef, useState } from 'react';
import useSpeechToText from '../hooks/useSpeechToText';
import LanguageSelector from './LanguageSelector';
import ExportButtons from './ExportButtons';
import HistoryPanel from './HistoryPanel';
import { createWaveform } from '../utils/waveform';

export default function SpeechEditor() {
  const [lang, setLang] = useState('en-IN');
  const { transcript, interim, listening, start, stop, setTranscript } = useSpeechToText({ lang });

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('stt-history') || '[]'); } catch { return []; }
  });

  const micStreamRef = useRef(null);
  const wfRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('stt-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    return () => {
      if (wfRef.current) { wfRef.current.stop(); wfRef.current = null; }
      if (micStreamRef.current) { micStreamRef.current.getTracks().forEach(t => t.stop()); micStreamRef.current = null; }
    };
  }, []);

  async function handleStart() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      wfRef.current = createWaveform(stream, canvasRef.current);
    } catch (err) {
      console.warn('Mic access denied', err);
    }
    start(); // hook clears previous transcript
  }

  function handleStop() {
    stop();
    if (wfRef.current) { wfRef.current.stop(); wfRef.current = null; }
    if (micStreamRef.current) { micStreamRef.current.getTracks().forEach(t => t.stop()); micStreamRef.current = null; }

    const full = (transcript || '').trim();
    if (full) {
      const entry = { text: full, date: Date.now(), title: `Transcript ${history.length + 1}` };
      setHistory(h => [entry, ...h].slice(0, 50));
    }
  }

  function loadEntry(entry) {
    setTranscript(entry.text);
  }

  function clearHistory() {
    setHistory([]);
  }

  return (
    <div id="editor" className="row">
      <div className="col-md-8">
        <div className="card mb-3 editor-card">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="mb-0">Live Transcription</h5>
                <small className="text-muted">{listening ? 'Listening...' : ''}</small>
              </div>

              <div className="d-flex gap-2">
                {!listening ? (
                  <button className="btn btn-primary" onClick={handleStart}>🎤 Start</button>
                ) : (
                  <button className="btn btn-danger" onClick={handleStop}>⛔ Stop</button>
                )}
                <ExportButtons text={transcript} />
              </div>
            </div>

            <LanguageSelector value={lang} onChange={setLang} />

            <canvas ref={canvasRef} width={800} height={80} style={{ width: '100%', borderRadius: 8, marginBottom: 10 }} />

            <textarea className="editor-textarea mb-2" value={(transcript || '') + (interim ? '\n\n' + interim : '')} readOnly />

            <div className="d-flex gap-2">
              <button className="btn btn-outline-secondary" onClick={() => { navigator.clipboard.writeText(transcript || ''); }}>Copy</button>
              <button className="btn btn-outline-warning" onClick={() => { setTranscript(''); }}>Clear</button>
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-4">
        <div className="card mb-3">
          <div className="card-body">
            <HistoryPanel items={history} onLoad={loadEntry} onClear={clearHistory} />
          </div>
        </div>
      </div>
    </div>
  );
}
