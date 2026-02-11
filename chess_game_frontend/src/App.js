import React, { useMemo, useState } from 'react';
import './App.css';
import Chessboard from './components/Chessboard';
import MoveHistory from './components/MoveHistory';
import { createGame, getLegalDestinations, getRenderState, tryMove } from './chess/engine';

const PRIMARY = '#3b82f6';
const ACCENT = '#06b6d4';

// PUBLIC_INTERFACE
function App() {
  /** Root component for the local two-player chess game. */
  const [game] = useState(() => createGame());
  const [renderTick, setRenderTick] = useState(0);
  const [selected, setSelected] = useState(null);
  const [legalDests, setLegalDests] = useState(new Set());
  const [error, setError] = useState('');
  const [lastMove, setLastMove] = useState(null);

  const snapshot = useMemo(() => getRenderState(game), [game, renderTick]);

  const clearSelection = () => {
    setSelected(null);
    setLegalDests(new Set());
  };

  // PUBLIC_INTERFACE
  const onSquareClick = square => {
    /** Handles board square click for select/move flow. */
    setError('');

    if (snapshot.gameOver) return;

    // If no selection yet, try to select a piece belonging to side-to-move
    if (!selected) {
      const piece = snapshot.board.find(p => p?.square === square) || null;
      if (!piece) return;

      if (piece.color !== snapshot.turn) {
        setError(`It's ${snapshot.turn === 'w' ? 'White' : 'Black'} to move.`);
        return;
      }

      const dests = getLegalDestinations(game, square);
      if (dests.size === 0) return;

      setSelected(square);
      setLegalDests(dests);
      return;
    }

    // Clicking same square toggles off
    if (selected === square) {
      clearSelection();
      return;
    }

    // If clicked a different own piece, reselect
    const clickedPiece = snapshot.board.find(p => p?.square === square) || null;
    if (clickedPiece && clickedPiece.color === snapshot.turn) {
      const dests = getLegalDestinations(game, square);
      setSelected(square);
      setLegalDests(dests);
      return;
    }

    // Attempt move
    if (!legalDests.has(square)) {
      setError('Illegal move.');
      return;
    }

    const res = tryMove(game, selected, square, 'q');
    if (!res.ok) {
      setError(res.error || 'Illegal move.');
      return;
    }

    setLastMove({ from: selected, to: square });
    clearSelection();
    setRenderTick(t => t + 1);
  };

  // PUBLIC_INTERFACE
  const onNewGame = () => {
    /** Reset to a new game. */
    game.reset();
    setRenderTick(t => t + 1);
    setLastMove(null);
    clearSelection();
    setError('');
  };

  // PUBLIC_INTERFACE
  const onUndo = () => {
    /** Undo last move (if any). */
    const undone = game.undo();
    if (!undone) return;
    setRenderTick(t => t + 1);
    setLastMove(null);
    clearSelection();
    setError('');
  };

  const statusTone = snapshot.isCheckmate
    ? 'status-error'
    : snapshot.isCheck || snapshot.isStalemate || snapshot.isDraw
      ? 'status-warn'
      : 'status-ok';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true" />
          <div className="brand-text">
            <div className="brand-title">Simple Chess</div>
            <div className="brand-subtitle">Local two-player • Legal moves enforced</div>
          </div>
        </div>

        <div className="top-actions">
          <button className="btn" type="button" onClick={onNewGame}>
            New game
          </button>
          <button className="btn btn-secondary" type="button" onClick={onUndo} disabled={snapshot.history.length === 0}>
            Undo
          </button>
        </div>
      </header>

      <main className="content">
        <section className="board-panel">
          <div className="card">
            <div className="card-header">
              <h1 className="card-title">Chessboard</h1>
              <div className={`status-pill ${statusTone}`} role="status" aria-live="polite">
                {snapshot.statusText}
              </div>
            </div>

            <div className="board-wrap">
              <Chessboard
                board={snapshot.board}
                selectedSquare={selected}
                legalDests={legalDests}
                lastMove={lastMove}
                onSquareClick={onSquareClick}
              />
            </div>

            <div className="hint-row">
              <div className="hint">
                <span className="swatch" style={{ background: PRIMARY }} aria-hidden="true" />
                Select piece → choose highlighted destination
              </div>
              <div className="hint">
                <span className="swatch" style={{ background: ACCENT }} aria-hidden="true" />
                Dots show legal moves
              </div>
            </div>

            {error ? <div className="error-banner" role="alert">{error}</div> : null}
          </div>
        </section>

        <aside className="side-panel">
          <MoveHistory history={snapshot.history} />
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Game Info</h2>
            </div>
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">Turn</div>
                <div className="info-value">{snapshot.turn === 'w' ? 'White' : 'Black'}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Check</div>
                <div className="info-value">{snapshot.isCheck ? 'Yes' : 'No'}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Game Over</div>
                <div className="info-value">{snapshot.gameOver ? 'Yes' : 'No'}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Moves</div>
                <div className="info-value">{snapshot.history.length}</div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <footer className="footer">
        <span className="muted">
          Tip: click a piece to see legal moves. Check/checkmate/stalemate are detected automatically.
        </span>
      </footer>
    </div>
  );
}

export default App;
