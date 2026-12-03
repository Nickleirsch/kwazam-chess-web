import { PieceIcon } from './PieceIcon';
import type { Kind } from '../game/rules';

// Piece descriptions follow the user manual in the OOAD assignment report.
const PIECES: { kind: Kind; name: string; text: string }[] = [
  {
    kind: 'Ram',
    name: 'Ram',
    text: 'Moves one square straight forward. When it reaches the far end of the board it turns around and heads back the other way.',
  },
  {
    kind: 'Biz',
    name: 'Biz',
    text: 'Moves in an L-shape: two squares one way and one square sideways, like a chess knight. It can jump over other pieces.',
  },
  {
    kind: 'Tor',
    name: 'Tor',
    text: 'Moves any number of squares straight up, down, left or right, like a rook. It cannot jump over pieces. Becomes a Xor after two full turns.',
  },
  {
    kind: 'Xor',
    name: 'Xor',
    text: 'Moves any number of squares diagonally, like a bishop. It cannot jump over pieces. Becomes a Tor after two full turns.',
  },
  {
    kind: 'Sau',
    name: 'Sau',
    text: 'Moves one square in any direction, like a king. Capturing the enemy Sau wins the game.',
  },
];

export function HowToPlay() {
  return (
    <div className="howto">
      <h3>Goal</h3>
      <p>
        Capture the enemy <strong>Sau</strong>. Capturing it ends the game and you win.
      </p>

      <h3>Taking turns</h3>
      <ul>
        <li>Blue always moves first, then Red. You move one of your own pieces per turn.</li>
        <li>A full turn is one Blue move and one Red move.</li>
        <li>After every move the board flips, so the player to move always sits at the bottom.</li>
        <li>You can only select your own pieces during your turn.</li>
      </ul>

      <h3>Making a move</h3>
      <ol>
        <li>Click one of your pieces. Every square it can reach is highlighted.</li>
        <li>Empty squares you can move to glow green. An enemy piece you can capture is ringed in red.</li>
        <li>Click a highlighted square to move there. Clicking anywhere else cancels the selection.</li>
      </ol>

      <h3>The pieces</h3>
      <ul className="piece-list">
        {PIECES.map((piece) => (
          <li key={piece.kind}>
            <span className="piece-list-icon">
              <PieceIcon kind={piece.kind} color="BLUE" />
            </span>
            <div>
              <strong>{piece.name}</strong>
              <span>{piece.text}</span>
            </div>
          </li>
        ))}
      </ul>

      <h3>Tor and Xor swap</h3>
      <p>
        Every two full turns (four moves in total), each Tor becomes a Xor and each Xor becomes a Tor. The game
        screen shows how many moves are left until the next swap.
      </p>

      <h3>Saving and loading</h3>
      <p>
        <strong>Save</strong> stores the current position in this browser. <strong>Load saved game</strong> on the main
        menu resumes it. Saves stay in the browser they were made in and don't sync between devices.
      </p>
    </div>
  );
}
