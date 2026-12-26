'use client';
import {useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent} from 'react';
import {fmt} from '@/i18n/config';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {Icon} from '../Icon';

/**
 * The plan as a Gantt chart of ten overlapping phases on a grid of eleven
 * steps (see SPAN): each bar is a run of one-step segments with a dot at
 * every step it crosses (line · dot · line · dot · line), so longer phases
 * read as longer and overlapping phases share columns. Phases that keep
 * running afterwards (see ONGOING) carry on as a dotted line. The bars draw
 * themselves once when the chart scrolls into view; after that nothing moves
 * with the scroll. While nobody touches it, it steps through the phases on its
 * own; hovering pauses that and a click or tap ends it. Hovering, focusing or
 * tapping a phase (its row or its bar) selects it: its orange bar draws itself
 * in, the marker slides to its end, the other bars step back, and an ongoing
 * phase's dotted tail flows to show it is still running. On wider screens the
 * caption below lists what the selected phase delivers.
 * The chart is one SVG, so labels and bars scale together; it is drawn twice,
 * from two geometries (GEO.d wide, GEO.m for phones: narrower, so the labels
 * and bars stay legible), and CSS shows the one that fits. The bars sit on a
 * frosted-glass panel (an HTML layer under the SVG, placed in viewBox percentages).
 */

const N = 10;
const INK = '#0B0B0C', O = '#FF6633';
/**
 * Phases that keep going after their main stretch, as a dotted line (reviews
 * and checkpoints) up to the step where they really end. Keyed by phase index:
 * UI/UX reviews run through Development, Development fixes run into Client
 * Approval, and Testing & QA runs to the end.
 */
const ONGOING: Record<number, number> = {2: 6, 4: 8, 5: N + 1};
/**
 * Each phase's main stretch, [first step, last step], on a grid of N + 1 steps,
 * following how the work really overlaps (the client's own chart): each phase
 * starts a step after the one before it, Testing and Staging run side by side,
 * and approval, release and handover follow on.
 * R&D 0–2, Requirement & Planning 1–3, UI/UX 2–4, Architecture 3–6,
 * Development 4–7, Testing & QA 5–8, Staging / UAT 5–8, Client Approval 6–8,
 * Deployment 7–10, Monitoring & Handover 8–11.
 */
const SPAN: [number, number][] = [[0, 2], [1, 3], [2, 4], [3, 6], [4, 7], [5, 8], [5, 8], [6, 8], [7, 10], [8, 11]];

type GeoIn = {
  /** viewBox width, and where the bar area starts (labels sit to its left). */
  VW: number; X0: number; ROW: number;
  /** Where the first bar starts and the last one ends. */
  XA: number; XB: number;
  /** Space between each label's dots and the glass panel. */
  GAP: number;
  /** Space either side of a bar's dot (the round caps eat into it). */
  DOT_GAP: number;
  /** Stroke and marker scale: phones draw a little heavier, as the chart is shown smaller. */
  K: number;
  /** Legend: where it starts, the offsets of its three items, and its font size; null for none (phones use an HTML one). */
  LEG: {LX: number; LO: [number, number, number]; LF: number} | null;
};

