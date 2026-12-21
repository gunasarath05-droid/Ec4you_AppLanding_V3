'use client';
import {useEffect, useRef} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, range} from '@/lib/math';
import {onFrame} from '@/lib/scroll';
import {track} from '@/lib/track';
import {Icon, type IconName} from '../Icon';

/** Marks for the platform chips, in the order of hero.chips. */
const PLATFORM_ICONS = ['apple', 'android', 'flutter'];

/**
 * The launch scene: one screen, not pinned. On load it plays a short intro
 * (INTRO seconds, by time, not scroll), each layer at its own rate:
 *
 *   0.00 – 0.60  the EC4YOU wordmark's tracking closes in
 *   0.04 – 0.90  the phone rises from behind the wordmark
 *   0.12 – 1.00  the app cards spiral out from the phone onto their orbit
 *
 * After that the ring keeps turning slowly, and a little faster as the page
 * scrolls; the section itself scrolls away like any other, straight into the next.
 *
 * The orbit: uniform cards in columns around the phone, alternating two cards
 * and one, on a tilted ring in real 3D. Each column's place is one angle θ,
 * x = sin θ · rx and z = cos θ · rz. Depth is projected by hand (scale, fade,
 * blur) and stacked with z-index, so the near half of the ring passes wholly in
 * front of the phone and the far half wholly behind it. Copy and CTAs are
 * visible from the start.
 */

type OrbitCard = {icon: IconName; title: string; sub: string; value: string; delta: string; good: boolean; chart: 'line' | 'bars'; color: string; seed: number};

const O = '#FF6633', INK = '#0B0B0C', GREEN = '#16A34A', PEACH = '#FF8A5C', AMBER = '#F59E0B';
const CARD = {w: 196, h: 118, gap: 14};
/** Cards per column, around the ring. Must add up to ORBIT.length. */
const COLUMNS = [2, 1, 2, 1, 2, 1, 2, 1];
const RING = {cx: 380, cy: 290, rx: 300, minRx: 240, rz: 300, tilt: 12, slant: 5, yaw: 70};
const PERSPECTIVE = 1400;
const SPIN = 0.09; // rad/s of idle rotation
const SCROLL_TURN = Math.PI * 0.5; // extra turn over one screen of scrolling
const INTRO = 1.6; // seconds
const PHONE_H = 610; // the phone's height in stage px; the ring stays within it

/** Decorative app metrics (English UI, like the app screens elsewhere on the page). */
const ORBIT: OrbitCard[] = [
  {icon: 'chart', title: 'Revenue', sub: 'Retail app', value: '$48.2k', delta: '+18.4%', good: true, chart: 'line', color: O, seed: 3},
  {icon: 'cart', title: 'Orders', sub: 'E-commerce app', value: '1,284', delta: '+9.2%', good: true, chart: 'bars', color: INK, seed: 7},
  {icon: 'users', title: 'Active users', sub: 'Fitness app', value: '22.6k', delta: '+12.1%', good: true, chart: 'line', color: PEACH, seed: 11},
  {icon: 'stethoscope', title: 'Bookings', sub: 'Clinic app', value: '342', delta: '+6.8%', good: true, chart: 'bars', color: O, seed: 5},
  {icon: 'messages', title: 'Leads', sub: 'AI CRM', value: '128', delta: '+24%', good: true, chart: 'line', color: GREEN, seed: 13},
  {icon: 'smartphone', title: 'Downloads', sub: 'iOS + Android', value: '18.9k', delta: '+31%', good: true, chart: 'line', color: O, seed: 17},
  {icon: 'bot', title: 'Reply time', sub: 'AI support agent', value: '1.2s', delta: '−38%', good: true, chart: 'line', color: INK, seed: 19},
  {icon: 'building', title: 'Viewings', sub: 'Real estate app', value: '76', delta: '+14%', good: true, chart: 'bars', color: AMBER, seed: 23},
  {icon: 'gauge', title: 'Retention', sub: 'Day 30', value: '64%', delta: '+5.3%', good: true, chart: 'line', color: PEACH, seed: 29},
  {icon: 'ticket', title: 'Tickets solved', sub: 'Support bot', value: '2,410', delta: '+19%', good: true, chart: 'bars', color: O, seed: 31},
  {icon: 'shield', title: 'Crash rate', sub: 'Release 1.0', value: '0.08%', delta: '+0.01%', good: false, chart: 'line', color: '#DC2626', seed: 37},
  {icon: 'signal', title: 'Uptime', sub: 'Last 90 days', value: '99.98%', delta: '+0.02%', good: true, chart: 'bars', color: GREEN, seed: 41},
];

