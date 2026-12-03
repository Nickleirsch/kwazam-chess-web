import { useState } from 'react';
import { HowToPlay } from './HowToPlay';
import { Modal } from './Modal';
import { PieceIcon } from './PieceIcon';
import type { Color, Kind } from '../game/rules';

const SHOWCASE: [Kind, Color][] = [
  ['Tor', 'BLUE'],
  ['Xor', 'RED'],
  ['Sau', 'BLUE'],
  ['Biz', 'RED'],
  ['Ram', 'BLUE'],
];

interface MainMenuProps {
  message: string;
  hasSave: boolean;
  onStart: () => void;
  onLoad: () => void;
}

export function MainMenu({ message, hasSave, onStart, onLoad }: MainMenuProps) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="menu">
      <div className="menu-pieces" aria-hidden="true">
        {SHOWCASE.map(([kind, color]) => (
          <span key={`${kind}-${color}`} className="menu-piece">
            <PieceIcon kind={kind} color={color} />
          </span>
        ))}
      </div>

      <div className="menu-title">
        <h1>Kwazam Chess</h1>
        <p>Two players, one goal: capture the enemy Sau. Blue moves first.</p>
      </div>

      <div className="menu-actions">
        <button type="button" className="btn-primary btn-lg" onClick={onStart}>
          New game
        </button>
        <button type="button" className="btn-lg" onClick={onLoad} disabled={!hasSave}>
          {hasSave ? 'Load saved game' : 'Load saved game (none yet)'}
        </button>
        <button type="button" className="btn-lg" onClick={() => setHelpOpen(true)}>
          How to play
        </button>
      </div>

      {message && <p className="message">{message}</p>}

      {helpOpen && (
        <Modal title="How to play" onClose={() => setHelpOpen(false)}>
          <HowToPlay />
        </Modal>
      )}
    </div>
  );
}
