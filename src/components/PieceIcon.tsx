import type { Color, Kind } from '../game/rules';

// Vector versions of the original piece images. Blue Ram and Sau point up, red ones point down,
// matching the PNGs. Gradients are defined once in PieceDefs and referenced by id.

const BODY: Record<Color, string> = { BLUE: 'url(#piece-body-blue)', RED: 'url(#piece-body-red)' };
const BALL: Record<Color, string> = { BLUE: 'url(#piece-ball-blue)', RED: 'url(#piece-ball-red)' };
const OUTLINE: Record<Color, string> = { BLUE: '#122645', RED: '#3a0b07' };
const INK: Record<Color, string> = { BLUE: '#17315e', RED: '#5c1510' };
const HOLE = '#f6f1e4';

export function PieceDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="piece-body-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3d4f7" />
          <stop offset="0.5" stopColor="#4d8ad9" />
          <stop offset="1" stopColor="#1d4585" />
        </linearGradient>
        <linearGradient id="piece-body-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffa08c" />
          <stop offset="0.5" stopColor="#e24b37" />
          <stop offset="1" stopColor="#8a1c13" />
        </linearGradient>
        <radialGradient id="piece-ball-blue" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#7ea9e2" />
          <stop offset="1" stopColor="#173a6e" />
        </radialGradient>
        <radialGradient id="piece-ball-red" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff9c8a" />
          <stop offset="1" stopColor="#6e1510" />
        </radialGradient>
      </defs>
    </svg>
  );
}

interface PieceIconProps {
  kind: Kind;
  color: Color;
  rotated?: boolean;
  className?: string;
}

export function PieceIcon({ kind, color, rotated = false, className }: PieceIconProps) {
  const body = BODY[color];
  const ball = BALL[color];
  const outline = OUTLINE[color];
  const ink = INK[color];
  // Ram and Sau face the opponent, so red ones are drawn upside down.
  const spin = color === 'RED' && (kind === 'Ram' || kind === 'Sau') ? 'rotate(180 50 50)' : undefined;
  const classes = ['piece-svg'];
  if (rotated) classes.push('rotated');
  if (className) classes.push(className);

  let shape: JSX.Element;
  switch (kind) {
    case 'Ram':
      shape = (
        <>
          <path d="M50 5 L91 30 V91 Q91 96 86 96 H14 Q9 96 9 91 V30 Z" fill={body} stroke={outline} strokeWidth="4" />
          <path d="M50 14 L81 33 L50 52 L19 33 Z" fill="#ffffff" opacity="0.14" />
          <path d="M24 70 A26 26 0 0 1 76 70" fill="none" stroke={outline} strokeWidth="15" strokeLinecap="round" />
          <path d="M24 70 A26 26 0 0 1 76 70" fill="none" stroke={HOLE} strokeWidth="8" strokeLinecap="round" />
        </>
      );
      break;
    case 'Biz':
      shape = (
        <>
          <circle cx="18" cy="50" r="13" fill={ball} stroke={outline} strokeWidth="3" />
          <circle cx="82" cy="50" r="13" fill={ball} stroke={outline} strokeWidth="3" />
          <rect x="37" y="10" width="26" height="80" rx="6" fill={body} stroke={outline} strokeWidth="4" />
          <rect x="45" y="18" width="5" height="64" rx="2.5" fill="#ffffff" opacity="0.25" />
        </>
      );
      break;
    case 'Tor':
      shape = (
        <>
          <circle cx="50" cy="50" r="45" fill={body} stroke={outline} strokeWidth="4" />
          <circle cx="50" cy="50" r="26" fill={HOLE} stroke={outline} strokeWidth="4" />
          <path d="M50 27 V73 M27 50 H73" stroke={ink} strokeWidth="9" strokeLinecap="butt" />
        </>
      );
      break;
    case 'Xor':
      shape = (
        <>
          <circle cx="50" cy="50" r="45" fill={body} stroke={outline} strokeWidth="4" />
          <circle cx="50" cy="50" r="26" fill={HOLE} stroke={outline} strokeWidth="4" />
          <path d="M34 34 L66 66 M66 34 L34 66" stroke={ink} strokeWidth="9" strokeLinecap="round" />
        </>
      );
      break;
    case 'Sau':
      shape = (
        <>
          <path d="M50 6 L95 89 Q97 94 91 94 H9 Q3 94 5 89 Z" fill={body} stroke={outline} strokeWidth="4" />
          <circle cx="50" cy="66" r="15" fill={HOLE} stroke={outline} strokeWidth="4" />
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 100 100" className={classes.join(' ')} aria-hidden="true" focusable="false">
      <g transform={spin} strokeLinejoin="round">
        {shape}
      </g>
    </svg>
  );
}
