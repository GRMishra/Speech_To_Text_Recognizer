import React from 'react';

export default function HistoryPanel({ items = [], onLoad = ()=>{}, onClear = ()=>{} }) {
  return (
    <div id="history">
      <h5>Transcript History</h5>
      <div className="mb-2">
        <button className="btn btn-sm btn-danger" onClick={onClear}>Clear All</button>
      </div>
      <div className="list-group">
        {items.length === 0 && <div className="text-muted">No history</div>}
        {items.map((it, idx) => (
          <button key={idx} className="list-group-item list-group-item-action" onClick={() => onLoad(it)}>
            <div className="d-flex w-100 justify-content-between">
              <h6 className="mb-1">{it.title || `Transcript ${idx+1}`}</h6>
              <small className="text-muted">{new Date(it.date).toLocaleString()}</small>
            </div>
            <p className="mb-1 text-truncate">{it.text}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