function geo(g: GeoIn) {
  const TOP = 12;
  /** One step of the grid; the chart spans N + 1 of them. */
  const UNIT = (g.XB - g.XA) / (N + 1);
  const barX = (i: number): [number, number] => [g.XA + SPAN[i][0] * UNIT, g.XA + SPAN[i][1] * UNIT];
  /** Line · dot · line…: one segment per step, a dot (with DOT_GAP either side) at each step in between. */
  const dash = (i: number) => {
    const n = SPAN[i][1] - SPAN[i][0], G = g.DOT_GAP;
    const seg = (k: number) => UNIT - G * ((k > 0 ? 1 : 0) + (k < n - 1 ? 1 : 0));
    const parts: number[] = [];
    for (let k = 0; k < n; k++) {
      if (k > 0) parts.push(G, 0.001, G);
      parts.push(seg(k));
    }
    return [...parts.map((v) => +v.toFixed(1)), 2000].join(' ');
  };
  const BOTTOM = TOP + g.ROW * N;
  const LEGEND = BOTTOM + 44;
  const VH = g.LEG ? LEGEND + 14 : BOTTOM + 10;
  return {
    ...g, TOP, UNIT, barX, dash, BOTTOM, LEGEND, VH,
    /** Where phase i's line (solid bar plus any dotted tail) ends. */
    endX: (i: number) => (ONGOING[i] ? g.XA + ONGOING[i] * UNIT : barX(i)[1]),
    /** Space between a bar's end and its dotted tail. */
    TAIL_GAP: 14,
    /** The glass panel behind the bars: from just left of the bars to the right edge, over every row. */
    PLOT: {left: g.X0 - 2, top: TOP - 8, right: g.VW - 2, bottom: BOTTOM + 8},
  };
}
type Geo = ReturnType<typeof geo>;

/** Wide screens: a wider label column, so names like "Requirement & Planning" fit. */
const GEO = {
  d: geo({VW: 1240, X0: 330, ROW: 56, XA: 338, XB: 1212, GAP: 22, DOT_GAP: 12, K: 1, LEG: {LX: 330, LO: [0, 240, 560], LF: 15}}),
  /** Phones: labels use each phase's `short` name where it has one. */
  m: geo({VW: 600, X0: 214, ROW: 52, XA: 222, XB: 586, GAP: 8, DOT_GAP: 9, K: 1.35, LEG: null}),
};
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

