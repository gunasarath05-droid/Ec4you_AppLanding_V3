'use client';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {Icon, type IconName} from '../Icon';
import {LogoMark} from '../Logo';

/**
 * Why EC4YOU: six pillars as expanding panels. One panel is open at a time —
 * dark, with its number in orange and two proof points; the rest stand as slim
 * light columns with their name running up the side. Hover, focus or tap opens
 * a panel; while the section is on screen and untouched they advance on their
 * own, with a thin bar showing the time left. On phones the panels stack into
 * an accordion.
 */

const ICONS: IconName[] = ['compass', 'pen', 'layers', 'messages', 'shield', 'handshake'];
const CYCLE = 5200; // ms per panel

export function Why() {
  const ref = useReveals<HTMLElement>();
  const {t} = useI18n();
  const why = t.why;
  const [open, setOpen] = useState(0);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {threshold: 0.4});
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = visible && !held && !prefersReducedMotion();
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => setOpen((o) => (o + 1) % why.pillars.length), CYCLE);
    return () => clearTimeout(id);
  }, [auto, open, why.pillars.length]);

  return (
    <section id="why" ref={ref} className="sec why" aria-labelledby="why-title">
      <div className="wrap">
        <div className="why__head" data-reveal>
          <div>
            <span className="eyebrow">{why.eyebrow}</span>
            <h2 className="why__title" id="why-title">{why.title[0]} <span className="accent">{why.title[1]}</span></h2>
          </div>
          <div className="why__side">
            <p>{why.sub}</p>
            <a className="btn btn--ink" href="#contact">{why.cta} <Icon name="arrowRight" size={16} /></a>
          </div>
        </div>

        <dl className="why__stats" data-reveal>
          {t.hero.stats.map(([v, l]) => <div key={l}><dd>{v}</dd><dt>{l}</dt></div>)}
        </dl>

        <div className="wp-list" ref={list} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} data-reveal style={{'--cycle': `${CYCLE}ms`} as CSSProperties}>
          {why.pillars.map((p, i) => {
            const on = i === open;
            const n = String(i + 1).padStart(2, '0');
            return (
              <button
                key={p.title}
                type="button"
                className={`wp ${on ? 'on' : ''}`}
                aria-expanded={on}
                aria-controls={`wp-b${i}`}
                onMouseEnter={() => setOpen(i)}
                onFocus={() => { setOpen(i); setHeld(true); }}
                onBlur={() => setHeld(false)}
                onClick={() => { setOpen(i); setHeld(true); }}
              >
                <span className="wp__top">
                  <span className="wp__num" dir="ltr">{n}</span>
                  <span className="wp__ic"><Icon name={ICONS[i]} size={20} /></span>
                </span>
                <span className="wp__tag">{p.tag}</span>
                <span className="wp__body" id={`wp-b${i}`}>
                  <span className="wp__title">{p.title}</span>
                  <span className="wp__points">
                    {p.points.map((x) => <span key={x}><Icon name="check" size={15} />{x}</span>)}
                  </span>
                </span>
                <span className="wp__mark" aria-hidden="true"><LogoMark size={220} /></span>
                {on && auto && <span className="wp__time" aria-hidden="true" key={`t${open}`} />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
