'use client';
import {useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent} from 'react';
import {testimonials, type Testimonial} from '@/brand';
import {fmt, localeMeta} from '@/i18n/config';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {track} from '@/lib/track';
import {Icon} from '../Icon';
import {LogoMark} from '../Logo';

/**
 * Testimonials as a row of tall story cards. The centre card opens wide: its
 * media on one side (a video when the testimonial has one, otherwise a brand
 * backdrop) and a dark panel with the client's logo, who they are, their words,
 * the rating and a call to action. Cards either side show only the media, with
 * the client's logo and name; they shrink and fade the further out they
 * sit. A progress bar runs on the open card; at the end (or when its video
 * ends) the row moves on. Pause, arrows, dots, swipe and the keyboard all work.
 *
 * Cards are keyed by a running index (not by testimonial), so moving the row
 * slides each card to its new place instead of re-mounting it.
 */

const STORY_MS = 9000;
/** Card geometry per layout: side card width, open card media + panel widths, height, gap. */
const SIZES = {
  wide: {side: 340, media: 430, panel: 380, h: 620, gap: 20},
  mid: {side: 250, media: 330, panel: 320, h: 540, gap: 16},
  narrow: {side: 0, media: 0, panel: 0, h: 0, gap: 12},
};
type Layout = keyof typeof SIZES;
const SCALE = [1, 0.9, 0.8, 0.72];

const mod = (a: number, n: number) => ((a % n) + n) % n;