const SLOTS = COLUMNS.flatMap((count, col) =>
  Array.from({length: count}, (_, row) => ({col, dy: count === 1 ? 0 : (row === 0 ? -1 : 1) * (CARD.h + CARD.gap) / 2})),
);

/** A small deterministic series (same on server and client), trending up with noise. */
function series(seed: number, n: number): number[] {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: number[] = [];
  let v = 0.25 + rnd() * 0.15;
  for (let k = 0; k < n; k++) {
    v = Math.min(0.95, Math.max(0.05, v + (rnd() - 0.38) * 0.16));
    out.push(v);
  }
  return out;
}

function OrbitChart({card, id}: {card: OrbitCard; id: string}) {
  const W = 168, H = 44;
  if (card.chart === 'bars') {
    const vals = series(card.seed, 14);
    const bw = W / vals.length;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} height={H} aria-hidden="true">
        {vals.map((v, k) => <rect key={k} x={k * bw + 1.5} y={H - v * H} width={bw - 3} height={v * H} rx="2" fill={k === vals.length - 1 ? card.color : '#E4E4E7'} />)}
      </svg>
    );
  }
  const vals = series(card.seed, 26);
  const pts = vals.map((v, k) => `${((k / (vals.length - 1)) * W).toFixed(1)} ${(H - v * H).toFixed(1)}`);
  const line = `M${pts.join(' L')}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} height={H} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={card.color} stopOpacity=".22" />
          <stop offset="1" stopColor={card.color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${W} ${H} L0 ${H}Z`} fill={`url(#${id})`} />
      <path d={line} stroke={card.color} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
    </svg>
  );
}

function OrbitCardBody({card, id}: {card: OrbitCard; id: string}) {
  return (
    <>
      <div className="oc-head">
        <span className="oc-ic" style={{background: `${card.color}1A`, color: card.color}}><Icon name={card.icon} size={13} /></span>
        <span className="oc-t"><b>{card.title}</b><span>{card.sub}</span></span>
        <span className="oc-v"><b>{card.value}</b><em className={card.good ? 'up' : 'down'}>{card.delta}</em></span>
      </div>
      <OrbitChart card={card} id={id} />
    </>
  );
}

/** The hero phone's screen (decorative). */
export function LaunchScreen() {
  return (
    <div className="lphone__scr">
      <div className="phone__status"><span>9:41</span><i /><span style={{display: 'flex', gap: 4}}><Icon name="signal" size={12} /><Icon name="battery" size={14} /></span></div>
      <div><div className="small">Launch control</div><div className="lphone__h">Your app is live.</div></div>
      <div className="launch-card">
        <div className="row-between" style={{fontSize: 10}}><span style={{opacity: .85}}>Release 1.0</span><span style={{display: 'flex', gap: 5, alignItems: 'center', fontWeight: 600}}><i style={{width: 6, height: 6, borderRadius: '50%', background: '#fff'}} />Approved</span></div>
        <svg viewBox="0 0 230 70" height="70"><path d="M0 60 C30 58 50 50 75 46 S120 30 150 26 S200 10 230 6 V70 H0Z" fill="#fff" fillOpacity=".18" /><path d="M0 60 C30 58 50 50 75 46 S120 30 150 26 S200 10 230 6" stroke="#fff" strokeWidth="2.5" fill="none" /></svg>
        <div style={{display: 'flex', gap: 24, fontSize: 9, opacity: .9}}><div>iOS build<div style={{fontWeight: 600, fontSize: 11}}>Ready</div></div><div>Android build<div style={{fontWeight: 600, fontSize: 11}}>Ready</div></div></div>
      </div>
      <div className="tile-row">
        <div className="mini"><Icon name="sparkles" size={16} color={O} /><span className="small" style={{fontSize: 9}}>AI assistant</span><b>On</b></div>
        <div className="mini"><Icon name="shield" size={16} color={INK} /><span className="small" style={{fontSize: 9}}>Security</span><b>Passed</b></div>
      </div>
      <div className="tabbar"><Icon name="house" size={17} /><Icon name="bars" size={17} /><Icon name="message" size={17} /><Icon name="settings" size={17} /></div>
    </div>
  );
}

