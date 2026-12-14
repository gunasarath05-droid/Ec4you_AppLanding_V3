'use client';
import {useEffect, useRef, useState, type CSSProperties, type KeyboardEvent} from 'react';
import {fmt} from '@/i18n/config';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {Icon} from '../Icon';

/**
 * The plan as a Gantt chart of nine overlapping phases, drawn as an even
 * staircase: every bar has the same length and reads line · dot · line, and
 * each one starts right under the dot of the bar above it. The bars draw
 * themselves once when the chart scrolls into view; after that nothing moves
 * with the scroll. Hovering, focusing or tapping a phase (its row or its bar)
 * selects it: the bar turns orange, the marker slides to its
 * end and the caption below lists what that phase delivers.
 * One SVG, so labels and bars scale together at every width; phones get a
 * stepper with the same rows instead. The bars sit on a frosted-glass panel
 * (an HTML layer under the SVG, placed in viewBox percentages).
 */

const N = 9;
const X0 = 250, TOP = 12;
/** Space between each label's dash and the glass panel, in viewBox units. */
const GAP = 22;
const WEEK = Math.min(136, 886 / Math.max(1, N - 1));
const ROW = Math.min(74, 522 / N);
const wx = (w: number) => X0 + 40 + (w - 1) * WEEK;
/** Where the first bar starts and the last one ends. */
const XA = wx(0.7), XB = wx(9.3);
/** Half a bar. Bar i runs from unit i to unit i + 2 with its dot at unit i + 1, so N bars fill N + 1 units. */
const UNIT = (XB - XA) / (N + 1);
const barX = (i: number): [number, number] => [XA + i * UNIT, XA + (i + 2) * UNIT];
/** Space either side of a bar's dot, in viewBox units (the round caps eat into it). */
const DOT_GAP = 12;
/** Line · dot · line, the same for every bar. */
const DASH = `${(UNIT - DOT_GAP).toFixed(1)} ${DOT_GAP} 0.001 ${DOT_GAP} ${(UNIT - DOT_GAP).toFixed(1)} 2000`;
const BOTTOM = TOP + ROW * N;
const LEGEND = BOTTOM + 44;
const INK = '#0B0B0C', O = '#FF6633';
const VW = 1240, VH = LEGEND + 14;
/** The glass panel behind the bars: from just left of the bars to the right edge, over every row. */
const PLOT = {left: X0 - 2, top: TOP - 8, right: VW - 2, bottom: BOTTOM + 8};
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

