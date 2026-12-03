// Turn flow and save/load, ported from Controller.java, SaveCommand.java and LoadCommand.java.
import {
  Board,
  Color,
  Coord,
  Piece,
  flipBoard,
  legalMoves,
  newBoard,
  opposite,
  ramFlipped,
  transformTorXor,
} from './rules';

/** Pieces each side has captured, keyed by the capturing colour. */
export type Captured = Record<Color, Piece[]>;

export interface GameState {
  board: Board;
  turn: Color;
  turnCount: number;
  /** The piece the player picked, while moves are highlighted. */
  selected: Coord | null;
  highlights: Coord[];
  /** True during the short pause after a move, before the board flips. Input is ignored. */
  flipPending: boolean;
  winner: Color | null;
  captured: Captured;
}

export type GameAction = { type: 'select'; row: number; col: number } | { type: 'flip' } | { type: 'restore'; state: GameState };

export const FLIP_DELAY_MS = 1000;

const emptyCaptured = (): Captured => ({ BLUE: [], RED: [] });

export function newGameState(): GameState {
  return {
    board: newBoard(),
    turn: 'BLUE',
    turnCount: 0,
    selected: null,
    highlights: [],
    flipPending: false,
    winner: null,
    captured: emptyCaptured(),
  };
}

function copyBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

function movePiece(state: GameState, from: Coord, to: Coord): GameState {
  const board = copyBoard(state.board);
  const piece = { ...board[from.row][from.col]! };
  const target = board[to.row][to.col];

  // Capturing the Sau ends the game (Controller: board.gameOver).
  const winner = target?.kind === 'Sau' ? opposite(target.color) : null;

  const captured: Captured = { BLUE: [...state.captured.BLUE], RED: [...state.captured.RED] };
  if (target) captured[piece.color].push(target);

  // Ram icon turns around when its direction changes.
  if (piece.kind === 'Ram') {
    if (piece.flipped && !piece.viewFlip) {
      piece.rotated = !piece.rotated;
      piece.viewFlip = true;
    } else if (!piece.flipped && piece.viewFlip) {
      piece.rotated = !piece.rotated;
      piece.viewFlip = false;
    }
  }

  board[from.row][from.col] = null;
  board[to.row][to.col] = piece;

  if (winner) {
    return { ...state, board, winner, captured, selected: null, highlights: [] };
  }

  const turnCount = state.turnCount + 1;
  return {
    ...state,
    // Tor and Xor swap roles every two full turns (every 4 moves).
    board: turnCount % 4 === 0 ? transformTorXor(board) : board,
    turn: opposite(state.turn),
    turnCount,
    captured,
    selected: null,
    highlights: [],
    flipPending: true,
  };
}

function selectSquare(state: GameState, row: number, col: number): GameState {
  if (state.winner || state.flipPending) return state;

  // A move is already highlighted: a highlighted square moves the piece; anything else cancels.
  if (state.highlights.length > 0) {
    const isTarget = state.highlights.some((h) => h.row === row && h.col === col);
    if (isTarget && state.selected) {
      return movePiece(state, state.selected, { row, col });
    }
    return { ...state, selected: null, highlights: [] };
  }

  const piece = state.board[row][col];
  if (!piece || piece.color !== state.turn) return state;

  // Selecting a Ram updates its direction, as Ram.getPossibleMoves does in Java.
  const board = copyBoard(state.board);
  if (piece.kind === 'Ram') {
    board[row][col] = { ...piece, flipped: ramFlipped(piece, row) };
  }
  const highlights = legalMoves(board, row, col);
  return {
    ...state,
    board,
    selected: highlights.length > 0 ? { row, col } : null,
    highlights,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'select':
      return selectSquare(state, action.row, action.col);
    case 'flip':
      return { ...state, board: flipBoard(state.board), flipPending: false };
    case 'restore':
      return { ...action.state, selected: null, highlights: [], flipPending: false };
  }
}

// ---- Save / load (localStorage replaces the Java game_state.txt file) ----

const SAVE_KEY = 'kwazam-chess-save';

export function saveGame(state: GameState): void {
  const data = {
    version: 2,
    board: state.board,
    turn: state.turn,
    turnCount: state.turnCount,
    captured: state.captured,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function hasSavedGame(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

/** Returns the saved game, or null if there is none or it cannot be read. */
export function loadGame(): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.board) || (data.turn !== 'BLUE' && data.turn !== 'RED')) return null;
    const captured = data.captured ?? {};
    return {
      ...newGameState(),
      board: data.board,
      turn: data.turn,
      turnCount: Number(data.turnCount) || 0,
      captured: {
        BLUE: Array.isArray(captured.BLUE) ? captured.BLUE : [],
        RED: Array.isArray(captured.RED) ? captured.RED : [],
      },
    };
  } catch {
    return null;
  }
}
