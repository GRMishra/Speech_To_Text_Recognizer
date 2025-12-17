import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const ASSEMBLY_KEY = process.env.ASSEMBLY_KEY; // from .env

// Transcribe endpoint
app.post('/transcribe', async (req, res) => {
  try {
    const { audioBase64 } = req.body;
    if (!audioBase64) return res.status(400).json({ error: 'Audio is required' });

    // 1️⃣ Upload audio to AssemblyAI
    const uploadResp = await axios.post(
      'https://api.assemblyai.com/v2/upload',
      Buffer.from(audioBase64, 'base64'),
      {
        headers: { authorization: ASSEMBLY_KEY, 'Content-Type': 'application/octet-stream' },
      }
    );

    const audioUrl = uploadResp.data.upload_url;

    // 2️⃣ Create transcript with punctuation enabled
    const transcriptResp = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      {
        audio_url: audioUrl,
        punctuate: true,       // ✅ THIS ENABLES PUNCTUATION
        format_text: true      // optional, formats text nicely
      },
      { headers: { authorization: ASSEMBLY_KEY } }
    );

    const transcriptId = transcriptResp.data.id;

    // 3️⃣ Poll AssemblyAI until transcription is done
    let transcriptText = '';
    while (true) {
      const resp = await axios.get(
        `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
        { headers: { authorization: ASSEMBLY_KEY } }
      );

      if (resp.data.status === 'completed') {
        transcriptText = resp.data.text;
        break;
      }

      if (resp.data.status === 'failed') {
        return res.status(500).json({ error: 'Transcription failed' });
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // 4️⃣ Return punctuated transcript to front-end
    res.json({ text: transcriptText, id: transcriptId });
  } catch (err) {
    console.error('Transcription error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Transcription failed' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
