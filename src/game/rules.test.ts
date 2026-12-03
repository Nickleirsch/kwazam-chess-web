import { describe, expect, it } from 'vitest';
import { Board, Color, Kind, flipBoard, legalMoves, makePiece, newBoard, ramFlipped, transformTorXor } from './rules';
import { GameState, gameReducer, newGameState } from './game';

const emptyBoard = (): Board => Array.from({ length: 8 }, () => Array(5).fill(null));

function put(board: Board, row: number, col: number, kind: Kind, color: Color) {
  board[row][col] = makePiece(kind, color);
}

function withBoard(board: Board): GameState {
  return { ...newGameState(), board };
}

describe('starting position', () => {
  it('has 10 pieces per side in the Java layout', () => {
    const board = newBoard();
    const cells = board.flat().filter(Boolean);
    expect(cells.filter((p) => p!.color === 'BLUE')).toHaveLength(10);
    expect(cells.filter((p) => p!.color === 'RED')).toHaveLength(10);
    expect(board[7][2]).toMatchObject({ kind: 'Sau', color: 'BLUE' });
    expect(board[0][2]).toMatchObject({ kind: 'Sau', color: 'RED' });
  });
});

describe('piece moves', () => {
  it('Biz has 8 jump squares on an open board', () => {
    const board = emptyBoard();
    put(board, 4, 2, 'Biz', 'BLUE');
    expect(legalMoves(board, 4, 2)).toHaveLength(8);
  });

  it('Tor slides orthogonally, stops at its own piece and captures an opponent', () => {
    const board = emptyBoard();
    put(board, 4, 2, 'Tor', 'BLUE');
    put(board, 2, 2, 'Tor', 'BLUE'); // blocks the upward slide
    put(board, 4, 4, 'Ram', 'RED'); // can be captured
    const moves = legalMoves(board, 4, 2);
    expect(moves).toHaveLength(8);
    expect(moves).toContainEqual({ row: 4, col: 4 });
    expect(moves).not.toContainEqual({ row: 2, col: 2 });
    expect(moves).not.toContainEqual({ row: 4, col: 5 });
  });

  it('Ram turns to move down when it reaches row 0', () => {
    const board = emptyBoard();
    put(board, 0, 0, 'Ram', 'RED');
    expect(ramFlipped(board[0][0]!, 0)).toBe(true);
    expect(legalMoves(board, 0, 0)).toEqual([{ row: 1, col: 0 }]);
  });
});

describe('board flip and transformation', () => {
  it('flipBoard mirrors rows and rotates only Ram and Sau', () => {
    const board = newBoard();
    const flipped = flipBoard(board);
    expect(flipped[0][2]).toMatchObject({ kind: 'Sau', color: 'BLUE', rotated: true });
    expect(flipped[7][0]).toMatchObject({ kind: 'Tor', color: 'RED', rotated: false });
  });

  it('transformTorXor swaps Tor and Xor', () => {
    const board = emptyBoard();
    put(board, 0, 0, 'Tor', 'RED');
    put(board, 0, 1, 'Xor', 'BLUE');
    const out = transformTorXor(board);
    expect(out[0][0]?.kind).toBe('Xor');
    expect(out[0][1]?.kind).toBe('Tor');
  });
});

describe('turn flow', () => {
  it('a move switches turn, pauses input until the flip, then flips the board', () => {
    const board = emptyBoard();
    put(board, 6, 2, 'Biz', 'BLUE');
    let state = withBoard(board);
    state = gameReducer(state, { type: 'select', row: 6, col: 2 });
    expect(state.highlights.length).toBeGreaterThan(0);
    const target = state.highlights[0];
    state = gameReducer(state, { type: 'select', row: target.row, col: target.col });
    expect(state.turn).toBe('RED');
    expect(state.turnCount).toBe(1);
    expect(state.flipPending).toBe(true);
    state = gameReducer(state, { type: 'flip' });
    expect(state.flipPending).toBe(false);
    expect(state.board.flat().filter(Boolean)).toHaveLength(1);
  });

  it('records each capture under the capturing side', () => {
    const board = emptyBoard();
    put(board, 4, 2, 'Biz', 'BLUE');
    put(board, 2, 1, 'Tor', 'RED');
    let state = withBoard(board);
    state = gameReducer(state, { type: 'select', row: 4, col: 2 });
    state = gameReducer(state, { type: 'select', row: 2, col: 1 });
    expect(state.captured.BLUE).toEqual([makePiece('Tor', 'RED')]);
    expect(state.captured.RED).toEqual([]);
  });

  it('capturing the Sau ends the game for the other colour', () => {
    const board = emptyBoard();
    put(board, 4, 2, 'Biz', 'BLUE');
    put(board, 2, 1, 'Sau', 'RED'); // Biz jumps (-2, -1) onto it
    let state = withBoard(board);
    state = gameReducer(state, { type: 'select', row: 4, col: 2 });
    state = gameReducer(state, { type: 'select', row: 2, col: 1 });
    expect(state.winner).toBe('BLUE');
  });
});
