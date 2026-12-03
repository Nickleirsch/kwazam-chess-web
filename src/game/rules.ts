// Board rules, ported from the Java classes Piece, Biz, Ram, Sau, Tor, Xor,
// BoardModel, PieceFactory/BoardBuilder and KwazamBoard.flipBoard.
// Board is indexed as board[row][col]; row 0 is the top, 8 rows x 5 columns.

export type Color = 'BLUE' | 'RED';
export type Kind = 'Biz' | 'Ram' | 'Sau' | 'Tor' | 'Xor';

export interface Piece {
  kind: Kind;
  color: Color;
  /** The icon is drawn upside down. Only Ram and Sau rotate when the board flips. */
  rotated: boolean;
  /** Ram only: true while it moves towards row + 1. */
  flipped?: boolean;
  /** Ram only: true once its icon has been turned to match its direction. */
  viewFlip?: boolean;
}

export type Cell = Piece | null;
export type Board = Cell[][];
export interface Coord {
  row: number;
  col: number;
}

export const ROWS = 8;
export const COLS = 5;

export const opposite = (color: Color): Color => (color === 'BLUE' ? 'RED' : 'BLUE');

export function makePiece(kind: Kind, color: Color): Piece {
  return kind === 'Ram'
    ? { kind, color, rotated: false, flipped: false, viewFlip: false }
    : { kind, color, rotated: false };
}

/** Starting position: blue on rows 6-7, red on rows 0-1 (BoardModel.newGame). */
export function newBoard(): Board {
  const board: Board = Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(null));
  const place = (kind: Kind, col: number, row: number, color: Color) => {
    board[row][col] = makePiece(kind, color);
  };

  for (let col = 0; col < COLS; col++) place('Ram', col, 6, 'BLUE');
  place('Biz', 1, 7, 'BLUE');
  place('Biz', 3, 7, 'BLUE');
  place('Sau', 2, 7, 'BLUE');
  place('Xor', 0, 7, 'BLUE');
  place('Tor', 4, 7, 'BLUE');

  for (let col = 0; col < COLS; col++) place('Ram', col, 1, 'RED');
  place('Biz', 1, 0, 'RED');
  place('Biz', 3, 0, 'RED');
  place('Sau', 2, 0, 'RED');
  place('Tor', 0, 0, 'RED');
  place('Xor', 4, 0, 'RED');

  return board;
}

export const inBounds = (row: number, col: number): boolean =>
  row >= 0 && row < ROWS && col >= 0 && col < COLS;

const ORTHOGONAL: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
const DIAGONAL: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

/** Ram.getPossibleMoves: row 0 forces "down", row 7 forces "up", otherwise keep the stored direction. */
export function ramFlipped(piece: Piece, row: number): boolean {
  if (row === 0) return true;
  if (row === 7) return false;
  return !!piece.flipped;
}

/** Slides along each direction until blocked; an opposite-coloured piece can be captured. */
function slide(board: Board, row: number, col: number, dirs: ReadonlyArray<readonly [number, number]>): Coord[] {
  const color = board[row][col]!.color;
  const moves: Coord[] = [];
  for (const [dr, dc] of dirs) {
    let r = row;
    let c = col;
    for (;;) {
      r += dr;
      c += dc;
      if (!inBounds(r, c)) break;
      const target = board[r][c];
      if (!target) {
        moves.push({ row: r, col: c });
        continue;
      }
      if (target.color !== color) moves.push({ row: r, col: c });
      break;
    }
  }
  return moves;
}

/** Candidate squares before the board-edge and own-piece checks. */
function rawMoves(board: Board, row: number, col: number): Coord[] {
  const piece = board[row][col]!;
  switch (piece.kind) {
    case 'Biz':
      return [
        [-1, -2], [1, -2], [-1, 2], [1, 2],
        [-2, -1], [2, -1], [-2, 1], [2, 1],
      ].map(([dr, dc]) => ({ row: row + dr, col: col + dc }));
    case 'Sau':
      return [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1],
      ].map(([dr, dc]) => ({ row: row + dr, col: col + dc }));
    case 'Ram': {
      const step = ramFlipped(piece, row) ? 1 : -1;
      return [{ row: row + step, col }];
    }
    case 'Tor':
      return slide(board, row, col, ORTHOGONAL);
    case 'Xor':
      return slide(board, row, col, DIAGONAL);
  }
}

/** Legal destinations for the piece at (row, col): on the board and empty or an opponent. */
export function legalMoves(board: Board, row: number, col: number): Coord[] {
  const piece = board[row][col];
  if (!piece) return [];
  return rawMoves(board, row, col).filter(({ row: r, col: c }) => {
    if (!inBounds(r, c)) return false;
    const target = board[r][c];
    return !target || target.color !== piece.color;
  });
}

/** KwazamBoard.flipBoard: mirror the board top-to-bottom and toggle the icon of every Ram and Sau. */
export function flipBoard(board: Board): Board {
  return board.map((_, row) =>
    board[ROWS - 1 - row].map((cell) =>
      cell && (cell.kind === 'Ram' || cell.kind === 'Sau')
        ? { ...cell, rotated: !cell.rotated }
        : cell,
    ),
  );
}

/** Controller.checkTransformations: every Tor becomes a Xor and every Xor becomes a Tor. */
export function transformTorXor(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => {
      if (!cell) return null;
      if (cell.kind === 'Tor') return makePiece('Xor', cell.color);
      if (cell.kind === 'Xor') return makePiece('Tor', cell.color);
      return cell;
    }),
  );
}
