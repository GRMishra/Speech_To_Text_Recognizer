// utils/punctuationApi.js
export async function punctuateText(text) {
  if (!text || text.trim() === '') return { text: '', id: '' };

  const cleanedText = text.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

  try {
    // Call backend /punctuate endpoint
    const response = await fetch('http://localhost:5000/punctuate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanedText })
    });

    if (!response.ok) throw new Error('Punctuation request failed');

    const data = await response.json();
    // Return both punctuated text and transcript ID
    return { text: data.punctuatedText, id: data.transcriptId };
  } catch (err) {
    console.error('Punctuation API error:', err);
    return { text: cleanedText, id: '' }; // fallback
  }
}