export function Process() {
  const ref = useReveals<HTMLElement>();
  const plan = useI18n().t.plan;
  const PH = plan.phases;
  const [phase, setPhase] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const chart = useRef<HTMLDivElement>(null);
  /** Auto-play: on until the visitor picks a phase themselves; paused while the pointer is over the chart or caption. */
  const [auto, setAuto] = useState(true);
  const hovering = useRef(false);
  const inView = useRef(false);

  // Draw the bars the first time the chart is mostly in view; keep track of whether it still is.
  useEffect(() => {
    const el = chart.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      if (e.isIntersecting) setDrawn(true);
    }, {threshold: 0.35});
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-play: step to the next phase every 3s while the chart is on screen and nobody is pointing at it.
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      if (!inView.current || hovering.current || document.hidden) return;
      setPhase((p) => (p + 1) % N);
    }, 3000);
    return () => window.clearInterval(id);
  }, [auto]);

  /** Hover handlers for the areas that pause auto-play (mouse only: a touch is a tap, handled by choose). */
  const pause = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') hovering.current = true; },
    onPointerLeave: () => { hovering.current = false; },
  };
  /** A deliberate choice (click, tap, key) ends auto-play for good. */
  const choose = (i: number) => { setAuto(false); setPhase(i); };

  /** Props that make a row selectable. */
  const pick = (i: number) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': `${fmt(plan.phase, {n: i + 1})}: ${PH[i].title}`,
    'aria-pressed': i === phase,
    onPointerEnter: (e: PointerEvent<SVGGElement>) => { if (e.pointerType === 'mouse') setPhase(i); },
    onFocus: () => setPhase(i),
    onClick: () => choose(i),
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } },
  });

  const cur = PH[phase];

  /** The chart in one geometry; `id` prefixes its defs so the two copies don't share ids. */
  const draw = (G: Geo, id: string) => {
    const {VW, VH, X0, TOP, ROW, UNIT, XA, GAP, K, PLOT, barX, endX, dash, TAIL_GAP, LEGEND} = G;
    const x2 = barX(phase)[1];
    return (
      <div className={`gantt-v gantt-v--${id}`}>
        <span className="gantt-glass" aria-hidden="true" style={{left: pct(PLOT.left, VW), top: pct(PLOT.top, VH), width: pct(PLOT.right - PLOT.left, VW), height: pct(PLOT.bottom - PLOT.top, VH)}} />
        <svg viewBox={`0 0 ${VW} ${VH}`} role="group" aria-label={fmt(plan.chartLabel, {n: N, names: PH.map((p) => p.name).join(', ')})}>
          <defs>
            {/* Each bar's orange version: orange fading lighter toward its end. One per row, fixed, so
                switching phases only crossfades layers and never repaints a gradient. */}
            {PH.map((ph, i) => (
              <linearGradient key={ph.name} id={`${id}sel${i}`} gradientUnits="userSpaceOnUse" x1={barX(i)[0]} x2={endX(i)} y1="0" y2="0">
                <stop offset="0" stopColor={O} />
                <stop offset="1" stopColor="#FF9A6B" />
              </linearGradient>
            ))}
            <linearGradient id={`${id}band`} gradientUnits="userSpaceOnUse" x1={X0} x2={VW} y1="0" y2="0">
              <stop offset="0" stopColor={O} stopOpacity=".13" />
              <stop offset="1" stopColor={O} stopOpacity=".03" />
            </linearGradient>
            <filter id={`${id}glow`} filterUnits="userSpaceOnUse" x="0" y="0" width={VW} height={VH}>
              <feDropShadow dx="0" dy={3 * K} stdDeviation={4 * K} floodColor={O} floodOpacity=".45" />
            </filter>
            {PH.map((ph, i) => {
              const from = barX(i)[0], to = endX(i);
              return (
                <g key={ph.name}>
                  <clipPath id={`${id}bar${i}`}>
                    <rect className="g-clip" x={from - 4 * K} y={TOP + ROW * i} width={to - from + 8 * K} height={ROW} style={{'--d': `${i * 110}ms`} as CSSProperties} />
                  </clipPath>
                  {/* The orange layer draws itself left to right when its phase is selected. */}
                  <clipPath id={`${id}hot${i}`}>
                    <rect className={`g-hotclip${i === phase ? ' on' : ''}`} x={from - 8 * K} y={TOP + ROW * i} width={to - from + 16 * K} height={ROW} />
                  </clipPath>
                </g>
              );
            })}
          </defs>
          {/* Selected row band */}
          <rect className="g-band" x={X0 + 6} y={TOP + ROW * phase + 4} width={VW - X0 - 16} height={ROW - 8} rx="12" fill={`url(#${id}band)`} />
          {/* Faint guides at every step of the grid. */}
          {Array.from({length: N + 2}, (_, k) => (
            <line key={k} className="g-guide" x1={XA + k * UNIT} x2={XA + k * UNIT} y1={PLOT.top + 16} y2={PLOT.bottom - 16} />
          ))}
          {/* Phase labels + bars */}
          {PH.map((ph, i) => {
            const y = TOP + ROW * i + ROW / 2;
            const now = i === phase;
            const [from, to] = barX(i);
            const sw = 4 * K, hot = 6 * K;
            return (
              <g key={ph.name} {...pick(i)} className={`g-row${now ? ' is-now' : ''}`}>
                <rect x={0} y={TOP + ROW * i} width={VW} height={ROW} fill="transparent" />
                {/* Same font as the legend; three dots lead from the name to its bar. */}
                <text className="g-label" x={X0 - 34 - GAP} y={y + 6} textAnchor="end" fontFamily="var(--font-sans)" fontWeight={now ? 600 : 500} fill={now ? O : INK}>{id === 'gm' ? ph.short ?? ph.name : ph.name}</text>
                {[0, 1, 2].map((d) => <circle key={d} cx={X0 - 22 - GAP + d * 7} cy={y} r={2.2 * Math.min(K, 1.2)} fill={now ? O : INK} />)}
                <line x1={from} x2={to} y1={y} y2={y} stroke={INK} strokeOpacity=".08" strokeWidth={sw} strokeLinecap="round" />
                {/* Two layers per bar, ink and orange; the selected row crossfades between them. */}
                <g clipPath={`url(#${id}bar${i})`}>
                  <g className="g-ink">
                    <line x1={from} x2={to} y1={y} y2={y} stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash(i)} />
                    {ONGOING[i] && <line x1={to + TAIL_GAP} x2={endX(i)} y1={y} y2={y} stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeDasharray="0.001 11" />}
                  </g>
                  <g className="g-hot" clipPath={`url(#${id}hot${i})`} filter={`url(#${id}glow)`}>
                    <line x1={from} x2={to} y1={y} y2={y} stroke={`url(#${id}sel${i})`} strokeWidth={hot} strokeLinecap="round" strokeDasharray={dash(i)} />
                    {ONGOING[i] && <line className="g-tail" x1={to + TAIL_GAP} x2={endX(i)} y1={y} y2={y} stroke={`url(#${id}sel${i})`} strokeWidth={hot} strokeLinecap="round" strokeDasharray="0.001 11" />}
                  </g>
                </g>
              </g>
            );
          })}
          {/* Marker at the end of the selected bar */}
          <g className="g-marker" style={{transform: `translate(${x2}px, ${TOP + ROW * phase + ROW / 2}px) scale(${K})`}}>
            <circle className="g-pulse" r="15" fill={O} fillOpacity=".2" />
            <circle r="9" fill="#fff" stroke={O} strokeWidth="2" />
            <circle r="5" fill={O} />
          </g>
          {/* Legend */}
          {G.LEG && (
            <g className="g-leg" fontFamily="var(--font-sans)" fontSize={G.LEG.LF} fill="#71717A">
              <line x1={G.LEG.LX + G.LEG.LO[0]} x2={G.LEG.LX + G.LEG.LO[0] + 40} y1={LEGEND} y2={LEGEND} stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <text x={G.LEG.LX + G.LEG.LO[0] + 54} y={LEGEND + 5}>{plan.legend[0]}</text>
              <line x1={G.LEG.LX + G.LEG.LO[1]} x2={G.LEG.LX + G.LEG.LO[1] + 40} y1={LEGEND} y2={LEGEND} stroke={INK} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" />
              <text x={G.LEG.LX + G.LEG.LO[1] + 54} y={LEGEND + 5}>{plan.legend[1]}</text>
              <circle cx={G.LEG.LX + G.LEG.LO[2]} cy={LEGEND} r="6" fill={O} />
              <text x={G.LEG.LX + G.LEG.LO[2] + 16} y={LEGEND + 5}>{plan.legend[2]}</text>
            </g>
          )}
        </svg>
      </div>
    );
  };

  return (
    <section id="process" ref={ref} className="sec proc" aria-labelledby="proc-title">
      <div className="wrap">
        <div className="head" data-reveal>
          <div>
            <span className="eyebrow">{plan.eyebrow}</span>
            <h2 className="h2" id="proc-title">{plan.heading[0]}<br />{plan.heading[1]}</h2>
          </div>
        </div>

        {/* Wide screens get the wide chart, phones the compact one (the hidden copy is display: none, so out of focus order and screen readers). */}
        <div className={`gantt-box ${drawn ? 'is-drawn' : ''}`} ref={chart} dir="ltr" data-reveal {...pause}>
          {draw(GEO.d, 'gd')}
          {draw(GEO.m, 'gm')}
        </div>

        {/* Phones: the legend in HTML, so it can wrap. */}
        <ul className="gantt-leg-m" aria-hidden="true">
          <li><i />{plan.legend[0]}</li>
          <li><i className="dots" />{plan.legend[1]}</li>
          <li><i className="dot" />{plan.legend[2]}</li>
        </ul>

        {/* Wider screens: what the selected phase delivers. */}
        <div className="phase-now" data-reveal {...pause}>
          <div className="phase-now__side">
            <span key={phase} className="phase-now__num" dir="ltr" aria-hidden="true">{String(phase + 1).padStart(2, '0')}</span>
            <p className="phase-now__tag">{fmt(plan.of, {n: phase + 1, total: N})}</p>
            <div className="pips" dir="ltr">
              {PH.map((ph, i) => (
                <button key={ph.name} type="button" className={i === phase ? 'on' : i < phase ? 'past' : ''} aria-label={`${fmt(plan.phase, {n: i + 1})}: ${ph.title}`} aria-pressed={i === phase} onClick={() => choose(i)} />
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
