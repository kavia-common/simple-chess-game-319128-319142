import React from 'react';

// PUBLIC_INTERFACE
export default function MoveHistory({ history }) {
  /** Renders a two-column move list (White/Black). */
  const rows = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({
      moveNumber: i / 2 + 1,
      white: history[i],
      black: history[i + 1]
    });
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Move History</h2>
      </div>
      <div className="move-list" role="table" aria-label="Move history">
        {rows.length === 0 ? (
          <div className="muted">No moves yet.</div>
        ) : (
          rows.map(row => (
            <div className="move-row" key={row.moveNumber} role="row">
              <div className="move-num" role="cell">
                {row.moveNumber}.
              </div>
              <div className="move-cell" role="cell">
                {row.white?.san || ''}
              </div>
              <div className="move-cell" role="cell">
                {row.black?.san || ''}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
