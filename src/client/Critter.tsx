import type { ReactNode } from 'react';

/** Animation state the battle drives; CSS in index.css does the motion. */
export type Anim =
  'idle' | 'lunge' | 'hit' | 'faint' | 'caught' | 'enter' | 'gone';

type Look = {
  body: string;
  belly: string;
  accent: string;
  shape: 'round' | 'tall' | 'wide' | 'drop' | 'cloud';
};

const LOOKS: Record<string, Look> = {
  cindrel: {
    body: '#ff7a3d',
    belly: '#ffd7a8',
    accent: '#ffcf3d',
    shape: 'round',
  },
  wickit: {
    body: '#f4e3c4',
    belly: '#fff6e6',
    accent: '#ff8a2a',
    shape: 'tall',
  },
  mossup: {
    body: '#5fbf5a',
    belly: '#c9efb2',
    accent: '#2f8f3a',
    shape: 'round',
  },
  thornlet: {
    body: '#3f9e6b',
    belly: '#bfe8c9',
    accent: '#1f6b45',
    shape: 'wide',
  },
  pebblin: {
    body: '#9aa0ad',
    belly: '#d3d7de',
    accent: '#6c7280',
    shape: 'round',
  },
  grumbo: {
    body: '#8b7b6b',
    belly: '#c9b9a6',
    accent: '#5d5045',
    shape: 'wide',
  },
  puffwing: {
    body: '#dfe9ff',
    belly: '#ffffff',
    accent: '#8fb2ff',
    shape: 'cloud',
  },
  whirlee: {
    body: '#9fe3e0',
    belly: '#e2fbf9',
    accent: '#3fb6b0',
    shape: 'drop',
  },
  splooch: {
    body: '#4aa3ff',
    belly: '#bfe1ff',
    accent: '#1f6fd6',
    shape: 'drop',
  },
  glubb: {
    body: '#5b7cff',
    belly: '#c6d1ff',
    accent: '#ff8fb5',
    shape: 'round',
  },
};

const bodyPath = (shape: Look['shape']) => {
  switch (shape) {
    case 'tall':
      return 'M30 48 Q30 30 50 30 Q70 30 70 48 L70 76 Q70 86 50 86 Q30 86 30 76 Z';
    case 'wide':
      return 'M14 66 Q14 42 50 42 Q86 42 86 66 Q86 86 50 86 Q14 86 14 66 Z';
    case 'drop':
      return 'M50 24 C62 40 78 52 78 66 Q78 86 50 86 Q22 86 22 66 C22 52 38 40 50 24 Z';
    case 'cloud':
      return 'M24 70 Q14 62 22 52 Q22 38 38 40 Q46 28 60 36 Q76 34 76 50 Q88 58 78 70 Q76 86 50 86 Q26 86 24 70 Z';
    default:
      return 'M20 64 Q20 36 50 36 Q80 36 80 64 Q80 86 50 86 Q20 86 20 64 Z';
  }
};