export function Process() {
  const ref = useReveals<HTMLElement>();
  const plan = useI18n().t.plan;
  const PH = plan.phases;
  const [phase, setPhase] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const chart = useRef<HTMLDivElement>(null);

  // Draw the bars once, the first time the chart is mostly in view.
  useEffect(() => {
    const el = chart.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setDrawn(true); io.disconnect(); }
    }, {threshold: 0.35});
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (i: number) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': `${fmt(plan.phase, {n: i + 1})}: ${PH[i].title}`,
    'aria-pressed': i === phase,
    onPointerEnter: () => setPhase(i),
    onFocus: () => setPhase(i),
    onClick: () => setPhase(i),
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPhase(i); } },
  });

  const cur = PH[phase];
  const x2 = barX(phase)[1];

  return (
    <section id="process" ref={ref} className="sec proc" aria-labelledby="proc-title">
      <div className="wrap">
        <div className="head" data-reveal>
          <div>
            <span className="eyebrow">{plan.eyebrow}</span>
            <h2 className="h2" id="proc-title">{plan.heading[0]}<br />{plan.heading[1]}</h2>
          </div>
        </div>

        <div className={`gantt-box ${drawn ? 'is-drawn' : ''}`} ref={chart} dir="ltr" data-reveal>
          <span className="gantt-glass" aria-hidden="true" style={{left: pct(PLOT.left, VW), top: pct(PLOT.top, VH), width: pct(PLOT.right - PLOT.left, VW), height: pct(PLOT.bottom - PLOT.top, VH)}} />
          <svg viewBox={`0 0 ${VW} ${VH}`} role="group" aria-label={fmt(plan.chartLabel, {n: N, names: PH.map((p) => p.name).join(', ')})}>
            <defs>
              {PH.map((ph, i) => {
                const [from, to] = barX(i);
                return (
                  <clipPath key={ph.name} id={`bar${i}`}>
                    <rect className="g-clip" x={from - 4} y={TOP + ROW * i} width={to - from + 8} height={ROW} style={{'--d': `${i * 110}ms`} as CSSProperties} />
                  </clipPath>
                );
              })}
            </defs>
            {/* Selected row band */}
            <rect className="g-band" x={X0 + 6} y={TOP + ROW * phase + 4} width={1240 - X0 - 16} height={ROW - 8} rx="12" fill={O} fillOpacity=".08" />
            {/* Phase labels + bars */}
            {PH.map((ph, i) => {
              const y = TOP + ROW * i + ROW / 2;
              const now = i === phase;
              const [from, to] = barX(i);
              return (
                <g key={ph.name} {...pick(i)} className="g-row">
                  <rect x={0} y={TOP + ROW * i} width={1240} height={ROW} fill="transparent" />
                  {/* Same font as the legend; three dots lead from the name to its bar. */}
                  <text className="g-label" x={X0 - 34 - GAP} y={y + 6} textAnchor="end" fontFamily="var(--font-sans)" fontWeight={now ? 600 : 500} fill={now ? O : INK}>{ph.name}</text>
                  {[0, 1, 2].map((d) => <circle key={d} cx={X0 - 22 - GAP + d * 7} cy={y} r="2.2" fill={now ? O : INK} />)}
                  <line x1={from} x2={to} y1={y} y2={y} stroke={INK} strokeOpacity=".08" strokeWidth="4" strokeLinecap="round" />
                  <line clipPath={`url(#bar${i})`} x1={from} x2={to} y1={y} y2={y} stroke={now ? O : INK} strokeWidth={now ? 6 : 4} strokeLinecap="round" strokeDasharray={DASH} />
                </g>
              );
            })}
            {/* Marker at the end of the selected bar */}
            <g className="g-marker" style={{transform: `translate(${x2}px, ${TOP + ROW * phase + ROW / 2}px)`}}>
              <circle r="15" fill={O} fillOpacity=".2" />
              <circle r="7" fill={O} />
            </g>
            {/* Legend */}
            <g fontFamily="var(--font-sans)" fontSize="15" fill="#71717A">
              <line x1={X0} x2={X0 + 40} y1={LEGEND} y2={LEGEND} stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <text x={X0 + 54} y={LEGEND + 5}>{plan.legend[0]}</text>
              <line x1={X0 + 220} x2={X0 + 260} y1={LEGEND} y2={LEGEND} stroke={INK} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" />
              <text x={X0 + 274} y={LEGEND + 5}>{plan.legend[1]}</text>
              <circle cx={X0 + 506} cy={LEGEND} r="6" fill={O} />
              <text x={X0 + 522} y={LEGEND + 5}>{plan.legend[2]}</text>
            </g>
          </svg>
        </div>

        {/* Phones: one row per phase with a dashed bar showing where it falls; the
            selected row opens in place to show what it delivers. */}
        <ol className="gantt-m" data-reveal>
          {PH.map((ph, i) => (
            <li key={ph.name} className={i === phase ? 'on' : ''}>
              <div className="gm-head" {...pick(i)}>
                <span className="nm">{ph.name}</span>
                <span className="trk" dir="ltr">
                  {/* Same staircase as the chart: line · dot · line, each starting under the dot above. */}
                  <span className="fill" style={{left: `${(i / (N + 1)) * 100}%`, width: `${(2 / (N + 1)) * 100}%`}}><i /><b /><i /></span>
                </span>
              </div>
              {i === phase && (
                <div className="gm-body" aria-live="polite">
                  <p className="gm-tag">{fmt(plan.of, {n: i + 1, total: N})}</p>
                  <h3>{ph.title}</h3>
                  <p>{ph.body}</p>
                  <ul className="phase-done" aria-label={plan.doneLabel}>
                    {ph.done.map((d) => <li key={d}><span className="phase-done__ic"><Icon name="check" size={12} /></span>{d}</li>)}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="phase-now" data-reveal>
          <div className="phase-now__side">
            <span key={phase} className="phase-now__num" dir="ltr" aria-hidden="true">{String(phase + 1).padStart(2, '0')}</span>
            <p className="phase-now__tag">{fmt(plan.of, {n: phase + 1, total: N})}</p>
            <div className="pips" dir="ltr">
              {PH.map((ph, i) => (
                <button key={ph.name} type="button" className={i === phase ? 'on' : i < phase ? 'past' : ''} aria-label={`${fmt(plan.phase, {n: i + 1})}: ${ph.title}`} aria-pressed={i === phase} onClick={() => setPhase(i)} />
              ))}
            </div>
          </div>
          <div key={phase} className="phase-now__body" aria-live="polite">
            <h3>{cur.title}</h3>
            <p>{cur.body}</p>
            <ul className="phase-done" aria-label={plan.doneLabel}>
              {cur.done.map((d) => <li key={d}><span className="phase-done__ic"><Icon name="check" size={12} /></span>{d}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
