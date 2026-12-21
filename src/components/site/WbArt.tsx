import type {CSSProperties} from 'react';

/**
 * Line-art app pieces for the What we build background: white cards with a
 * thin ink outline, a flat offset shadow, light grey content and one orange
 * accent each. Drawn as inline SVG so they stay crisp at any size and weigh
 * almost nothing. Placement and motion live in globals.css (.wbx): they pop in
 * one by one, float, and lean toward the pointer by their depth.
 */

const INK = '#17181c';
const SHADE = '#e9e9ec';
const GREY = '#e4e4e8';
const BRAND = '#ff6633';

/** Outline style shared by every card's front face and its offset shadow. */
const line = {stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

function Chart() {
  return (
    <svg viewBox="0 0 220 150">
      <rect x="14" y="20" width="196" height="120" rx="12" fill={SHADE} {...line} />
      <rect x="6" y="10" width="196" height="120" rx="12" fill="#fff" {...line} />
      <path d="M6 34h196" {...line} />
      <circle cx="21" cy="22" r="3.5" fill={BRAND} />
      <rect x="28" y="86" width="13" height="30" rx="2" fill={GREY} />
      <rect x="49" y="74" width="13" height="42" rx="2" fill={GREY} />
      <rect x="70" y="62" width="13" height="54" rx="2" fill={GREY} />
      <rect className="wbx__grow" x="91" y="48" width="13" height="68" rx="2" fill={BRAND} />
      <rect x="112" y="70" width="13" height="46" rx="2" fill={GREY} />
      <circle cx="168" cy="62" r="11" fill="#fff" {...line} />
      <circle cx="168" cy="94" r="11" fill="#ffe4d9" {...line} stroke={BRAND} />
    </svg>
  );
}

function Phone() {
  return (
    <svg viewBox="0 0 130 232">
      <rect x="14" y="14" width="110" height="212" rx="20" fill={SHADE} {...line} />
      <rect x="6" y="6" width="110" height="212" rx="20" fill="#fff" {...line} />
      <rect x="45" y="16" width="32" height="7" rx="3.5" fill={INK} />
      <rect x="18" y="34" width="86" height="62" rx="8" fill="#f2f2f4" />
      <path d="M24 90l20-24 14 14 10-10 30 20z" fill={GREY} />
      <circle cx="90" cy="48" r="6" fill={BRAND} />
      <rect x="18" y="110" width="78" height="8" rx="4" fill={GREY} />
      <rect x="18" y="126" width="60" height="8" rx="4" fill={GREY} />
      <rect x="18" y="142" width="70" height="8" rx="4" fill={GREY} />
      <rect x="18" y="178" width="86" height="24" rx="12" fill={BRAND} />
    </svg>
  );
}

function Chat() {
  const bubble = 'M20 8h96a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14H50l-20 16V72H20A14 14 0 0 1 6 58V22A14 14 0 0 1 20 8z';
  return (
    <svg viewBox="0 0 144 100">
      <path d={bubble} transform="translate(7 7)" fill={SHADE} {...line} />
      <path d={bubble} fill="#fff" {...line} />
      <circle className="wbx__dot" cx="44" cy="40" r="6" fill={GREY} />
      <circle className="wbx__dot" cx="68" cy="40" r="6" fill={BRAND} />
      <circle className="wbx__dot" cx="92" cy="40" r="6" fill={GREY} />
    </svg>
  );
}

function Calendar() {
  const cells = [0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => [c, r]));
  return (
    <svg viewBox="0 0 160 152">
      <rect x="14" y="24" width="140" height="122" rx="14" fill={SHADE} {...line} />
      <rect x="6" y="16" width="140" height="122" rx="14" fill="#fff" {...line} />
      <path d="M6 44h140" {...line} />
      <rect x="38" y="6" width="7" height="22" rx="3.5" fill={INK} />
      <rect x="107" y="6" width="7" height="22" rx="3.5" fill={INK} />
      {cells.map(([c, r]) => (
        <rect key={`${c}${r}`} x={22 + c * 28} y={58 + r * 24} width="18" height="14" rx="3" fill={c === 2 && r === 1 ? BRAND : GREY} />
      ))}
    </svg>
  );
}

function Toggle() {
  return (
    <svg viewBox="0 0 124 66">
      <rect x="13" y="13" width="104" height="48" rx="24" fill={SHADE} {...line} />
      <rect x="6" y="6" width="104" height="48" rx="24" fill="#fff" {...line} />
      <circle className="wbx__knob" cx="82" cy="30" r="15" fill={BRAND} {...line} />
    </svg>
  );
}

function Pie() {
  return (
    <svg viewBox="0 0 124 124">
      <rect x="14" y="14" width="104" height="104" rx="20" fill={SHADE} {...line} />
      <rect x="6" y="6" width="104" height="104" rx="20" fill="#fff" {...line} />
      <circle cx="58" cy="60" r="28" fill={GREY} />
      <path d="M62 54V24a30 30 0 0 1 30 30z" fill={BRAND} {...line} />
    </svg>
  );
}

function Code() {
  return (
    <svg viewBox="0 0 184 134">
      <rect x="14" y="16" width="164" height="112" rx="12" fill={SHADE} {...line} />
      <rect x="6" y="8" width="164" height="112" rx="12" fill="#fff" {...line} />
      <path d="M6 32h164" {...line} />
      <circle cx="20" cy="20" r="3.5" fill={BRAND} />
      <circle cx="32" cy="20" r="3.5" fill={GREY} />
      <circle cx="44" cy="20" r="3.5" fill={GREY} />
      <path d="M66 62L50 76l16 14M110 62l16 14-16 14" fill="none" {...line} strokeWidth={3} />
      <path d="M96 56l-16 42" fill="none" {...line} stroke={BRAND} strokeWidth={3} />
    </svg>
  );
}

function Spark() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M12 2v20M2 12h20" fill="none" stroke={BRAND} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}

/** `d` is each piece's depth: how far (px) it follows the pointer. Nearer, bigger pieces move more. */
const PIECES = [
  {k: 'phone', C: Phone, d: 22},
  {k: 'chart', C: Chart, d: 16},
  {k: 'chat', C: Chat, d: 12},
  {k: 'cal', C: Calendar, d: 18},
  {k: 'toggle', C: Toggle, d: 10},
  {k: 'pie', C: Pie, d: 14},
  {k: 'code', C: Code, d: 20},
  {k: 'spark1', C: Spark, d: 30},
  {k: 'spark2', C: Spark, d: 30},
];

export function WbArt() {
  return (
    <>
      {PIECES.map(({k, C, d}, i) => (
        <span key={k} className={`wbx wbx--${k}`} style={{'--d': d, '--n': i} as CSSProperties}>
          <C />
        </span>
      ))}
    </>
  );
}