/** Behind-the-body and on-top features that make each species read at a glance. */
const features = (
  sp: string,
  l: Look
): { back?: ReactNode; front?: ReactNode } => {
  switch (sp) {
    case 'cindrel':
      return {
        back: (
          <path
            className="f-flame"
            d="M76 70 Q96 62 90 40 Q86 52 80 50 Q86 36 76 28 Q78 46 70 58 Z"
            fill={l.accent}
          />
        ),
        front: (
          <>
            <path d="M26 46 L24 22 L42 38 Z" fill={l.body} />
            <path d="M74 46 L76 22 L58 38 Z" fill={l.body} />
            <path d="M29 40 L28 29 L37 37 Z" fill={l.accent} />
            <path d="M71 40 L72 29 L63 37 Z" fill={l.accent} />
          </>
        ),
      };
    case 'wickit':
      return {
        front: (
          <>
            <path d="M50 30 L50 22" stroke="#4a3b2a" strokeWidth="2.5" />
            <path
              className="f-flame"
              d="M50 4 Q60 14 56 22 Q50 28 44 22 Q40 14 50 4 Z"
              fill={l.accent}
            />
            <path
              className="f-flame"
              d="M50 12 Q54 17 52 21 Q50 23 48 21 Q46 17 50 12 Z"
              fill="#ffe27a"
            />
            <path
              d="M34 36 Q34 46 38 46 Q41 46 41 38 M62 35 Q62 42 65 42 Q67 42 67 35"
              fill={l.belly}
            />
          </>
        ),
      };
    case 'mossup':
      return {
        front: (
          <g className="f-sway">
            <path
              d="M50 38 L50 26"
              stroke={l.accent}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d="M50 28 Q36 14 28 22 Q38 32 50 28 Z" fill={l.accent} />
            <path d="M50 26 Q62 10 72 18 Q64 30 50 26 Z" fill="#8ad66a" />
          </g>
        ),
      };
    case 'thornlet':
      return {
        back: (
          <g fill={l.accent}>
            {[22, 34, 46, 58, 70].map((x, i) => (
              <path
                key={x}
                d={`M${x} ${48 - (i % 2) * 2} L${x + 5} ${30 - (i % 2) * 4} L${x + 10} ${48 - (i % 2) * 2} Z`}
              />
            ))}
          </g>
        ),
      };
    case 'pebblin':
      return {
        front: (
          <>
            <ellipse cx="50" cy="34" rx="8" ry="5" fill={l.accent} />
            <path
              d="M30 50 L36 56 L33 62 M70 48 L65 55"
              stroke={l.accent}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </>
        ),
      };
    case 'grumbo':
      return {
        back: (
          <>
            <ellipse cx="12" cy="70" rx="9" ry="11" fill={l.accent} />
            <ellipse cx="88" cy="70" rx="9" ry="11" fill={l.accent} />
          </>
        ),
        front: (
          <path
            d="M32 50 L46 54 M68 50 L54 54"
            stroke={l.accent}
            strokeWidth="4"
            strokeLinecap="round"
          />
        ),
      };
    case 'puffwing':
      return {
        back: (
          <>
            <path
              className="f-wing-l"
              d="M26 58 Q4 44 6 62 Q14 70 28 66 Z"
              fill={l.accent}
            />
            <path
              className="f-wing-r"
              d="M74 58 Q96 44 94 62 Q86 70 72 66 Z"
              fill={l.accent}
            />
          </>
        ),
        front: <path d="M47 60 L53 60 L50 65 Z" fill="#ffb03d" />,
      };
    case 'whirlee':
      return {
        front: (
          <g className="f-spin">
            <path
              d="M50 26 Q64 16 58 8 Q52 4 48 10 Q46 16 52 16"
              stroke={l.accent}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ),
      };
    case 'splooch':
      return {
        front: (
          <>
            <ellipse
              cx="38"
              cy="46"
              rx="4"
              ry="7"
              fill="#fff"
              opacity="0.6"
              transform="rotate(25 38 46)"
            />
            <circle
              className="f-bubble"
              cx="76"
              cy="40"
              r="4"
              fill="none"
              stroke={l.belly}
              strokeWidth="1.5"
            />
          </>
        ),
      };
    case 'glubb':
      return {
        back: (
          <>
            <path d="M44 38 Q50 16 62 22 Q58 30 58 38 Z" fill={l.accent} />
            <path
              className="f-wing-r"
              d="M78 66 Q96 54 94 76 Q86 72 78 74 Z"
              fill={l.accent}
            />
          </>
        ),
        front: (
          <circle
            className="f-bubble"
            cx="24"
            cy="44"
            r="3.5"
            fill="none"
            stroke={l.belly}
            strokeWidth="1.5"
          />
        ),
      };
    default:
      return {};
  }
};

/** One creature, drawn in SVG. Faces right by default; `flip` faces it left (wild side). */
export const Critter = ({
  sp,
  size = 120,
  anim = 'idle',
  flip = false,
  gleam = false,
}: {
  sp: string;
  size?: number;
  anim?: Anim;
  flip?: boolean;
  gleam?: boolean | undefined;
}) => {
  const l = LOOKS[sp] ?? LOOKS.cindrel!;
  const f = features(sp, l);
  const eyeY = l.shape === 'tall' ? 54 : 60;
  return (
    <div
      className={`critter a-${anim} ${flip ? 'flip' : ''} ${gleam ? 'gleam' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <ellipse className="c-shadow" cx="50" cy="92" rx="26" ry="4.5" />
        <g className="c-body">
          {f.back}
          <path
            d={bodyPath(l.shape)}
            fill={l.body}
            stroke="rgb(0 0 0 / 0.12)"
            strokeWidth="1.5"
          />
          <ellipse cx="54" cy="74" rx="17" ry="10" fill={l.belly} />
          {f.front}
          <g className="c-eyes">
            <ellipse cx="43" cy={eyeY} rx="4.2" ry="5.2" fill="#1d1a24" />
            <ellipse cx="61" cy={eyeY} rx="4.2" ry="5.2" fill="#1d1a24" />
            <circle cx="44.5" cy={eyeY - 2} r="1.5" fill="#fff" />
            <circle cx="62.5" cy={eyeY - 2} r="1.5" fill="#fff" />
          </g>
          <ellipse
            cx="35"
            cy={eyeY + 8}
            rx="4"
            ry="2.4"
            fill="#ff7aa2"
            opacity="0.45"
          />
          <ellipse
            cx="69"
            cy={eyeY + 8}
            rx="4"
            ry="2.4"
            fill="#ff7aa2"
            opacity="0.45"
          />
          <path
            className="c-mouth"
            d={`M48 ${eyeY + 9} Q52 ${eyeY + 13} 56 ${eyeY + 9}`}
            stroke="#1d1a24"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </svg>
      {gleam && (
        <span className="sparkles" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      )}
    </div>
  );
};
