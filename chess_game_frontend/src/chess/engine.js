import { Chess } from 'chess.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

/**
 * Converts a file/rank pair into a 0..63 square index (a8=0 ... h1=63).
 * @param {string} file one of a..h
 * @param {number} rank 1..8
 * @returns {number}
 */
function frToIndex(file, rank) {
  const fileIndex = FILES.indexOf(file);
  const rankIndexFromTop = 8 - rank; // rank 8 -> 0
  return rankIndexFromTop * 8 + fileIndex;
}

/**
 * Converts a 0..63 square index into an algebraic square (e.g., 0 -> a8).
 * @param {number} idx
 * @returns {string}
 */
function indexToSquare(idx) {
  const file = FILES[idx % 8];
  const rank = 8 - Math.floor(idx / 8);
  return `${file}${rank}`;
}

/**
 * Converts an algebraic square (e.g., e4) to 0..63 index.
 * @param {string} square
 * @returns {number}
 */
function squareToIndex(square) {
  const file = square[0];
  const rank = Number(square[1]);
  return frToIndex(file, rank);
}

/**
 * Returns a stable 64-item array representing the board for rendering.
 * Each entry is either null or { color: 'w'|'b', type: 'p'|'n'|'b'|'r'|'q'|'k', square: 'e4' }.
 * @param {Chess} game
 * @returns {Array}
 */
function getBoardArray(game) {
  const board = new Array(64).fill(null);
  const raw = game.board(); // 8x8 array; row 0 is rank 8, col 0 is file a

  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = raw[r][c];
      if (!piece) continue;
      const square = `${FILES[c]}${8 - r}`;
      board[r * 8 + c] = { ...piece, square };
    }
  }
  return board;
}

const UNICODE_PIECES = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚'
};

// PUBLIC_INTERFACE
export function createGame() {
  /** Create a new chess.js game instance. */
  return new Chess();
}

// PUBLIC_INTERFACE
export function resetGame() {
  /** Create a new chess.js instance reset to the initial position. */
  return new Chess();
}

// PUBLIC_INTERFACE
export function getRenderState(game) {
  /**
   * Build a render-friendly state snapshot from a chess.js instance.
   * @param {Chess} game
   * @returns {{
   *  turn: 'w'|'b',
   *  fen: string,
   *  board: Array,
   *  isCheck: boolean,
   *  isCheckmate: boolean,
   *  isStalemate: boolean,
   *  isDraw: boolean,
   *  gameOver: boolean,
   *  statusText: string,
   *  history: Array<{san: string, from: string, to: string, promotion?: string, color: 'w'|'b', piece: string, captured?: string}>
   * }}
   */
  const isCheck = game.inCheck();
  const isCheckmate = game.isCheckmate();
  const isStalemate = game.isStalemate();
  const isDraw = game.isDraw();
  const gameOver = game.isGameOver();

  let statusText = '';
  if (isCheckmate) {
    statusText = `Checkmate — ${game.turn() === 'w' ? 'Black' : 'White'} wins`;
  } else if (isStalemate) {
    statusText = 'Stalemate — Draw';
  } else if (isDraw) {
    statusText = 'Draw';
  } else if (isCheck) {
    statusText = `${game.turn() === 'w' ? 'White' : 'Black'} to move — Check`;
  } else {
    statusText = `${game.turn() === 'w' ? 'White' : 'Black'} to move`;
  }

  return {
    turn: game.turn(),
    fen: game.fen(),
    board: getBoardArray(game),
    isCheck,
    isCheckmate,
    isStalemate,
    isDraw,
    gameOver,
    statusText,
    history: game.history({ verbose: true }).map(m => ({
      san: m.san,
      from: m.from,
      to: m.to,
      promotion: m.promotion,
      color: m.color,
      piece: m.piece,
      captured: m.captured
    }))
  };
}

// PUBLIC_INTERFACE
export function getLegalDestinations(game, fromSquare) {
  /**
   * Returns a Set of destination squares (e.g., 'e4') that are legal from the provided square.
   * @param {Chess} game
   * @param {string} fromSquare
   * @returns {Set<string>}
   */
  const moves = game.moves({ square: fromSquare, verbose: true });
  return new Set(moves.map(m => m.to));
}

// PUBLIC_INTERFACE
export function tryMove(game, from, to, promotion = 'q') {
  /**
   * Attempts a move. Returns { ok, error, move }.
   * If the move is illegal, ok=false and game is unchanged.
   *
   * @param {Chess} game
   * @param {string} from
   * @param {string} to
   * @param {string} promotion
   * @returns {{ok: boolean, error?: string, move?: any}}
   */
  try {
    const move = game.move({ from, to, promotion });
    if (!move) return { ok: false, error: 'Illegal move' };
    return { ok: true, move };
  } catch (e) {
    return { ok: false, error: 'Illegal move' };
  }
}

// PUBLIC_INTERFACE
export function pieceToGlyph(piece) {
  /**
   * Convert a chess.js piece object into a unicode glyph (or empty string).
   * @param {{color:'w'|'b', type:'p'|'n'|'b'|'r'|'q'|'k'}|null} piece
   * @returns {string}
   */
  if (!piece) return '';
  return UNICODE_PIECES[`${piece.color}${piece.type}`] || '';
}

// PUBLIC_INTERFACE
export function squareIndexToSquare(idx) {
  /** Convert 0..63 board index (a8=0) to algebraic square string. */
  return indexToSquare(idx);
}

// PUBLIC_INTERFACE
export function squareToSquareIndex(square) {
  /** Convert algebraic square string to 0..63 board index (a8=0). */
  return squareToIndex(square);
}