function Logo({src, small}: {src: string; small?: boolean}) {
  return (
    <span className={`tv__logo ${small ? 'tv__logo--sm' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP logo */}
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/** The card's picture side: the client's video, or a designed stand-in. */
function Media({item, open, playing, muted, onEnded, onTime}: {item: Testimonial; open: boolean; playing: boolean; muted: boolean; onEnded: () => void; onTime: (p: number) => void}) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (open && playing) v.play().catch(() => {});
    else v.pause();
    if (!open) v.currentTime = 0;
  }, [open, playing]);

  // Closed cards show the logo on the picture; the open card shows it in its panel.
  const logo = <Logo src={item.logo} />;
  if (item.video) {
    return (
      <>
      <video
        ref={video}
        className="tv__video"
        src={item.video}
        poster={item.poster}
        muted={muted}
        playsInline
        preload="metadata"
        onEnded={onEnded}
        onTimeUpdate={(e) => e.currentTarget.duration && onTime(e.currentTarget.currentTime / e.currentTarget.duration)}
      />
      {item.overlay && <div className="tv__art tv__art--over">{logo}</div>}
      </>
    );
  }
  return (
    <div className="tv__art" style={{'--a': item.tint[0], '--b': item.tint[1]} as CSSProperties}>
      <span className="tv__art-mark" aria-hidden="true"><LogoMark size={420} /></span>
      {logo}
    </div>
  );
}

export function Testimonials() {
  const ref = useReveals<HTMLElement>();
  const {locale, t} = useI18n();
  const r = t.reviews;
  const textDir = localeMeta[locale].dir;
  const n = testimonials.length;
  const [active, setActive] = useState(0); // running index; the card shown is testimonials[mod(active, n)]
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(true);
  const [layout, setLayout] = useState<Layout>('wide');
  const [narrowW, setNarrowW] = useState(340);
  const bar = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLDivElement>(null);

  const cur = testimonials[mod(active, n)];
  const go = useCallback((d: number) => setActive((a) => a + d), []);

  useEffect(() => {
    const measure = () => {
      const w = innerWidth;
      setLayout(w >= 1100 ? 'wide' : w >= 760 ? 'mid' : 'narrow');
      setNarrowW(Math.min(420, w - 40));
    };
    measure();
    addEventListener('resize', measure);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {threshold: 0.35});
    if (row.current) io.observe(row.current);
    return () => { removeEventListener('resize', measure); io.disconnect(); };
  }, []);

  // Story timer for cards without video: fills the bar, then moves on.
  const running = visible && !paused && !hover && !prefersReducedMotion();
  useEffect(() => {
    if (cur.video || !running) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / STORY_MS);
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (p >= 1) go(1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, running, cur.video, go]);
  useEffect(() => {
    if (bar.current) bar.current.style.transform = 'scaleX(0)';
    setHover(false); // the pointer was over the previous card
  }, [active]);

  // Swipe on touch screens.
  const swipe = useRef<number | null>(null);
  const onDown = (e: PointerEvent) => { if (e.pointerType !== 'mouse') swipe.current = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const s = SIZES[layout];
  const narrow = layout === 'narrow';
  const openW = narrow ? narrowW : s.media + s.panel;
  const sideW = narrow ? narrowW : s.side;
  /** Horizontal centre of the card `o` places from the open one. */
  const xOf = (o: number) => {
    if (o === 0) return 0;
    const dir = Math.sign(o);
    let x = openW / 2 + s.gap;
    for (let k = 1; k < Math.abs(o); k++) x += sideW * SCALE[k] + s.gap;
    return dir * (x + (sideW * SCALE[Math.abs(o)]) / 2);
  };

  const span = narrow ? 1 : 3;
  const cards = [];
  for (let o = -span - 1; o <= span + 1; o++) cards.push(active + o);

  return (
    <section id="reviews" ref={ref} className="sec tv-sec" aria-labelledby="tv-title" aria-roledescription="carousel">
      <div className="wrap head" data-reveal>
        <div>
          <span className="eyebrow">{r.eyebrow}</span>
          <h2 className="h2" id="tv-title">{r.heading}</h2>
        </div>
        <div className="tv__nav">
          <button className="tv__arrow" onClick={() => go(-1)} aria-label={r.prev}><Icon name="arrowLeft" size={18} /></button>
          <button className="tv__arrow" onClick={() => go(1)} aria-label={r.next}><Icon name="arrowRight" size={18} /></button>
        </div>
      </div>

      <div
        className={`tv tv--${layout}`}
        ref={row}
        dir="ltr"
        style={{'--h': `${s.h}px`, '--media': `${s.media}px`, '--panel': `${s.panel}px`} as CSSProperties}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
        data-reveal
      >
        {cards.map((k) => {
          const o = k - active;
          const item = testimonials[mod(k, n)];
          const i = mod(k, n);
          const open = o === 0;
          const far = Math.abs(o) > span;
          const sc = SCALE[Math.min(Math.abs(o), SCALE.length - 1)];
          const w = open ? openW : sideW;
          const style = {
            width: w,
            transform: narrow
              ? `translateX(calc(-50% + ${o * (narrowW + s.gap)}px))`
              : `translate(-50%, -50%) translateX(${xOf(o)}px) scale(${open ? 1 : sc})`,
            opacity: far ? 0 : narrow && !open ? 0.35 : 1,
            zIndex: 10 - Math.abs(o),
          } as CSSProperties;
          return (
            <article
              key={k}
              className={`tv__card ${open ? 'is-open' : ''}`}
              style={style}
              aria-hidden={!open || undefined}
              inert={!open || undefined}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              onClick={open ? undefined : () => go(o)}
              onMouseEnter={open ? () => setHover(true) : undefined}
              onMouseLeave={open ? () => setHover(false) : undefined}
            >
              <div className="tv__media">
                <Media item={item} open={open} playing={visible && !paused} muted={muted} onEnded={() => go(1)} onTime={(p) => { if (open && bar.current) bar.current.style.transform = `scaleX(${p})`; }} />
                <div className="tv__shade" aria-hidden="true" />
                <div className="tv__who" dir={textDir}>
                  <b>{item.client}</b>
                  <span>{r.services[i]}</span>
                </div>
                {open && (
                  <div className="tv__ctrl">
                    <button onClick={() => setPaused((p) => !p)} aria-label={paused ? r.play : r.pause}><Icon name={paused ? 'play' : 'pause'} size={15} /></button>
                    <span className="tv__bar" aria-hidden="true"><span ref={bar} /></span>
                    {item.video ? (
                      <button onClick={() => setMuted((m) => !m)} aria-label={muted ? r.unmute : r.mute}><Icon name={muted ? 'volumeOff' : 'volume'} size={15} /></button>
                    ) : <span className="tv__ctrl-gap" />}
                  </div>
                )}
              </div>

              <div className="tv__panel" dir={textDir}>
                <div className="tv__id">
                  <Logo src={item.logo} small />
                  <div>
                    <h3>{item.person ?? item.client}</h3>
                    <p className="tv__role">{item.person ? item.client : r.source}</p>
                  </div>
                </div>
                <div className="tv__body">
                  <blockquote className="tv__quote" lang="en" dir="ltr">“{item.quote}”</blockquote>
                  <p className="tv__rating">
                    {/* eslint-disable-next-line @next/next/no-img-element -- small static badge */}
                    <span className="tv__gbadge"><img src="/reviews/google-reviews.png" alt="Google Reviews" width={480} height={193} loading="lazy" decoding="async" /></span>
                    <span><span className="sr-only">{r.labels[1]}: </span>{fmt(r.rating, {n: item.stars})}</span>
                  </p>
                </div>
                <div className="tv__cta">
                  <p>{r.inspired}</p>
                  <a href="#contact" onClick={() => track('cta_click', {location: 'testimonials'})}>{r.cta}<span><Icon name="arrowUpRight" size={15} /></span></a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="wrap tv__foot" data-reveal>
        <div className="tv__dots" role="tablist">
          {testimonials.map((x, i) => (
            <button key={x.client} role="tab" aria-selected={i === mod(active, n)} aria-label={fmt(r.show, {n: i + 1})} onClick={() => go(i - mod(active, n))} />
          ))}
        </div>
        <p className="note">{r.note}</p>
      </div>
    </section>
  );
}
