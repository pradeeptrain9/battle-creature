import type { ReactNode } from 'react';
import { EVOLVED_FROM } from '../shared/game';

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
  lumoth: {
    body: '#cdb8ff',
    belly: '#f1eaff',
    accent: '#7b5cff',
    shape: 'round',
  },
  coralyth: {
    body: '#ff8a8a',
    belly: '#ffe0d6',
    accent: '#ff4f6d',
    shape: 'drop',
  },
  pyrelisk: {
    body: '#b8322a',
    belly: '#ffb07a',
    accent: '#ffb300',
    shape: 'tall',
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
const features = (sp: string, l: Look): Parts => {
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
    case 'lumoth':
      return {
        back: (
          <>
            <path
              className="f-wing-l"
              d="M30 56 Q-4 20 4 56 Q8 78 30 66 Z"
              fill={l.accent}
              opacity="0.85"
            />
            <path
              className="f-wing-r"
              d="M70 56 Q104 20 96 56 Q92 78 70 66 Z"
              fill={l.accent}
              opacity="0.85"
            />
            <g fill="#ffe27a">
              <circle cx="14" cy="46" r="2.5" />
              <circle cx="86" cy="46" r="2.5" />
              <circle cx="18" cy="62" r="1.8" />
              <circle cx="82" cy="62" r="1.8" />
            </g>
          </>
        ),
        front: (
          <path
            d="M44 38 Q38 22 30 22 M56 38 Q62 22 70 22"
            stroke={l.accent}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        ),
      };
    case 'coralyth':
      return {
        front: (
          <g
            stroke={l.accent}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M50 30 L50 8 M50 18 L42 10 M50 22 L60 12" />
            <path d="M40 38 L32 24 M36 31 L28 30" />
            <path d="M60 38 L68 24 M64 31 L72 30" />
          </g>
        ),
      };
    case 'pyrelisk':
      return {
        back: (
          <>
            <path d="M68 76 Q92 78 94 58 Q86 66 72 66 Z" fill={l.body} />
            <path
              className="f-flame"
              d="M94 58 Q102 44 92 36 Q94 48 88 52 Z"
              fill={l.accent}
            />
            <g fill={l.accent}>
              <path d="M34 34 L38 22 L44 32 Z" />
              <path d="M46 30 L50 16 L54 30 Z" />
              <path d="M56 32 L62 22 L66 34 Z" />
            </g>
          </>
        ),
        front: (
          <path
            d="M36 62 L40 70 M64 62 L60 70"
            stroke={l.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ),
      };
    default:
      return {};
  }
};

type Parts = { back?: ReactNode; front?: ReactNode };

/** Evolved forms reuse their base drawing with deeper colours and extra parts on top. */
const EVO: Record<string, { look: Partial<Look>; extra: (l: Look) => Parts }> =
  {
    blazevale: {
      look: { body: '#e8501f', accent: '#ffb300' },
      extra: (l) => ({
        front: (
          <g className="f-flame" fill={l.accent}>
            <path d="M38 38 Q34 26 40 18 Q42 28 46 30 Z" />
            <path d="M50 36 Q44 20 50 8 Q56 20 54 36 Z" />
            <path d="M62 38 Q66 26 60 18 Q58 28 54 30 Z" />
          </g>
        ),
      }),
    },
    lanternox: {
      look: { body: '#e8cf9f', accent: '#ff6a1a' },
      extra: () => ({
        back: (
          <path
            d="M30 30 Q50 -2 70 30"
            stroke="#4a3b2a"
            strokeWidth="3"
            fill="none"
          />
        ),
        front: (
          <path
            d="M26 60 L18 66 M74 60 L82 66"
            stroke="#4a3b2a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ),
      }),
    },
    mossgrove: {
      look: { body: '#3f9e45', accent: '#1f6b2a' },
      extra: () => ({
        front: (
          <g className="f-sway">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse
                key={r}
                cx="50"
                cy="14"
                rx="4"
                ry="7"
                fill="#ff8fb5"
                transform={`rotate(${r} 50 20)`}
              />
            ))}
            <circle cx="50" cy="20" r="3.5" fill="#ffd23d" />
          </g>
        ),
        back: (
          <>
            <path d="M20 60 Q4 52 8 40 Q18 48 22 56 Z" fill="#8ad66a" />
            <path d="M80 60 Q96 52 92 40 Q82 48 78 56 Z" fill="#8ad66a" />
          </>
        ),
      }),
    },
    briarback: {
      look: { body: '#2f7f52', accent: '#164d32' },
      extra: () => ({
        back: (
          <g fill="#164d32">
            {[16, 30, 44, 58, 72].map((x) => (
              <path key={x} d={`M${x} 46 L${x + 6} 18 L${x + 12} 46 Z`} />
            ))}
          </g>
        ),
        front: (
          <g fill="#e2364a">
            <circle cx="27" cy="44" r="3" />
            <circle cx="51" cy="40" r="3" />
            <circle cx="75" cy="44" r="3" />
          </g>
        ),
      }),
    },
    bouldrum: {
      look: { body: '#7d8494', accent: '#4f5563' },
      extra: (l) => ({
        back: (
          <>
            <path d="M28 44 L16 18 L38 38 Z" fill={l.accent} />
            <path d="M72 44 L84 18 L62 38 Z" fill={l.accent} />
          </>
        ),
      }),
    },
    cragmaw: {
      look: { body: '#6f5f50', accent: '#463b32' },
      extra: (l) => ({
        back: (
          <path
            d="M20 50 L30 26 L40 42 L50 18 L60 42 L70 26 L80 50 Z"
            fill={l.accent}
          />
        ),
        front: (
          <path
            d="M42 78 L44 70 L46 78 M58 78 L56 70 L54 78"
            fill="#f4ecd8"
            stroke="#f4ecd8"
            strokeWidth="1.5"
          />
        ),
      }),
    },
    galefeather: {
      look: { body: '#c9d9ff', accent: '#5f8cff' },
      extra: (l) => ({
        back: (
          <>
            <path
              className="f-wing-l"
              d="M28 52 Q0 24 2 50 Q10 60 28 60 Z"
              fill={l.accent}
            />
            <path
              className="f-wing-r"
              d="M72 52 Q100 24 98 50 Q90 60 72 60 Z"
              fill={l.accent}
            />
          </>
        ),
        front: <path d="M44 36 Q46 20 54 16 Q52 26 56 34 Z" fill={l.accent} />,
      }),
    },
    cyclorn: {
      look: { body: '#6fd3cf', accent: '#1f938d' },
      extra: (l) => ({
        back: (
          <ellipse
            cx="50"
            cy="64"
            rx="44"
            ry="10"
            fill="none"
            stroke={l.accent}
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />
        ),
        front: (
          <g className="f-spin">
            <path
              d="M50 26 Q36 16 42 8 Q48 4 52 10"
              stroke={l.accent}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ),
      }),
    },
    tidesplash: {
      look: { body: '#2f86f0', accent: '#1452b0' },
      extra: () => ({
        front: (
          <path
            d="M30 40 Q40 22 50 30 Q56 14 70 24 Q64 26 64 34 Q56 28 50 38 Q42 30 30 40 Z"
            fill="#e8f6ff"
          />
        ),
      }),
    },
    bubblemaw: {
      look: { body: '#3f5fe8', accent: '#ff6fa0' },
      extra: (l) => ({
        back: <path d="M34 40 Q40 10 50 22 Q60 6 66 40 Z" fill={l.accent} />,
        front: (
          <g fill="none" stroke="#dbe4ff" strokeWidth="1.5">
            <circle className="f-bubble" cx="14" cy="48" r="5" />
            <circle className="f-bubble" cx="86" cy="42" r="4" />
            <circle cx="20" cy="34" r="3" />
          </g>
        ),
      }),
    },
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
  const base = EVOLVED_FROM[sp] ?? sp;
  const evo = EVO[sp];
  const l = { ...(LOOKS[base] ?? LOOKS.cindrel!), ...evo?.look };
  const f = features(base, l);
  const x = evo?.extra(l) ?? {};
  const eyeY = l.shape === 'tall' ? 54 : 60;
  return (
    <div
      className={`critter a-${anim} ${flip ? 'flip' : ''} ${gleam ? 'gleam' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <ellipse className="c-shadow" cx="50" cy="92" rx="26" ry="4.5" />
        <g className="c-body">
          {x.back}
          {f.back}
          <path
            d={bodyPath(l.shape)}
            fill={l.body}
            stroke="rgb(0 0 0 / 0.12)"
            strokeWidth="1.5"
          />
          <ellipse cx="54" cy="74" rx="17" ry="10" fill={l.belly} />
          {f.front}
          {x.front}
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
