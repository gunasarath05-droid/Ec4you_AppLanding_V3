'use client';
import {useEffect, useRef, useState} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {easeInOutCubic, easeOutCubic, isCompact, lerp, range} from '@/lib/math';
import {onFrame} from '@/lib/scroll';
import {Icon, type IconName} from '../Icon';

/**
 * Featured products as one scroll-expand scene. One pinned stage, timed in
 * viewport heights of scroll since the scene's top met the viewport bottom
 * ("seen"; the stage pins at seen = 1):
 *
 *   0.80 – 1.50  the AMC frame grows from a panel under the heading to full
 *                bleed; the heading lifts and fades (0.80 – 1.08); the copy and
 *                mock-up are fully in by about 45% of the growth
 *   1.50 – 2.46  AMC walkthrough: its three features light up in turn and the
 *                dashboard acts each one out (contracts, tickets, technicians)
 *   2.50 – 2.85  inside it, a small rounded square grows out of the centre,
 *                carrying the AI Connection mark; AMC dims and sinks back
 *   2.85 – 3.40  the square opens out to full bleed and becomes AI Connection
 *   3.40 – 4.36  AI walkthrough: conversation, integrations, workflow
 *   4.36 – 4.50  hold, then the scene unpins (.pex is 450svh)
 *
 * Both frames are full-screen boxes clipped with clip-path, so nothing reflows
 * while they grow. Every [data-x] element rises and fades in over its own slice
 * of its frame's growth (data-x = delay, data-dy = travel, data-pop = scales up).
 * Below 900px nothing pins: the heading sits above two stacked frames, each
 * widening to the edges, and the walkthrough plays on its own once in view.
 * The app mock-ups are decorative and stay in English.
 */

const HEAD_OUT = [0.8, 1.08] as const;
const A_EXPAND = [0.8, 1.5] as const;
const A_STEPS = 1.5;
const B_SQUARE = [2.5, 2.85] as const;
const B_EXPAND = [2.85, 3.4] as const;
const B_STEPS = 3.4;
const STEP = 0.32;
const COMPACT_EXPAND = [0.1, 0.75] as const;
const REVEAL = [0.02, 0.3] as const;
/** Phones: seconds per walkthrough step once a frame is in view. */
const COMPACT_STEP = 2.6;

const FEATURE_ICONS: IconName[][] = [['fileCheck', 'ticket', 'userCog'], ['messages', 'plug', 'workflow']];

type Item = {label: string; name: string; pitch: string; features: string[]};

/** Which walkthrough step `seen` is in, from `start`: -1 before it, then 0..2. */
const stepAt = (seen: number, start: number) => (seen < start ? -1 : Math.min(2, Math.floor((seen - start) / STEP)));

function Copy({p, i, icon, cta, demo, step}: {p: Item; i: number; icon: IconName; cta: string; demo: string; step: number}) {
  return (
    <div className={`pex__copy ${step >= 0 ? 'is-walking' : ''}`}>
      <div className="prod-id" data-x="0">
        <span className={`badge ${i ? '' : 'badge--dark'}`}><Icon name={icon} size={20} /></span>
        <span><small>{p.label} · <span dir="ltr">0{i + 1} / 02</span></small><b>{p.name}</b></span>
      </div>
      <h3 className="pex__pitch" data-x="0.03">{p.pitch}</h3>
      <ul className="pex__feats">
        {p.features.map((f, k) => (
          <li key={f} data-x={(0.06 + k * 0.025).toFixed(3)} className={k === step ? 'on' : ''}>
            <span className="pex__ic"><Icon name={FEATURE_ICONS[i][k]} size={16} /></span>
            {f}
            <span className="pex__bar" aria-hidden="true" />
          </li>
        ))}
      </ul>
      <div className="pex__actions" data-x="0.14">
        <a className="btn btn--primary" href="#contact">{cta} <Icon name="arrowUpRight" size={16} /></a>
        <a className="pex__ghost" href="#contact">{demo}</a>
      </div>
    </div>
  );
}

