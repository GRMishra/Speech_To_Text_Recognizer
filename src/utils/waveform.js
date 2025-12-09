// draw a simple waveform on a canvas from MediaStream
export function createWaveform(stream, canvas) {
  if (!stream || !canvas) return { stop: () => {} };
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const audioCtx = new AudioContext();
  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  const ctx = canvas.getContext('2d');
  let raf = null;

  function draw() {
    raf = requestAnimationFrame(draw);
    analyser.getByteTimeDomainData(data);
    const w = canvas.width;
    const h = canvas.height;
    // use CSS variables for colors
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg-card') || '#111';
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#4f9fff';
    ctx.fillStyle = bg.trim() || '#111';
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent.trim() || '#4f9fff';
    ctx.beginPath();
    const slice = w / data.length;
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128.0;
      const y = (v * h) / 2;
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * slice, y);
    }
    ctx.lineTo(w, h / 2);
    ctx.stroke();
  }
  draw();

  return {
    stop() {
      cancelAnimationFrame(raf);
      try { audioCtx.close(); } catch (e) {}
    }
  };
}
