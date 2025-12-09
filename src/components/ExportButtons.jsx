import React from 'react';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import jsPDF from 'jspdf';

export default function ExportButtons({ text, title = 'transcript' }) {
  const exportTxt = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${title}.txt`);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ text, exportedAt: new Date() }, null, 2)], { type: 'application/json' });
    saveAs(blob, `${title}.json`);
  };

  const exportDocx = async () => {
    const doc = new Document({
      sections: [
        {
          children: text.split('\n').filter(Boolean).map(p => new Paragraph({ children: [ new TextRun(p) ] }))
        }
      ]
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${title}.docx`);
  };

  const exportPdf = () => {
    const pdf = new jsPDF('p', 'pt', 'a4');
    const lines = pdf.splitTextToSize(text || ' ', 520);
    pdf.text(lines, 40, 40);
    pdf.save(`${title}.pdf`);
  };

  return (
    <div className="d-flex gap-2">
      <button className="btn btn-outline-primary" onClick={exportTxt}>TXT</button>
      <button className="btn btn-outline-secondary" onClick={exportDocx}>DOCX</button>
      <button className="btn btn-outline-danger" onClick={exportPdf}>PDF</button>
      <button className="btn btn-outline-success" onClick={exportJson}>JSON</button>
    </div>
  );
}
