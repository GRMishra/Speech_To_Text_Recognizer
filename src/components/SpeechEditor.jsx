import React, { useEffect, useRef, useState, useCallback } from 'react';
import useSpeechToText from '../hooks/useSpeechToText';
import LanguageSelector from './LanguageSelector';
import ExportButtons from './ExportButtons';
import HistoryPanel from './HistoryPanel';
import { createWaveform } from '../utils/waveform';
import { punctuateText } from '../utils/punctuationApi';

export default function SpeechEditor({ history, setHistory }) {
  const [lang, setLang] = useState('en-IN');
  const [paused, setPaused] = useState(false);

  // 🔥 TIMER + STATUS
  const [seconds, setSeconds] = useState(0);
  const [statusNote, setStatusNote] = useState('');

  // 🔥 CONFIRM + UNDO
  const [pendingDelete, setPendingDelete] = useState(null);
  const [undoItem, setUndoItem] = useState(null);
  const [showUndo, setShowUndo] = useState(false);

  const timerRef = useRef(null);

  const {
    transcript,
    interim,
    listening,
    start,
    stop,
    pause,
    resume,
    setTranscript
  } = useSpeechToText({ lang });

  const micStreamRef = useRef(null);
  const wfRef = useRef(null);
  const canvasRef = useRef(null);

  /* ================= SAFE HISTORY ================= */
  const safeHistory = Array.isArray(history)
    ? history.map(item => ({
        text: typeof item?.text === 'string' ? item.text : '',
        transcriptId: typeof item?.transcriptId === 'string' ? item.transcriptId : '',
        title: typeof item?.title === 'string' ? item.title : '',
        date: typeof item?.date === 'number' ? item.date : Date.now()
      }))
    : [];

  useEffect(() => {
    localStorage.setItem('stt-history', JSON.stringify(safeHistory));
  }, [safeHistory]);

  useEffect(() => {
    return () => {
      wfRef.current?.stop();
      micStreamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  /* ================= TIMER ================= */
  useEffect(() => {
    if (listening && !paused) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [listening, paused]);

  const resetTimer = () => {
    clearInterval(timerRef.current);
    setSeconds(0);
  };

  const formatTime = s =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* ================= HISTORY ACTIONS ================= */
  const loadEntry = (entry) => setTranscript(entry.text || '');

  const clearHistory = () => setPendingDelete('ALL');
  const deleteHistoryItem = (idx) => setPendingDelete(idx);

  const confirmDelete = () => {
    if (pendingDelete === 'ALL') {
      setUndoItem({ all: safeHistory });
      setHistory([]);
      localStorage.removeItem('stt-history');
    } else {
      const deleted = safeHistory[pendingDelete];
      setUndoItem(deleted);
      setHistory(h => h.filter((_, i) => i !== pendingDelete));
    }

    setPendingDelete(null);
    setShowUndo(true);
    setTimeout(() => setShowUndo(false), 5000);
  };

  const undoDelete = () => {
    if (!undoItem) return;

    if (undoItem.all) {
      setHistory(undoItem.all);
    } else {
      setHistory(h => [undoItem, ...h]);
    }

    setUndoItem(null);
    setShowUndo(false);
  };

  const renameHistoryItem = (idx, newTitle) => {
    setHistory(h =>
      h.map((item, i) => (i === idx ? { ...item, title: newTitle } : item))
    );
  };

  /* ================= RECORDING ================= */
  const handleStart = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      wfRef.current = createWaveform(stream, canvasRef.current);

      resetTimer();
      setStatusNote('');
      start();
      setPaused(false);
    } catch {
      alert('Please allow microphone access');
    }
  }, [start]);

  const handlePauseResume = () => {
    if (!paused) {
      pause?.();
      setPaused(true);
    } else {
      resume?.();
      setPaused(false);
    }
  };

  const handleStop = useCallback(() => {
    stop();
    setPaused(false);
    resetTimer();
    setStatusNote('🛑 Listening stopped');

    wfRef.current?.stop();
    micStreamRef.current?.getTracks().forEach(t => t.stop());

    const rawText = ((transcript || '') + (interim || '')).trim();
    if (!rawText) return;

    (async () => {
      try {
        const punctResult = await punctuateText(rawText);
        const entry = {
          text: punctResult?.text || rawText,
          transcriptId: punctResult?.id || '',
          date: Date.now(),
          title: `Transcript ${safeHistory.length + 1}`
        };

        setHistory(h => [entry, ...(h || [])].slice(0, 50));
        setTranscript(entry.text);
      } catch {
        setTranscript(rawText);
      }
    })();
  }, [stop, transcript, interim, safeHistory.length, setHistory, setTranscript]);

  /* ================= COPY & CLEAR ================= */
  const copyTranscript = () => {
    navigator.clipboard.writeText(transcript || '').then(() => {
      alert('Transcript copied to clipboard!');
    });
  };

  const clearTranscript = () => {
    setTranscript('');
  };

  /* ================= VOICE COMMANDS ================= */
  useEffect(() => {
    if (!interim) return;
    const command = interim.toLowerCase().trim();

    if (command.includes("stop")) {
      handleStop();
      setStatusNote("🛑 Stopped by voice command");
      setTranscript(""); // optional: clear interim
    }

    if (command.includes("pause")) {
      if (!paused) handlePauseResume();
      setStatusNote("⏸ Paused by voice command");
    }

    if (command.includes("resume")) {
      if (paused) handlePauseResume();
      setStatusNote("▶ Resumed by voice command");
    }
  }, [interim, paused, handleStop, handlePauseResume]);

  return (
    <>
      <style>{`
        .mic-btn {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          font-size: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mic-btn.listening {
          animation: micPulse 1.4s infinite ease-in-out;
        }
        .mic-btn.paused {
          box-shadow: 0 0 0 6px rgba(255,193,7,.55);
        }
        @keyframes micPulse {
          0% { box-shadow: 0 0 0 0 rgba(79,159,255,.7); }
          70% { box-shadow: 0 0 0 14px rgba(79,159,255,0); }
          100% { box-shadow: 0 0 0 0 rgba(79,159,255,0); }
        }
        .recording {
          width: 48px;
          height: 48px;
          border-radius: 50%;
        }
      `}</style>

      <div className="row g-3 p-3">
        <div className="col-md-8">
          <div className="card shadow-sm rounded-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5>Live Transcription</h5>
                <small className="text-muted">
                  {listening
                    ? paused
                      ? `⏸ Paused — ${formatTime(seconds)}`
                      : `🎙 Listening — ${formatTime(seconds)}`
                    : statusNote}
                </small>
              </div>

              <div className="d-flex gap-2">
                <ExportButtons text={transcript} />

                {!listening && (
                  <button onClick={handleStart} className="btn btn-primary mic-btn">🎤</button>
                )}

                {listening && (
                  <>
                    <button
                      onClick={handlePauseResume}
                      className={`btn mic-btn ${paused ? 'btn-success paused' : 'btn-warning listening'}`}
                    >
                      {paused ? '▶' : '⏸'}
                    </button>
                    <button onClick={handleStop} className="btn btn-danger recording">■</button>
                  </>
                )}
              </div>
            </div>

            <LanguageSelector value={lang} onChange={setLang} />

            <div className="bg-dark rounded my-3">
              <canvas ref={canvasRef} width={600} height={80} />
            </div>

            <textarea
              readOnly
              className="form-control"
              style={{ minHeight: 200 }}
              value={(transcript || '') + (interim ? '\n\n' + interim : '')}
            />

            {/* ===== COPY & CLEAR BUTTONS ===== */}
            <div className="text-end mt-2">
              <button className="btn btn-outline-primary btn-sm me-2" onClick={copyTranscript}>
                Copy
              </button>
              <button className="btn btn-outline-danger btn-sm" onClick={clearTranscript}>
                Clear
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <HistoryPanel
            items={safeHistory}
            onLoad={loadEntry}
            onClear={clearHistory}
            onDelete={deleteHistoryItem}
            onRename={renameHistoryItem}
          />
        </div>
      </div>

      {/* CONFIRM DELETE MODAL */}
      {pendingDelete !== null && (
        <div className="modal fade show d-block" style={{ background: 'rgba(0,0,0,.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Delete</h5>
              </div>
              <div className="modal-body">
                {pendingDelete === 'ALL'
                  ? 'Are you sure you want to delete ALL transcripts?'
                  : 'Are you sure you want to delete this transcript?'}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setPendingDelete(null)}>
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={confirmDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UNDO TOAST */}
      {showUndo && (
        <div style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          background: '#212529',
          color: '#fff',
          padding: '12px 16px',
          borderRadius: 8,
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          zIndex: 9999
        }}>
          <span>Item deleted</span>
          <button className="btn btn-sm btn-warning" onClick={undoDelete}>Undo</button>
        </div>
      )}
    </>
  );
}