function reveal(items: HTMLElement[], t: number) {
  items.forEach((el) => {
    const k = easeOutCubic(range(t, REVEAL[0] + Number(el.dataset.x), REVEAL[1] + Number(el.dataset.x)));
    const dy = Number(el.dataset.dy ?? 26);
    const pop = el.dataset.pop !== undefined ? ` scale(${lerp(0.6, 1, k).toFixed(3)})` : '';
    el.style.opacity = k.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - k) * dy).toFixed(1)}px, 0)${pop}`;
  });
}

export function Products() {
  const ref = useReveals<HTMLElement>();
  const products = useI18n().t.products;
  const [amc, ai] = products.items;
  const scene = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const frames = useRef<HTMLDivElement[]>([]);
  const contents = useRef<HTMLElement[]>([]);
  const marks = useRef<HTMLSpanElement[]>([]);
  const seed = useRef<HTMLDivElement>(null);
  const contracts = useRef<HTMLElement>(null);
  const [aStep, setAStep] = useState(-1);
  const [bStep, setBStep] = useState(-1);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const items = contents.current.map((c) => Array.from(c.querySelectorAll<HTMLElement>('[data-x]')));
    let last = '';
    let a = -1, b = -1;
    const setA = (v: number) => { if (v !== a) { a = v; setAStep(v); } };
    const setB = (v: number) => { if (v !== b) { b = v; setBStep(v); } };
    // Phones: when each frame first comes into view, its walkthrough runs on a timer.
    const since: [number | null, number | null] = [null, null];
    const count = (k: number) => { if (contracts.current) contracts.current.textContent = String(Math.round(lerp(196, 248, easeOutCubic(k)))); };

    return onFrame((time) => {
      const el = scene.current;
      if (!el) return;
      const vh = innerHeight, vw = innerWidth;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const [fa, fb] = frames.current;
      const [ca, cb] = contents.current;
      const [ma, mb] = marks.current;

      if (isCompact()) {
        fb.style.visibility = '';
        seed.current!.style.opacity = '0';
        head.current!.style.transform = '';
        head.current!.style.opacity = '';
        const steps = frames.current.map((f, i) => {
          const fr = f.getBoundingClientRect();
          const t = reduced ? 1 : easeInOutCubic(range((vh - fr.top) / vh, COMPACT_EXPAND[0], COMPACT_EXPAND[1]));
          f.style.clipPath = `inset(0 ${(14 * (1 - t)).toFixed(1)}px round ${(28 * (1 - t)).toFixed(1)}px)`;
          contents.current[i].style.transform = '';
          contents.current[i].style.opacity = '';
          marks.current[i].style.opacity = t.toFixed(3);
          reveal(items[i], t);
          if (since[i] === null && t >= 1) since[i] = time;
          const s = since[i];
          return s === null ? -1 : Math.floor((time - s) / 1000 / COMPACT_STEP) % 3;
        });
        setA(steps[0]);
        setB(steps[1]);
        count(since[0] === null ? 0 : range((time - since[0]) / 1000, 0, 1.2));
        last = '';
        return;
      }

      const seen = (vh - r.top) / vh;
      setA(stepAt(seen, A_STEPS));
      setB(stepAt(seen, B_STEPS));
      count(reduced ? 1 : range(seen, A_STEPS, A_STEPS + STEP * 0.7));

      const tA = reduced ? 1 : easeInOutCubic(range(seen, A_EXPAND[0], A_EXPAND[1]));
      const sq = reduced ? 1 : easeOutCubic(range(seen, B_SQUARE[0], B_SQUARE[1]));
      const tB = reduced ? 1 : easeInOutCubic(range(seen, B_EXPAND[0], B_EXPAND[1]));
      const hOut = reduced ? 1 : easeInOutCubic(range(seen, HEAD_OUT[0], HEAD_OUT[1]));
      const key = `${tA.toFixed(4)}|${sq.toFixed(4)}|${tB.toFixed(4)}|${hOut.toFixed(4)}|${vw}x${vh}`;
      if (key === last) return;
      last = key;

      // Heading: sits above the panel, then lifts away as the panel takes the screen.
      const hd = head.current!;
      hd.style.transform = `translate3d(0, ${(-hOut * 70).toFixed(1)}px, 0)`;
      hd.style.opacity = (1 - hOut).toFixed(3);

      // Panel A starts just under the heading and grows to full bleed.
      const top0 = hd.offsetTop + hd.offsetHeight + 28;
      const bottom0 = vh * 0.05;
      const x0 = Math.max(vw * 0.06, (vw - 1180) / 2);
      fa.style.clipPath = `inset(${(top0 * (1 - tA)).toFixed(1)}px ${(x0 * (1 - tA)).toFixed(1)}px ${(bottom0 * (1 - tA)).toFixed(1)}px round ${(36 * (1 - tA)).toFixed(1)}px)`;
      ca.style.transform = `translate3d(0, ${((1 - tA) * (top0 - bottom0) / 2).toFixed(1)}px, 0) scale(${(lerp(0.9, 1, tA) * lerp(1, 0.94, sq)).toFixed(4)})`;
      ca.style.opacity = lerp(1, 0.35, sq).toFixed(3);
      ma.style.transform = `translate3d(0, ${((1 - tA) * 90).toFixed(1)}px, 0)`;
      ma.style.opacity = tA.toFixed(3);
      reveal(items[0], tA);

      const side = Math.min(vh * 0.56, vw * 0.42) * sq;
      const w = lerp(side, vw, tB);
      const h = lerp(side, vh, tB);
      fb.style.visibility = sq > 0.02 ? 'visible' : 'hidden';
      fb.style.clipPath = `inset(${((vh - h) / 2).toFixed(1)}px ${((vw - w) / 2).toFixed(1)}px round ${(32 * (1 - tB)).toFixed(1)}px)`;
      cb.style.transform = `scale(${lerp(0.86, 1, tB).toFixed(4)})`;
      mb.style.transform = `translate3d(0, ${((1 - tB) * 90).toFixed(1)}px, 0)`;
      mb.style.opacity = tB.toFixed(3);
      seed.current!.style.opacity = (sq * (1 - range(tB, 0.05, 0.4))).toFixed(3);
      seed.current!.style.transform = `translate(-50%, -50%) scale(${lerp(0.7, 1, sq).toFixed(3)})`;
      reveal(items[1], tB);
    });
  }, []);

  const keep = <T extends HTMLElement>(list: {current: T[]}, i: number) => (el: T | null) => {
    if (el) list.current[i] = el;
  };

  return (
    <section id="products" ref={ref} className="pex-section" aria-labelledby="prod-title">
      <div className="pex" ref={scene}>
        <div className="pex__pin">
          <div className="wrap pex-head head head--center" ref={head} data-reveal>
            <div>
              <span className="eyebrow">{products.eyebrow}</span>
              <h2 className="h2" id="prod-title">{products.heading[0]}<br /><span className="accent">{products.heading[1]}</span></h2>
            </div>
          </div>

          <div className="pex__frame pex__frame--a" ref={keep(frames, 0)}>
            <span className="pex__mark pex__mark--end" ref={keep(marks, 0)} aria-hidden="true">01</span>
            <article className="pex__content" ref={keep(contents, 0)} aria-label={amc.name}>
              <Copy p={amc} i={0} icon="wrench" cta={products.cta} demo={products.demo} step={aStep} />
              <div className={`pex__visual amc-walk s${aStep}`} aria-hidden="true" dir="ltr">
                <div className="dash" data-x="0.04" data-dy="60">
                  <aside><b>AMC</b><Icon name="dashboard" color="#fff" /><Icon name="file" /><Icon name="ticket" /><Icon name="users" /><Icon name="chart" /></aside>
                  <main>
                    <div className="row-between">
                      <b style={{fontFamily: 'var(--font-display)'}}>Service overview</b>
                      <span className="dash__search"><Icon name="search" size={13} />Search contracts</span>
                    </div>
                    <div className="kpis">
                      <div className="k-contracts">Active contracts<b ref={contracts}>248</b></div>
                      <div className="k-tickets">Open tickets<b>{aStep >= 1 ? 38 : 37}</b></div>
                      <div className="hl k-renewals">Renewals due<b>12</b></div>
                    </div>
                    <div className="tbl">
                      <div><span>TICKET</span><span>TECHNICIAN</span><span>STATUS</span></div>
                      <div className="tbl__new"><span>Lift door fault</span><span className="muted">{aStep >= 2 ? 'Technician C' : 'Unassigned'}</span><span className="st b">{aStep >= 2 ? 'Assigned' : 'New'}</span></div>
                      <div><span>HVAC quarterly check</span><span className="muted">Technician A</span><span className="st g">Scheduled</span></div>
                      <div><span>Elevator inspection</span><span className="muted">Technician B</span><span className="st y">In progress</span></div>
                      <div><span>Fire system renewal</span><span className="muted">Technician A</span><span className="st r">Due soon</span></div>
                    </div>
                  </main>
                </div>
                <div className="tech-phone" data-x="0.12" data-dy="90">
                  <div className="tech-phone__scr">
                    <span style={{fontSize: 10, color: '#71717A'}}>Technician C</span>
                    <b style={{fontFamily: 'var(--font-display)', fontSize: 15}}>Today’s jobs</b>
                    <div className="app-hero">
                      <b style={{fontSize: 11}}>{aStep >= 2 ? 'Lift door fault' : 'Elevator inspection'}</b>
                      <span style={{opacity: .85, fontSize: 10}}>{aStep >= 2 ? 'New job · Site C, 4:00 PM' : 'Site B, 11:00 AM'}</span>
                      <span className="app-hero__btn">{aStep >= 2 ? 'Accept job' : 'Start job'}</span>
                    </div>
                    <div className="app-card">HVAC quarterly check<span>Site A, 2:30 PM</span></div>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="pex__frame pex__frame--b pex__frame--nested" ref={keep(frames, 1)}>
            <div className="pex__seed" ref={seed} aria-hidden="true">
              <span className="pex__seed-ic"><Icon name="sparkles" size={30} /></span>
              <b>{ai.name}</b>
              <small>{ai.label} · 02 / 02</small>
            </div>
            <span className="pex__mark pex__mark--start" ref={keep(marks, 1)} aria-hidden="true">02</span>
            <article className="pex__content pex__content--b" ref={keep(contents, 1)} aria-label={ai.name}>
              <div className={`pex__visual ai-walk s${bStep}`} dir="ltr">
                <div className="ai-net" aria-hidden="true">
                  <svg className="links" viewBox="0 0 640 440" preserveAspectRatio="none" data-x="0.02" data-dy="0"><g stroke="#FF8A5C" strokeOpacity=".55" strokeWidth="1.5" fill="none" strokeDasharray="4 6"><path d="M148 116 C200 160 250 190 286 214" /><path d="M478 106 C430 150 390 190 354 214" /><path d="M118 330 C180 290 240 260 286 240" /><path d="M508 330 C450 290 400 260 354 240" /></g></svg>
                  <span className="node" style={{left: 120, top: 60}} data-x="0.04" data-dy="12" data-pop><Icon name="database" /></span>
                  <span className="node" style={{left: 450, top: 50}} data-x="0.06" data-dy="12" data-pop><Icon name="mail" /></span>
                  <span className="node" style={{left: 90, top: 330}} data-x="0.08" data-dy="12" data-pop><Icon name="sheet" /></span>
                  <span className="node" style={{left: 480, top: 330}} data-x="0.1" data-dy="12" data-pop><Icon name="messageSquare" /></span>
                  <span className="core" data-x="0" data-dy="0" data-pop><Icon name="sparkles" size={32} /></span>
                  <span className="ai-flow" data-x="0.12">
                    <Icon name="workflow" size={16} color="#4ADE80" />
                    <i>New lead</i><em>→</em><i>CRM</i><em>→</em><i>Slack</i>
                  </span>
                  <div className="chat" data-x="0.15" data-dy="60">
                    <b style={{display: 'flex', gap: 8, alignItems: 'center'}}><Icon name="bot" size={14} color="#FF8A5C" />AI Assistant</b>
                    <span className="bub-u">Summarise this week’s support tickets</span>
                    <span className="bub-typing"><i /><i /><i /></span>
                    <span className="bub-a">Top themes: login issues, delivery delays. Drafted 4 replies for review.</span>
                  </div>
                </div>
              </div>
              <Copy p={ai} i={1} icon="sparkles" cta={products.cta} demo={products.demo} step={bStep} />
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
