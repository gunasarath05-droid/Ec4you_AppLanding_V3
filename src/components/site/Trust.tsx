'use client';
import type {CSSProperties} from 'react';
import {clients} from '@/brand';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';

/**
 * "Trusted by": EC4YOU at the centre, the clients around it on three
 * half-circle rings (3 · 5 · 6), each logo on a white pill. The rings carry a
 * few small dots that slowly orbit; the pills pop in ring by ring and then
 * float gently.
 *
 * The stage is drawn in a fixed 1120 × 600 space and placed in percentages, so
 * it scales down on tablets. Phones get the centre and rings on top and the
 * pills in two columns below (a half-circle that small would make them unreadable).
 */

const W = 1120, H = 600;
/** The rings' centre: bottom middle of the stage. */
const CX = W / 2, CY = 548;
/**
 * Ring radii, and the angles (degrees from straight up) of the logos on each:
 * searched so that every 160 × 58 pill keeps ~30 units clear of the others and the centre.
 */
const RINGS = [
  {r: 205, at: [-68, 0, 68]},
  {r: 360, at: [-62, -32, 0, 32, 62]},
  {r: 470, at: [-82, -54, -14, 14, 54, 82]},
];
/** Decorative dots on the rings: [ring, angle]. */
const DOTS: [number, number][] = [[0, -78], [0, 70], [1, -54], [1, 18], [1, 88], [2, -35], [2, 35], [2, -96]];

const SLOTS = RINGS.flatMap(({r, at}, ring) => at.map((deg) => {
  const a = (deg * Math.PI) / 180;
  return {ring, x: CX + r * Math.sin(a), y: CY - r * Math.cos(a)};
}));

/**
 * Optical sizing: a square mark at the same height as a wide wordmark looks far
 * bigger, so each logo's height shrinks with (width/height)^0.4.
 */
const logoH = (w: number, h: number) => Math.round(Math.min(58, Math.max(26, 72 / Math.pow(w / h, 0.4))));
/**
 * Phone lattice: diamonds on a 6-column grid, each spanning 2 × 2 cells; rows
 * alternate 3 and 2 diamonds and overlap by half, so they interlock. Slot 6
 * (the middle of the third row) holds EC4YOU; the clients fill the rest in order.
 */
const DM = (() => {
  const out: {col: number; row: number; client: number}[] = [];
  let next = 0;
  for (let r = 0; out.length < 15; r++) {
    const cols = r % 2 ? [2, 4] : [1, 3, 5];
    for (const col of cols) {
      const core = out.length === 6;
      out.push({col, row: r + 1, client: core ? -1 : next++});
    }
  }
  return out;
})();

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

function Pill({file, name, w, h}: {file: string; name: string; w: number; h: number}) {
  return (
    <span className="orb__pill" style={{'--lh': `${logoH(w, h)}px`} as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP logos */}
      <img src={`/clients/${file}.webp`} alt={name} width={w} height={h} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

function Rings({className}: {className: string}) {
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <circle cx={CX} cy={CY} r={RINGS[0].r - 70} className="orb__disc" />
      {RINGS.map(({r}) => <circle key={r} cx={CX} cy={CY} r={r} className="orb__ring" />)}
      {/* Each ring's dots turn slowly about the centre. */}
      {RINGS.map(({r}, ring) => (
        <g key={ring} className="orb__spin" style={{'--dur': `${90 + ring * 30}s`, '--dir': ring % 2 ? 'reverse' : 'normal'} as CSSProperties}>
          {DOTS.filter(([k]) => k === ring).map(([, deg]) => {
            const a = (deg * Math.PI) / 180;
            return <circle key={deg} cx={CX + r * Math.sin(a)} cy={CY - r * Math.cos(a)} r="5" className="orb__dot" />;
          })}
        </g>
      ))}
    </svg>
  );
}

export function Trust() {
  const ref = useReveals<HTMLElement>();
  const trust = useI18n().t.trust;
  const items = clients.slice(0, SLOTS.length);

  const centre = (
    <span className="orb__core" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
      <img src="/brand/ec4you-icon.png" alt="" width={64} height={64} />
    </span>
  );

  return (
    <section id="clients" ref={ref} className="logos" aria-labelledby="logos-title">
      <div className="wrap logos__head" data-reveal>
        <span className="eyebrow">{trust.eyebrow}</span>
        {/* Visually hidden: kept only as the section's accessible name. */}
        <h2 id="logos-title" className="sr-only">{trust.heading}</h2>
      </div>

      {/* Tablets and up: the half-circle stage. */}
      <div className="wrap">
        <div className="orb" dir="ltr">
          <Rings className="orb__svg" />
          <div className="orb__centre" style={{left: pct(CX, W), top: pct(CY - 46, H)}}>{centre}</div>
          <ul className="orb__list" aria-label={trust.aria}>
            {items.map(([file, name, w, h], i) => {
              const s = SLOTS[i];
              return (
                <li key={file} className="orb__item" data-reveal="scale" style={{left: pct(s.x, W), top: pct(s.y, H), transitionDelay: `${s.ring * 160 + i * 40}ms`, '--i': i} as CSSProperties}>
                  <Pill file={file} name={name} w={w} h={h} />
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Phones: a diamond lattice (rows of 3 · 2 · 3 · 2 · 3 · 2), EC4YOU in the middle. */}
      <div className="wrap">
        <ul className="dm" aria-label={trust.aria} dir="ltr">
          {DM.map(({col, row, client}) => {
            const pos = {gridColumn: `${col} / span 2`, gridRow: `${row} / span 2`, transitionDelay: `${row * 70}ms`};
            if (client < 0) {
              return (
                <li key="core" className="dm__cell dm__cell--core" aria-hidden="true" data-reveal="scale" style={pos}>
                  <span className="dm__tile" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
                  <img src="/brand/ec4you-icon.png" alt="" width={64} height={64} />
                </li>
              );
            }
            const [file, name, w, h] = clients[client];
            return (
              <li key={file} className="dm__cell" data-reveal="scale" style={{...pos, '--ar': (w / h).toFixed(2)} as CSSProperties}>
                <span className="dm__tile" />
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP logos */}
                <img src={`/clients/${file}.webp`} alt={name} width={w} height={h} loading="lazy" decoding="async" draggable={false} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
