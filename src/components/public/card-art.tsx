/**
 * Deterministic decorative line-art for editor-style cards.
 * The motif is picked from a slug hash so each card keeps a stable
 * illustration without storing artwork. Pure decoration — aria-hidden.
 */
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const NODE = '#6fc7bd';
const WARM = '#e0a458';
const SPOKE = '#2c3648';

function HubArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const r = 34 + (pick % 3) * 5;
  const angles = [20, 75, 140, 205, 250, 320].map((a) => a + (pick % 17));
  return (
    <g>
      {angles.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const len = 62 + ((pick >> (i * 2)) % 3) * 9;
        const x = cx + Math.cos(rad) * len;
        const y = cy + Math.sin(rad) * len * 0.62;
        return (
          <g key={deg}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={SPOKE} strokeWidth="1.5" />
            <circle cx={x} cy={y} r="3.5" fill={NODE} opacity="0.9" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={WARM} strokeWidth="1.5" opacity="0.85" />
      <circle cx={cx} cy={cy} r="4" fill={WARM} />
    </g>
  );
}

function TerminalArt({ pick }: { pick: number }) {
  const w = 118 + (pick % 3) * 10;
  const x = 160 - w / 2;
  const y = 58;
  const h = 64;
  const lines = [0, 1, 2].map((i) => 34 + ((pick >> (i * 3)) % 3) * 16);
  return (
    <g>
      <line x1={x - 52} y1={y + 8} x2={x} y2={y + h / 2} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={x + w} y1={y + h / 2} x2={x + w + 52} y2={y - 6} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={x - 44} y1={y + h + 4} x2={x + 8} y2={y + h / 2} stroke={SPOKE} strokeWidth="1.5" />
      <line
        x1={x + w - 8}
        y1={y + h / 2}
        x2={x + w + 44}
        y2={y + h + 10}
        stroke={SPOKE}
        strokeWidth="1.5"
      />
      <circle cx={x - 52} cy={y + 8} r="3.5" fill={NODE} />
      <circle cx={x + w + 52} cy={y - 6} r="3.5" fill={NODE} />
      <circle cx={x - 44} cy={y + h + 4} r="3.5" fill={NODE} />
      <circle cx={x + w + 44} cy={y + h + 10} r="3.5" fill={NODE} />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="7"
        fill="none"
        stroke={WARM}
        strokeWidth="1.5"
        opacity="0.9"
      />
      {lines.map((len, i) => (
        <line
          key={i}
          x1={x + 20}
          y1={y + 22 + i * 13}
          x2={x + 20 + len}
          y2={y + 22 + i * 13}
          stroke={WARM}
          strokeWidth="2"
          strokeLinecap="round"
          opacity={i === 0 ? '0.9' : '0.55'}
        />
      ))}
    </g>
  );
}

function PipelineArt({ pick }: { pick: number }) {
  const gap = 46 + (pick % 3) * 8;
  const w = 52;
  const h = 56;
  const x1 = 160 - gap - w;
  const y = 90 - h / 2;
  const x2 = 160 + gap;
  return (
    <g>
      <rect
        x={x1}
        y={y}
        width={w}
        height={h}
        rx="7"
        fill="none"
        stroke={NODE}
        strokeWidth="1.5"
        opacity="0.8"
      />
      <rect
        x={x2}
        y={y}
        width={w}
        height={h}
        rx="7"
        fill="none"
        stroke={WARM}
        strokeWidth="1.5"
        opacity="0.9"
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line
            x1={x1 + 13}
            y1={y + 17 + i * 11}
            x2={x1 + 13 + 18 + ((pick >> i) % 2) * 8}
            y2={y + 17 + i * 11}
            stroke={NODE}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <line
            x1={x2 + 13}
            y1={y + 17 + i * 11}
            x2={x2 + 13 + 18 + ((pick >> (i + 3)) % 2) * 8}
            y2={y + 17 + i * 11}
            stroke={WARM}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      ))}
      <line x1={x1 + w} y1={90} x2={x2} y2={90} stroke={SPOKE} strokeWidth="1.5" />
      <circle cx={160} cy={90} r="4" fill={WARM} />
    </g>
  );
}

function LayersArt({ pick }: { pick: number }) {
  const w = 120;
  const offsets = [0, 1, 2].map((i) => (pick >> (i * 2)) % 3);
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={160 - w / 2 + (i - 1) * 10}
          y={52 + i * 24 + offsets[i] * 2}
          width={w}
          height={26}
          rx="6"
          fill="none"
          stroke={i === 1 ? WARM : SPOKE}
          strokeWidth="1.5"
          opacity={i === 1 ? '0.9' : '1'}
        />
      ))}
      <circle cx={160 - w / 2 - 30} cy={64} r="3.5" fill={NODE} />
      <circle cx={160 + w / 2 + 30} cy={116} r="3.5" fill={NODE} />
      <line
        x1={160 - w / 2 - 30}
        y1={64}
        x2={160 - w / 2 + 4}
        y2={66}
        stroke={SPOKE}
        strokeWidth="1.5"
      />
      <line
        x1={160 + w / 2 - 4}
        y1={114}
        x2={160 + w / 2 + 30}
        y2={116}
        stroke={SPOKE}
        strokeWidth="1.5"
      />
    </g>
  );
}

export function CardArt({ seed, className }: { seed: string; className?: string }) {
  const pick = hashSeed(seed || 'untitled');
  const motif = pick % 4;
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid meet"
      className={className ?? 'h-[190px] w-full'}
      aria-hidden
      focusable="false"
    >
      {motif === 0 && <HubArt pick={pick} />}
      {motif === 1 && <TerminalArt pick={pick} />}
      {motif === 2 && <PipelineArt pick={pick} />}
      {motif === 3 && <LayersArt pick={pick} />}
    </svg>
  );
}
