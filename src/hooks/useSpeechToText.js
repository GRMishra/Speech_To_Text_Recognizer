import { useEffect, useRef, useState } from 'react';

export default function useSpeechToText({ lang = 'en-IN' } = {}) {
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const r = new SpeechRecognition();
    r.continuous = true;
    r.interimResults = true;
    r.lang = lang;

    r.onresult = (e) => {
      let finalText = '';
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const t = res[0].transcript;
        if (res.isFinal) finalText += t + ' ';
        else interimText += t;
      }
      if (finalText) setTranscript(prev => prev + finalText);
      setInterim(interimText);
    };

    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);

    recognitionRef.current = r;

    return () => {
      try {
        r.onresult = null;
        r.onstart = null;
        r.onend = null;
        r.onerror = null;
      } catch (err) {}
    };
  }, [lang]);

  const start = () => {
    if (!recognitionRef.current) return;
    // clear previous transcript when starting
    setTranscript('');
    setInterim('');
    try { recognitionRef.current.start(); } catch (e) {}
  };

  const stop = () => {
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
  };

  return { transcript, interim, listening, start, stop, setTranscript };
}
