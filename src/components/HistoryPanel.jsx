import React, { useState } from 'react';
import { FaTrash, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

export default function HistoryPanel({
  items = [],
  onLoad = () => {},
  onClear = () => {},
  onDelete = () => {},
  onRename = () => {}
}) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});
  const [editingIndex, setEditingIndex] = useState(null);
  const [tempTitle, setTempTitle] = useState('');

  // ✅ Preserve original index before filter/sort
  const filteredItems = items
    .map((it, originalIndex) => ({ ...it, originalIndex }))
    .filter(it =>
      it.text.toLowerCase().includes(search.toLowerCase()) ||
      (it.title && it.title.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => b.date - a.date);

  const toggleExpand = idx =>
    setExpanded(prev => ({ ...prev, [idx]: !prev[idx] }));

  const startRename = (idx, currentTitle) => {
    setEditingIndex(idx);
    setTempTitle(currentTitle || '');
  };

  const saveRename = idx => {
    const item = filteredItems[idx];
    if (item && tempTitle.trim()) {
      onRename(item.originalIndex, tempTitle.trim());
    }
    setEditingIndex(null);
    setTempTitle('');
  };

  return (
    <div id="history" className="d-flex flex-column h-100 p-2">
      <h5 className="mb-2">Transcript History</h5>

      {/* Search Input */}
      <input
        className="form-control form-control-sm mb-2"
        placeholder="Search history..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Clear All Button */}
      <button className="btn btn-sm btn-danger mb-3" onClick={onClear}>
        Clear All
      </button>

      {/* History List */}
      <div className="flex-grow-1 overflow-auto">
        {filteredItems.length === 0 && (
          <div className="text-muted text-center mt-3">
            No history available
          </div>
        )}

        {filteredItems.map((it, idx) => (
          <div
            key={it.originalIndex}
            className="card mb-2 shadow-sm"
            style={{ cursor: 'pointer' }}
          >
            <div className="card-body p-2 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start">
                {/* Title / Rename */}
                <div className="flex-grow-1 me-2">
                  {editingIndex === idx ? (
                    <div className="d-flex gap-1">
                      <input
                        className="form-control form-control-sm"
                        value={tempTitle}
                        autoFocus
                        onChange={e => setTempTitle(e.target.value)}
                        onKeyDown={e =>
                          e.key === 'Enter' && saveRename(idx)
                        }
                      />
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => saveRename(idx)}
                      >
                        <FaSave />
                      </button>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setEditingIndex(null)}
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <h6 className="mb-1" onClick={() => onLoad(it)}>
                      {it.title || `Transcript ${idx + 1}`}
                    </h6>
                  )}
                  <small className="text-muted">
                    {new Date(it.date).toLocaleString()}
                  </small>
                </div>

                {/* Actions */}
                {editingIndex !== idx && (
                  <div className="d-flex gap-1">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => startRename(idx, it.title)}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(it.originalIndex)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                )}
              </div>

              {/* Transcript Text */}
              <p
                className={`mt-2 mb-1 ${
                  expanded[idx] ? '' : 'text-truncate'
                }`}
                style={{
                  maxHeight: expanded[idx] ? 'none' : '2.4em',
                  overflow: 'hidden',
                  whiteSpace: expanded[idx] ? 'pre-wrap' : 'nowrap'
                }}
              >
                {it.text}
              </p>

              {/* Expand / Collapse */}
              {it.text.length > 100 && (
                <button
                  className="btn btn-link btn-sm p-0"
                  onClick={() => toggleExpand(idx)}
                >
                  {expanded[idx] ? 'Collapse' : 'Expand'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
