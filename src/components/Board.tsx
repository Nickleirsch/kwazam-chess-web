import type { Board as BoardState, Coord } from '../game/rules';
import { PieceIcon } from './PieceIcon';

interface BoardProps {
  board: BoardState;
  highlights: Coord[];
  selected: Coord | null;
  disabled: boolean;
  onSelect: (row: number, col: number) => void;
}

export function Board({ board, highlights, selected, disabled, onSelect }: BoardProps) {
  const highlightAt = (row: number, col: number) => highlights.some((h) => h.row === row && h.col === col);

  return (
    <div className="board-frame">
      <div className="board" role="group" aria-label="Kwazam Chess board">
        {board.map((cells, row) =>
          cells.map((cell, col) => {
            const classes = ['square'];
            if ((row + col) % 2 === 1) classes.push('dark');
            if (selected && selected.row === row && selected.col === col) classes.push('selected');
            if (highlightAt(row, col)) classes.push(cell ? 'capture' : 'move');
            return (
              <button
                key={`${row}-${col}`}
                type="button"
                className={classes.join(' ')}
                disabled={disabled}
                aria-label={cell ? `${cell.color.toLowerCase()} ${cell.kind}` : `Empty square row ${row + 1}, column ${col + 1}`}
                onClick={() => onSelect(row, col)}
              >
                {cell && (
                  <span className="piece-wrap">
                    <PieceIcon kind={cell.kind} color={cell.color} rotated={cell.rotated} />
                  </span>
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
