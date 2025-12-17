import React from 'react';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import jsPDF from 'jspdf';
import { FaFileAlt, FaFileWord, FaFilePdf, FaFileCode } from 'react-icons/fa';

export default function ExportButtons({ text, title = 'transcript' }) {
  const isEmpty = !text || text.trim() === '';

  const getFileName = () => `${title}_${new Date().toISOString().replace(/[:.]/g,'-')}`;

  const exportTxt = () => {
    if (isEmpty) return;
    const cleanText = text.trim().replace(/\r?\n/g, '\r\n');
    const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${getFileName()}.txt`);
  };

  const exportJson = () => {
    if (isEmpty) return;
    const blob = new Blob(
      [JSON.stringify({ text: text.trim(), exportedAt: new Date() }, null, 2)],
      { type: 'application/json;charset=utf-8' }
    );
    saveAs(blob, `${getFileName()}.json`);
  };

  const exportDocx = async () => {
    if (isEmpty) return;
    const doc = new Document({
      sections: [
        {
          children: text
            .split('\n')
            .filter(Boolean)
            .map(p => new Paragraph({ children: [new TextRun(p)] }))
        }
      ]
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${getFileName()}.docx`);
  };

  const exportPdf = () => {
    if (isEmpty) return;
    const pdf = new jsPDF('p', 'pt', 'a4');
    const lines = pdf.splitTextToSize(text.trim(), 520);
    let y = 40;
    const lineHeight = 14;
    const pageHeight = pdf.internal.pageSize.height;

    lines.forEach(line => {
      if (y + lineHeight > pageHeight - 40) {
        pdf.addPage();
        y = 40;
      }
      pdf.text(line, 40, y);
      y += lineHeight;
    });

    pdf.save(`${getFileName()}.pdf`);
  };

  const buttonClass = color => `btn ${color} d-flex align-items-center gap-1 fw-semibold`;
  const buttonStyle = {
    borderRadius: '20px',
    padding: '4px 10px',
    fontSize: '0.875rem',
    minWidth: '70px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'transform 0.15s, box-shadow 0.15s',
    opacity: isEmpty ? 0.6 : 1,
    cursor: isEmpty ? 'not-allowed' : 'pointer',
    pointerEvents: isEmpty ? 'none' : 'auto'
  };
  const handleHover = (e, enter) => {
    if (isEmpty) return;
    e.currentTarget.style.transform = enter ? 'translateY(-1px)' : 'translateY(0)';
    e.currentTarget.style.boxShadow = enter
      ? '0 2px 6px rgba(0,0,0,0.15)'
      : '0 1px 3px rgba(0,0,0,0.1)';
  };

  return (
    <div className="d-flex gap-2 flex-wrap">
      <button className={buttonClass('btn-primary')} style={buttonStyle} onClick={exportTxt} onMouseEnter={e => handleHover(e, true)} onMouseLeave={e => handleHover(e, false)}>
        <FaFileAlt /> TXT
      </button>
      <button className={buttonClass('btn-secondary')} style={buttonStyle} onClick={exportDocx} onMouseEnter={e => handleHover(e, true)} onMouseLeave={e => handleHover(e, false)}>
        <FaFileWord /> DOCX
      </button>
      <button className={buttonClass('btn-danger')} style={buttonStyle} onClick={exportPdf} onMouseEnter={e => handleHover(e, true)} onMouseLeave={e => handleHover(e, false)}>
        <FaFilePdf /> PDF
      </button>
      <button className={buttonClass('btn-success')} style={buttonStyle} onClick={exportJson} onMouseEnter={e => handleHover(e, true)} onMouseLeave={e => handleHover(e, false)}>
        <FaFileCode /> JSON
      </button>
    </div>
  );
}
