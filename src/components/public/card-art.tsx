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

/** Tiny deterministic PRNG for multi-point motifs. Same seed, same art. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

function OrbitArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const r1 = 28 + (pick % 3) * 4;
  const r2 = 54 + (pick % 2) * 6;
  const sats = [0, 1, 2].map((i) => {
    const deg = (pick * 37 + i * 137) % 360;
    const rad = (deg * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * r2, y: cy + Math.sin(rad) * r2 * 0.8 };
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={r1} fill="none" stroke={SPOKE} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={r2} fill="none" stroke={WARM} strokeWidth="1.5" opacity="0.85" />
      {sats.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r="3.5" fill={i === 0 ? WARM : NODE} opacity="0.9" />
      ))}
      <circle cx={cx} cy={cy} r="4" fill={WARM} />
    </g>
  );
}

function GridArt({ pick }: { pick: number }) {
  const cols = 5;
  const rows = 3;
  const pts: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jx = ((pick >> (c + r * 2)) & 1) * 6 - 3;
      const jy = ((pick >> (c * 2 + r)) & 1) * 6 - 3;
      pts.push({ x: 100 + c * 30 + jx, y: 60 + r * 30 + jy });
    }
  }
  const at = (c: number, r: number) => pts[r * cols + c];
  const links: [number, number, number, number][] = [
    [0, 1, 1, 1],
    [1, 1, 2, 0],
    [2, 0, 3, 1],
    [1, 1, 2, 2],
    [2, 2, 4, 2],
    [3, 1, 3, 2],
  ];
  const warmIdx = pick % pts.length;
  return (
    <g>
      {links.map(([c1, r1, c2, r2], i) => (
        <line
          key={i}
          x1={at(c1, r1).x}
          y1={at(c1, r1).y}
          x2={at(c2, r2).x}
          y2={at(c2, r2).y}
          stroke={SPOKE}
          strokeWidth="1.5"
        />
      ))}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill={i === warmIdx ? WARM : NODE} opacity="0.9" />
      ))}
    </g>
  );
}

function WaveArt({ pick }: { pick: number }) {
  const waves = [0, 1, 2].map((w) => {
    const amp = 12 + ((pick >> (w * 2)) % 3) * 6;
    const phase = ((pick >> (w * 3 + 1)) % 8) * 0.5;
    const pts: string[] = [];
    for (let x = 60; x <= 260; x += 10) {
      const y = 90 + amp * Math.sin((x / 34 + phase) * Math.PI);
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  });
  const colors = [NODE, WARM, SPOKE];
  return (
    <g fill="none" strokeWidth="1.5">
      {waves.map((pts, i) => (
        <polyline
          key={i}
          points={pts}
          stroke={colors[i]}
          opacity={i === 1 ? '0.9' : '0.6'}
          strokeLinecap="round"
        />
      ))}
      <circle cx={60 + (pick % 5) * 40} cy={90} r="3.5" fill={WARM} stroke="none" />
    </g>
  );
}

function BarsArt({ pick }: { pick: number }) {
  const base = 130;
  const bars = [0, 1, 2, 3, 4].map((i) => 20 + ((pick >> (i * 3)) % 5) * 12);
  const tops = bars.map((h, i) => ({ x: 108 + i * 28, y: base - h }));
  return (
    <g>
      <line x1={88} y1={base} x2={232} y2={base} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={88} y1={base} x2={88} y2={56} stroke={SPOKE} strokeWidth="1.5" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={100 + i * 28}
          y={base - h}
          width={16}
          height={h}
          rx="3"
          fill="none"
          stroke={i === pick % 5 ? WARM : NODE}
          strokeWidth="1.5"
          opacity="0.85"
        />
      ))}
      <polyline
        points={tops.map((t) => `${t.x},${t.y}`).join(' ')}
        fill="none"
        stroke={WARM}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx={tops[4].x} cy={tops[4].y} r="3.5" fill={WARM} />
    </g>
  );
}

function HexArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const R = 50 + (pick % 2) * 6;
  const hex = (r: number) =>
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const rad = ((i * 60 + (pick % 30)) * Math.PI) / 180;
        return `${(cx + Math.cos(rad) * r).toFixed(1)},${(cy + Math.sin(rad) * r).toFixed(1)}`;
      })
      .join(' ');
  return (
    <g fill="none" strokeWidth="1.5">
      <polygon points={hex(R)} stroke={WARM} opacity="0.9" />
      <polygon points={hex(R * 0.55)} stroke={NODE} opacity="0.8" />
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(((pick % 30) * Math.PI) / 180) * R}
        y2={cy + Math.sin(((pick % 30) * Math.PI) / 180) * R}
        stroke={SPOKE}
      />
      <circle cx={cx} cy={cy} r="4" fill={WARM} stroke="none" />
    </g>
  );
}

function DiamondsArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const wobble = (pick % 2) * 4;
  const ds = [56 + wobble, 40 + wobble, 24 + wobble];
  const strokes = [WARM, SPOKE, NODE];
  return (
    <g fill="none" strokeWidth="1.5">
      {ds.map((d, i) => (
        <polygon
          key={i}
          points={`${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`}
          stroke={strokes[i]}
          opacity="0.85"
        />
      ))}
      <circle cx={cx} cy={cy} r="3.5" fill={NODE} stroke="none" />
    </g>
  );
}

function CompassArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const deg = (pick * 53) % 360;
  const rad = (deg * Math.PI) / 180;
  const px = cx + Math.cos(rad) * 17;
  const py = cy + Math.sin(rad) * 17;
  return (
    <g>
      <line x1={100} y1={cy} x2={220} y2={cy} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={cx} y1={32} x2={cx} y2={148} stroke={SPOKE} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r={22} fill="none" stroke={NODE} strokeWidth="1.5" opacity="0.8" />
      <polygon
        points={`${px},${py} ${cx - Math.cos(rad) * 6 - Math.sin(rad) * 4},${cy - Math.sin(rad) * 6 + Math.cos(rad) * 4} ${cx - Math.cos(rad) * 6 + Math.sin(rad) * 4},${cy - Math.sin(rad) * 6 - Math.cos(rad) * 4}`}
        fill={WARM}
      />
      <circle cx={100} cy={cy} r="3" fill={NODE} />
      <circle cx={220} cy={cy} r="3" fill={NODE} />
      <circle cx={cx} cy={32} r="3" fill={NODE} />
      <circle cx={cx} cy={148} r="3" fill={NODE} />
    </g>
  );
}

function BranchArt({ pick }: { pick: number }) {
  const x1 = 132;
  const x2 = 188;
  const y1 = 108 + (pick % 2) * 12;
  return (
    <g>
      <line x1={x1} y1={36} x2={x1} y2={144} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={x2} y1={36} x2={x2} y2={144} stroke={SPOKE} strokeWidth="1.5" />
      <line x1={x1} y1={y1} x2={x2} y2={y1 + 14} stroke={SPOKE} strokeWidth="1.5" />
      <circle cx={x1} cy={52} r="3.5" fill={NODE} />
      <circle cx={x1} cy={y1} r="3.5" fill={NODE} />
      <circle cx={x2} cy={66} r="3.5" fill={NODE} />
      <circle cx={x2} cy={y1 + 14} r="4" fill={WARM} />
      <circle cx={x2} cy={132} r="3.5" fill={NODE} />
    </g>
  );
}

function RadarArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const sweep = ((pick * 47) % 360) * (Math.PI / 180);
  const blip = (ring: number, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * ring, y: cy + Math.sin(rad) * ring };
  };
  const b1 = blip(30, (pick * 13) % 360);
  const b2 = blip(53, (pick * 29 + 140) % 360);
  return (
    <g>
      <circle cx={cx} cy={cy} r={30} fill="none" stroke={NODE} strokeWidth="1.5" opacity="0.7" />
      <circle cx={cx} cy={cy} r={53} fill="none" stroke={WARM} strokeWidth="1.5" opacity="0.85" />
      <line
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(sweep) * 53}
        y2={cy + Math.sin(sweep) * 53}
        stroke={WARM}
        strokeWidth="1.5"
        opacity="0.9"
      />
      <circle cx={b1.x} cy={b1.y} r="3.5" fill={NODE} />
      <circle cx={b2.x} cy={b2.y} r="3.5" fill={NODE} />
      <circle cx={cx} cy={cy} r="4" fill={WARM} />
    </g>
  );
}

function CircuitArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const pads = [
    { x: 100 + (pick % 2) * 8, y: 50 },
    { x: 220 - ((pick >> 1) % 2) * 8, y: 50 },
    { x: 100 + ((pick >> 2) % 2) * 8, y: 130 },
    { x: 220 - ((pick >> 3) % 2) * 8, y: 130 },
  ];
  return (
    <g fill="none">
      {pads.map((p, i) => (
        <g key={i}>
          <polyline
            points={`${cx},${cy} ${p.x},${cy} ${p.x},${p.y}`}
            stroke={SPOKE}
            strokeWidth="1.5"
          />
          <rect
            x={p.x - 4}
            y={p.y - 4}
            width={8}
            height={8}
            rx="1.5"
            stroke={NODE}
            strokeWidth="1.5"
          />
        </g>
      ))}
      <circle cx={cx} cy={cy} r="4" fill={WARM} stroke="none" />
    </g>
  );
}

function TriangleArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const grow = (pick % 2) * 4;
  const strokes = [WARM, NODE, SPOKE];
  return (
    <g fill="none" strokeWidth="1.5">
      {[0, 1, 2].map((k) => {
        const s = 60 - k * 16 + grow;
        const apexY = cy - s * 0.9;
        const baseY = cy + s * 0.6;
        const half = s * 0.85;
        return (
          <polygon
            key={k}
            points={`${cx},${apexY.toFixed(1)} ${cx + half},${baseY.toFixed(1)} ${cx - half},${baseY.toFixed(1)}`}
            stroke={strokes[k]}
            opacity="0.85"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="3.5" fill={WARM} stroke="none" />
    </g>
  );
}

function PetalsArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const tilt = (pick % 3) * 12;
  return (
    <g fill="none">
      <circle cx={cx} cy={cy} r={44} stroke={SPOKE} strokeWidth="1.5" opacity="0.6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy}
          rx={10}
          ry={30}
          stroke={NODE}
          strokeWidth="1.5"
          opacity="0.75"
          transform={`rotate(${i * 60 + tilt} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r="4" fill={WARM} stroke="none" />
    </g>
  );
}

function SpiralArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 90;
  const turns = 3;
  const steps = 64;
  const maxR = 44 + (pick % 3) * 4;
  const rot = ((pick >> 2) % 6) * 0.35;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * turns * Math.PI * 2 + rot;
    const r = 4 + (i / steps) * maxR;
    pts.push(`${(cx + Math.cos(t) * r).toFixed(1)},${(cy + Math.sin(t) * r * 0.85).toFixed(1)}`);
  }
  const end = pts[pts.length - 1].split(',').map(Number);
  return (
    <g fill="none">
      <polyline points={pts.join(' ')} stroke={WARM} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="3" fill={NODE} stroke="none" />
      <circle cx={end[0]} cy={end[1]} r="3.5" fill={NODE} stroke="none" />
    </g>
  );
}

function ConstellationArt({ pick }: { pick: number }) {
  const rand = mulberry32(pick);
  const pts = Array.from({ length: 7 }, () => ({
    x: 80 + rand() * 160,
    y: 40 + rand() * 100,
  }));
  const star = pick % pts.length;
  return (
    <g>
      {pts.slice(0, -1).map((p, i) => (
        <line
          key={i}
          x1={p.x}
          y1={p.y}
          x2={pts[i + 1].x}
          y2={pts[i + 1].y}
          stroke={SPOKE}
          strokeWidth="1.5"
        />
      ))}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === star ? 4 : 3}
          fill={i === star ? WARM : NODE}
          opacity="0.9"
        />
      ))}
    </g>
  );
}

function GaugeArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 125;
  const r = 60;
  const needleDeg = 150 - (pick % 5) * 30;
  const needleRad = (needleDeg * Math.PI) / 180;
  const nx = cx + Math.cos(needleRad) * 44;
  const ny = cy - Math.sin(needleRad) * 44;
  return (
    <g>
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke={WARM}
        strokeWidth="1.5"
        opacity="0.9"
      />
      {[180, 150, 120, 90, 60, 30].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={cx + Math.cos(rad) * (r - 8)}
            y1={cy - Math.sin(rad) * (r - 8)}
            x2={cx + Math.cos(rad) * r}
            y2={cy - Math.sin(rad) * r}
            stroke={SPOKE}
            strokeWidth="1.5"
          />
        );
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={WARM} strokeWidth="2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4.5" fill={WARM} />
    </g>
  );
}

function CubeArt({ pick }: { pick: number }) {
  const cx = 160;
  const cy = 92;
  const grow = (pick % 3) * 3;
  const hw = 36 + grow;
  const top = 21 + grow * 0.6;
  const mid = 21;
  const drop = 42;
  const T = { x: cx, y: cy - top - mid };
  const R = { x: cx + hw, y: cy - mid };
  const C = { x: cx, y: cy };
  const L = { x: cx - hw, y: cy - mid };
  const Rb = { x: R.x, y: R.y + drop };
  const Cb = { x: C.x, y: C.y + drop };
  const Lb = { x: L.x, y: L.y + drop };
  return (
    <g fill="none" strokeWidth="1.5">
      <polygon
        points={`${T.x},${T.y} ${R.x},${R.y} ${C.x},${C.y} ${L.x},${L.y}`}
        stroke={WARM}
        opacity="0.9"
      />
      <line x1={R.x} y1={R.y} x2={Rb.x} y2={Rb.y} stroke={SPOKE} />
      <line x1={C.x} y1={C.y} x2={Cb.x} y2={Cb.y} stroke={SPOKE} />
      <line x1={L.x} y1={L.y} x2={Lb.x} y2={Lb.y} stroke={SPOKE} />
      <polyline
        points={`${Rb.x},${Rb.y} ${Cb.x},${Cb.y} ${Lb.x},${Lb.y}`}
        stroke={NODE}
        opacity="0.85"
      />
      {[T, R, L].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill={NODE} stroke="none" />
      ))}
    </g>
  );
}

export const MOTIFS = [
  HubArt,
  TerminalArt,
  PipelineArt,
  LayersArt,
  OrbitArt,
  GridArt,
  WaveArt,
  BarsArt,
  HexArt,
  DiamondsArt,
  CompassArt,
  BranchArt,
  RadarArt,
  CircuitArt,
  TriangleArt,
  PetalsArt,
  SpiralArt,
  ConstellationArt,
  GaugeArt,
  CubeArt,
];

export function CardArt({ seed, className }: { seed: string; className?: string }) {
  const pick = hashSeed(seed || 'untitled');
  const Motif = MOTIFS[pick % MOTIFS.length];
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid meet"
      className={className ?? 'h-[190px] w-full'}
      aria-hidden
      focusable="false"
    >
      <Motif pick={pick} />
    </svg>
  );
}
