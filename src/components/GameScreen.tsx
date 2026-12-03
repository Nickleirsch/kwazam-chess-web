import { useCallback, useEffect, useReducer, useState, type CSSProperties } from 'react';
import { Board } from './Board';
import { HowToPlay } from './HowToPlay';
import { Modal } from './Modal';
import { PieceIcon } from './PieceIcon';
import { FLIP_DELAY_MS, gameReducer, GameState, saveGame } from '../game/game';
import type { Color, Piece } from '../game/rules';

interface GameScreenProps {
  initialState: GameState;
  onMainMenu: () => void;
}

const NAME: Record<Color, string> = { BLUE: 'Blue', RED: 'Red' };

function statusFor(state: GameState): string {
  if (state.winner) return `${NAME[state.winner]} captured the Sau.`;
  if (state.flipPending) return 'Switching sides.';
  if (state.highlights.length > 0) return 'Click a green square to move, or click elsewhere to cancel.';
  return `${NAME[state.turn]}: select a piece to see its moves.`;
}

interface PlayerCardProps {
  color: Color;
  active: boolean;
  winner: Color | null;
  captured: Piece[];
}

function PlayerCard({ color, active, winner, captured }: PlayerCardProps) {
  const stateLabel = winner === color ? 'Winner' : active ? 'To move' : 'Waiting';
  const accent = color === 'BLUE' ? 'var(--blue)' : 'var(--red)';
  return (
    <section
      className={`player ${color.toLowerCase()}${active ? ' active' : ''}`}
      style={{ '--accent': accent } as CSSProperties}
      aria-label={`${NAME[color]} player`}
    >
      <div className="player-head">
        <span className="player-icon">
          <PieceIcon kind="Sau" color={color} />
        </span>
        <div>
          <div className="player-name">{NAME[color]}</div>
          <div className={`player-state${active ? ' on' : ''}`}>{stateLabel}</div>
        </div>
      </div>

      <div className="captured">
        <div className="captured-label">
          Captured <strong>{captured.length}</strong>
        </div>
        <div className="captured-row">
          {captured.length === 0 ? (
            <span className="muted">None yet</span>
          ) : (
            captured.map((piece, i) => (
              <span key={i} className="captured-piece">
                <PieceIcon kind={piece.kind} color={piece.color} />
              </span>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export function GameScreen({ initialState, onMainMenu }: GameScreenProps) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [notice, setNotice] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  // After a move, wait a moment and then flip the board for the next player (as the Java 1-second Timer did).
  useEffect(() => {
    if (!state.flipPending) return;
    const id = window.setTimeout(() => dispatch({ type: 'flip' }), FLIP_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [state.flipPending]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(''), 2500);
    return () => window.clearTimeout(id);
  }, [notice]);

  const locked = state.flipPending || state.winner !== null;
  const fullTurn = Math.floor(state.turnCount / 2) + 1;
  const completedInCycle = state.turnCount % 4;
  const movesUntilSwap = 4 - completedInCycle;

  const requestLeave = () => {
    if (!state.winner && state.turnCount > 0) setConfirmLeave(true);
    else onMainMenu();
  };

  const closeHelp = useCallback(() => setHelpOpen(false), []);
  const cancelLeave = useCallback(() => setConfirmLeave(false), []);

  return (
    <div className="game-screen">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">
            <PieceIcon kind="Sau" color="BLUE" />
          </span>
          Kwazam Chess
        </div>
        <div className="top-actions">
          <button type="button" className="btn-ghost" onClick={() => setHelpOpen(true)}>
            How to play
          </button>
          <button
            type="button"
            onClick={() => {
              saveGame(state);
              setNotice('Game saved in this browser.');
            }}
            disabled={locked}
          >
            Save
          </button>
          <button type="button" className="btn-ghost" onClick={requestLeave}>
            Menu
          </button>
        </div>
      </header>

      <main className="stage">
        <div className="stage-board">
          <div className="swap-row">
            <span className="turn-number">Turn {fullTurn}</span>
            <span className="swap">
              <span className="pips" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={i < completedInCycle ? 'on' : ''} />
                ))}
              </span>
              Tor and Xor swap in {movesUntilSwap} {movesUntilSwap === 1 ? 'move' : 'moves'}
            </span>
          </div>

          <Board
            board={state.board}
            highlights={state.highlights}
            selected={state.selected}
            disabled={locked}
            onSelect={(row, col) => dispatch({ type: 'select', row, col })}
          />

          <p className="hint">{statusFor(state)}</p>
        </div>

        <PlayerCard
          color="BLUE"
          active={state.turn === 'BLUE' && !state.winner}
          winner={state.winner}
          captured={state.captured.BLUE}
        />
        <PlayerCard
          color="RED"
          active={state.turn === 'RED' && !state.winner}
          winner={state.winner}
          captured={state.captured.RED}
        />
      </main>

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}

      {helpOpen && (
        <Modal title="How to play" onClose={closeHelp}>
          <HowToPlay />
        </Modal>
      )}

      {confirmLeave && (
        <Modal title="Leave this game?" size="small" onClose={cancelLeave}>
          <p>Your progress since the last save will be lost.</p>
          <div className="modal-actions">
            <button type="button" onClick={cancelLeave}>
              Keep playing
            </button>
            <button type="button" className="btn-danger" onClick={onMainMenu}>
              Leave
            </button>
          </div>
        </Modal>
      )}

      {state.winner && (
        <Modal title="Game over" size="small">
          <p className="modal-text">{NAME[state.winner]} wins by capturing the Sau.</p>
          <p>
            Captures: Blue {state.captured.BLUE.length}, Red {state.captured.RED.length}
          </p>
          <div className="modal-actions">
            <button type="button" className="btn-primary" onClick={onMainMenu}>
              Back to menu
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