export function Hero() {
  const {t} = useI18n();
  const hero = t.hero;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const floats = useRef<HTMLDivElement[]>([]);
  const word = useRef<HTMLParagraphElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const wordRow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastQ = -1;
    let elapsed = 0;
    const reduced = prefersReducedMotion();
    let spin = 0;
    const cols = COLUMNS.length;
    const DEG = Math.PI / 180;
    const ta = RING.tilt * DEG, sa = RING.slant * DEG;
    const cosT = Math.cos(ta), sinT = Math.sin(ta), cosS = Math.cos(sa), sinS = Math.sin(sa);

    // Ring width: as wide as RING.rx allows without side cards crossing the copy
    // column or running off screen. Works for either side (Arabic mirrors the layout).
    let rx = RING.rx;
    const fit = () => {
      const st = stage.current, cp = copy.current;
      if (!st || !cp) return;
      if (innerWidth < 900) {
        if (word.current) word.current.style.fontSize = '';
        // Phones and tablets: fit the phone (and its ring) into the space between
        // the copy and the wordmark, whatever the screen height. Its foot may tuck
        // a little behind the wordmark, as on desktop.
        rx = RING.rx * 0.82;
        const pin = st.offsetParent?.parentElement ?? root.current;
        const wr = wordRow.current;
        if (!pin || !wr) return;
        const top0 = pin.getBoundingClientRect().top;
        const from = cp.getBoundingClientRect().bottom - top0 + 18;
        const to = wr.getBoundingClientRect().top - top0 + 22;
        const room = Math.max(0, to - from);
        const scale = clamp(room / PHONE_H, 0.36, 0.62);
        st.style.scale = String(scale);
        st.style.top = `${from + Math.max(0, (room - PHONE_H * scale) / 2)}px`;
        return;
      }
      st.style.top = '';
      // Short screens (laptops): keep the phone inside the viewport, and shrink
      // the wordmark if it would run into the copy above it.
      const mark = word.current, wr = wordRow.current;
      if (mark && wr) {
        mark.style.fontSize = '';
        const over = cp.getBoundingClientRect().bottom + 20 - wr.getBoundingClientRect().top;
        if (over > 0) {
          const f = parseFloat(getComputedStyle(mark).fontSize);
          mark.style.fontSize = `${Math.max(64, f - over / 0.8)}px`;
        }
      }
      st.style.scale = '';
      const base = parseFloat(getComputedStyle(st).scale) || 1;
      let floor = innerHeight - 24;
      // If the buttons sit under the phone, stop the phone above them.
      const acts = wr?.lastElementChild?.getBoundingClientRect();
      const ph = phone.current?.getBoundingClientRect();
      if (acts && ph && acts.right > ph.left && acts.left < ph.right) floor = Math.min(floor, acts.top - 20);
      st.style.scale = String(clamp((floor - st.getBoundingClientRect().top) / PHONE_H, 0.6, base));
      const scale = st.offsetWidth ? st.getBoundingClientRect().width / st.offsetWidth : 1;
      const sr = st.getBoundingClientRect();
      const cr = cp.getBoundingClientRect();
      const phoneX = sr.left + (RING.cx / 760) * sr.width;
      const copyLeftOfPhone = cr.left + cr.width / 2 < phoneX;
      const roomCopy = copyLeftOfPhone ? phoneX - cr.right - 70 : cr.left - phoneX - 70;
      const roomEdge = copyLeftOfPhone ? innerWidth - phoneX - 60 : phoneX - 60;
      rx = clamp(Math.min(roomCopy, roomEdge) / scale, RING.minRx, RING.rx);
    };
    fit();
    addEventListener('resize', fit);
    document.fonts?.ready.then(fit);

    const off = onFrame((_time, dt) => {
      const el = root.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) return;
      elapsed += dt;
      const q = reduced ? 1 : clamp(elapsed / INTRO); // intro progress
      const scrolled = clamp(-rect.top / Math.max(1, rect.height));

      if (!reduced) spin += dt * SPIN;
      const base = spin + scrolled * SCROLL_TURN;
      floats.current.forEach((f, i) => {
        const slot = SLOTS[i];
        const arrive = easeOutCubic(range(q, 0.12 + i * 0.03, 0.6 + i * 0.033));
        const spread = lerp(0.18, 1, arrive);
        const theta = base + (slot.col / cols) * Math.PI * 2;
        const s = Math.sin(theta);
        const c = Math.cos(theta); // +1 nearest the viewer, −1 behind the phone
        const px0 = s * rx * spread;
        const py0 = slot.dy * spread;
        const pz0 = c * RING.rz * spread;
        const py1 = py0 * cosT + pz0 * sinT;
        const z = -py0 * sinT + pz0 * cosT;
        const px2 = px0 * cosS - py1 * sinS;
        const py2 = px0 * sinS + py1 * cosS;
        const k = PERSPECTIVE / (PERSPECTIVE - z);
        const x = RING.cx + px2 * k;
        const y = RING.cy + py2 * k;
        f.style.transform =
          `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) perspective(1300px) ` +
          `rotateZ(${RING.slant}deg) rotateX(${-RING.tilt * 0.55}deg) rotateY(${(s * RING.yaw).toFixed(1)}deg) scale(${k.toFixed(3)})`;
        f.style.zIndex = String(c >= 0 ? 20 + Math.round(c * 40) : Math.round((c + 1) * 9));
        const fade = c >= 0 ? 1 : lerp(0.35, 1, c + 1);
        f.style.opacity = (arrive * fade).toFixed(3);
        f.style.filter = c < -0.35 ? `blur(${((-c - 0.35) * 3.2).toFixed(2)}px)` : 'none';
      });

      if (q === lastQ) return;
      lastQ = q;
      const rise = easeOutCubic(range(q, 0.04, 0.9));
      phone.current!.style.transform = `translate3d(0, ${lerp(38, 0, rise)}vh, 0) scale(${lerp(0.92, 1, rise)})`;
      const tr = easeOutCubic(range(q, 0, 0.6));
      const from = innerWidth < 900 ? 0.01 : 0.1;
      word.current!.style.letterSpacing = `${lerp(from, -0.055, tr)}em`;
    });
    return () => {
      off();
      removeEventListener('resize', fit);
    };
  }, []);

  return (
    <section id="top" ref={root} className="lh" aria-labelledby="hero-title">
      <div className="lh__pin">
        <div className="lh__bg" aria-hidden="true" />

        <div className="lh__stage" aria-hidden="true" dir="ltr">
          <div className="lh__inner" ref={stage}>
            {ORBIT.map((card, i) => (
              <div key={i} className="ocard" ref={(el) => { if (el) floats.current[i] = el; }} style={{width: CARD.w, height: CARD.h, opacity: 0}}>
                <OrbitCardBody card={card} id={`oc${i}`} />
              </div>
            ))}
            <div className="lphone" ref={phone} style={{transform: 'translate3d(0,38vh,0) scale(.92)'}}>
              <LaunchScreen />
            </div>
          </div>
        </div>

        <div className="lh__copy" ref={copy}>
          {/* Platforms: white pills with each platform's mark (order matches hero.chips: iOS, Android, Flutter). */}
          <div className="chips chips--hero">
            {hero.chips.map((c, i) => (
              <span key={c} className="chip chip--hero">
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG marks */}
                <img src={`/tech/${PLATFORM_ICONS[i]}.svg`} alt="" width={16} height={16} />
                {c}
              </span>
            ))}
          </div>
          <h1 id="hero-title">{hero.titleA} <span className="accent">{hero.titleAccent}</span> {hero.titleB}</h1>
          <p>{hero.body}</p>
          <dl className="lh__stats">{hero.stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
        </div>

        <div className="lh__word" ref={wordRow}>
          <p ref={word} className="lh__mark" aria-hidden="true" dir="ltr">EC<span>4</span>YOU</p>
          <div className="lh__acts">
            <a className="bbtn bbtn--ink" href="#contact" onClick={() => track('cta_click', {location: 'hero'})}>
              {hero.primary}<span className="bbtn__ico"><Icon name="arrowUpRight" size={18} /></span>
            </a>
            <a className="bbtn bbtn--line" href="#work">
              {hero.secondary}<span className="bbtn__ico"><Icon name="arrowUpRight" size={18} /></span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
