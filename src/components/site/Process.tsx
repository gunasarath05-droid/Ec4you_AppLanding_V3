'use client';
import {useEffect, useRef, useState, type CSSProperties, type KeyboardEvent} from 'react';
import {fmt} from '@/i18n/config';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {Icon} from '../Icon';

/**
 * The plan as a Gantt chart of nine overlapping phases. The bars draw
 * themselves once when the chart scrolls into view; after that nothing moves
 * with the scroll. Hovering, focusing or tapping a phase (its row or its bar)
 * selects it: the bar turns orange, the marker slides to its
 * end and the caption below lists what that phase delivers.
 * One SVG, so labels and bars scale together at every width; phones get a
 * stepper with the same rows instead.
 */

/** Each bar's start and end in column units (1 = the Phase 1 column). Overlaps are intentional. */
const BARS: [number, number][] = [[0.7, 1.7], [1.4, 2.9], [2.2, 3.7], [3, 5.6], [4.6, 6.6], [6, 7.2], [6.9, 7.9], [7.6, 9.3], [8.4, 9.3]];
const N = BARS.length;
/** First start and last end, so the phone tracks use their full width. */
const SPAN = [Math.min(...BARS.map((b) => b[0])), Math.max(...BARS.map((b) => b[1]))];
const X0 = 250, TOP = 12;
const WEEK = Math.min(136, 886 / Math.max(1, N - 1));
const ROW = Math.min(74, 522 / N);
const wx = (w: number) => X0 + 40 + (w - 1) * WEEK;
/** Long dashes broken by short dots; the bars are wide enough to show each pattern at least once. */
const DASHES = ['58 12 3 12', '66 12 3 10 3 12', '74 12 3 12', '3 12 60 12', '3 12 70 14', '80 12 3 10 3 12', '62 12 3 12 3 12'];
const BOTTOM = TOP + ROW * N;
const LEGEND = BOTTOM + 44;
const INK = '#0B0B0C', O = '#FF6633';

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
  const x2 = wx(BARS[phase][1]);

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
          <svg viewBox={`0 0 1240 ${LEGEND + 14}`} role="group" aria-label={fmt(plan.chartLabel, {n: N, names: PH.map((p) => p.name).join(', ')})}>
            <defs>
              {BARS.map(([from, to], i) => (
                <clipPath key={i} id={`bar${i}`}>
                  <rect className="g-clip" x={wx(from) - 4} y={TOP + ROW * i} width={wx(to) - wx(from) + 8} height={ROW} style={{'--d': `${i * 110}ms`} as CSSProperties} />
                </clipPath>
              ))}
            </defs>
            {/* Selected row band */}
            <rect className="g-band" x={X0 + 6} y={TOP + ROW * phase + 4} width={1240 - X0 - 16} height={ROW - 8} rx="12" fill={O} fillOpacity=".08" />
            {/* Phase labels + bars */}
            {PH.map((ph, i) => {
              const y = TOP + ROW * i + ROW / 2;
              const now = i === phase;
              const [from, to] = BARS[i];
              return (
                <g key={ph.name} {...pick(i)} className="g-row">
                  <rect x={0} y={TOP + ROW * i} width={1240} height={ROW} fill="transparent" />
                  <text x={X0 - 34} y={y + 7} textAnchor="end" fontFamily="var(--font-display)" fontWeight="600" fontSize={Math.min(20, ROW * 0.34)} fill={now ? O : INK}>{ph.name}</text>
                  <line x1={X0 - 24} x2={X0 - 6} y1={y} y2={y} stroke={now ? O : INK} strokeWidth="3" strokeLinecap="round" />
                  <line x1={wx(from)} x2={wx(to)} y1={y} y2={y} stroke={INK} strokeOpacity=".08" strokeWidth="4" strokeLinecap="round" />
                  <line clipPath={`url(#bar${i})`} x1={wx(from)} x2={wx(to)} y1={y} y2={y} stroke={now ? O : INK} strokeWidth={now ? 6 : 4} strokeLinecap="round" strokeDasharray={DASHES[i % DASHES.length]} />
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
                  <span className="fill" style={{left: `${((BARS[i][0] - SPAN[0]) / (SPAN[1] - SPAN[0])) * 100}%`, width: `${((BARS[i][1] - BARS[i][0]) / (SPAN[1] - SPAN[0])) * 100}%`}} />
                </span>
              </div>
              {i === phase && (
                <div className="gm-body" aria-live="polite">
                  <p className="gm-tag">{fmt(plan.of, {n: i + 1, total: N})}</p>
                  <h3>{ph.title}</h3>
                  <p>{ph.body}</p>
                  <ul className="phase-done" aria-label={plan.doneLabel}>
                    {ph.done.map((d) => <li key={d}><Icon name="check" size={13} />{d}</li>)}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="phase-now" data-reveal>
          <p className="phase-now__tag">{fmt(plan.of, {n: phase + 1, total: N})}</p>
          <div key={phase} className="phase-now__body" aria-live="polite">
            <h3>{cur.title}</h3>
            <p>{cur.body}</p>
            <ul className="phase-done" aria-label={plan.doneLabel}>
              {cur.done.map((d) => <li key={d}><Icon name="check" size={13} />{d}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
