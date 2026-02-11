import React from 'react';
import { pieceToGlyph, squareIndexToSquare } from '../chess/engine';

// PUBLIC_INTERFACE
export default function Chessboard({
  board,
  selectedSquare,
  legalDests,
  lastMove,
  onSquareClick
}) {
  /** Renders a clickable 8x8 chessboard grid. */
  return (
    <div className="board" role="grid" aria-label="Chessboard">
      {board.map((piece, idx) => {
        const square = squareIndexToSquare(idx);
        const file = square[0];
        const rank = Number(square[1]);

        const isDark = (FILES_INDEX[file] + rank) % 2 === 0; // a1 is dark in this formula; adjust with mapping
        const normalizedIsDark = !isDark; // make a1 light, typical UI

        const isSelected = selectedSquare === square;
        const isLegal = legalDests?.has(square);
        const isLastFrom = lastMove?.from === square;
        const isLastTo = lastMove?.to === square;

        const classes = [
          'square',
          normalizedIsDark ? 'square-dark' : 'square-light',
          isSelected ? 'square-selected' : '',
          isLegal ? 'square-legal' : '',
          isLastFrom || isLastTo ? 'square-lastmove' : ''
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <button
            key={square}
            type="button"
            className={classes}
            onClick={() => onSquareClick(square)}
            role="gridcell"
            aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${PIECE_NAME[piece.type]}` : ''}`}
          >
            <span className="piece" aria-hidden="true">
              {pieceToGlyph(piece)}
            </span>
            {isLegal ? <span className="legal-dot" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}

const FILES_INDEX = { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8 };
const PIECE_NAME = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
