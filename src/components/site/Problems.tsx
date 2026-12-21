'use client';
import {useEffect, useRef} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {onFrame} from '@/lib/scroll';
import {Icon} from '../Icon';
import {WbArt} from './WbArt';

/**
 * What we build: a centred heading with the services scattered around it as
 * flat grey tags. Each tag fades up in turn as the section scrolls into view.
 * Phones get the heading, then the tags stacked with a small stagger. Behind it
 * all, a faint dot grid and line-art app pieces (WbArt) at the edges that pop
 * in, float, drift against the scroll and lean toward the pointer.
 */
export function Problems() {
  const {t} = useI18n();
  const pr = t.problems;
  const ref = useReveals<HTMLElement>();
  const bg = useRef<HTMLDivElement>(null);

  // The pieces pop in once the section is well in view, then drift against the scroll (±40px)
  // and lean toward the pointer, eased so they glide rather than snap.
  useEffect(() => {
    const el = bg.current;
    if (!el) return;
    if (prefersReducedMotion()) { el.classList.add('is-on'); return; }
    let lastY = NaN, tx = 0, ty = 0, mx = 0, my = 0;
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, {passive: true});
    const stop = onFrame(() => {
      const sec = ref.current;
      if (!sec) return;
      const r = sec.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      if (r.top < vh * 0.7) el.classList.add('is-on');
      const p = (vh - r.top) / (vh + r.height); // 0 entering, 1 leaving
      const y = Math.round((p - 0.5) * -80);
      if (y !== lastY) { el.style.transform = `translate3d(0, ${y}px, 0)`; lastY = y; }
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      el.style.setProperty('--mx', mx.toFixed(3));
      el.style.setProperty('--my', my.toFixed(3));
    });
    return () => { stop(); window.removeEventListener('pointermove', move); };
  }, [ref]);

  return (
    <section id="problems" ref={ref} className="wb" aria-labelledby="wb-title">
      <div className="wb__art" ref={bg} aria-hidden="true"><WbArt /></div>
      <div className="wb__head" data-reveal>
        <span className="eyebrow">{pr.buildEyebrow}</span>
        <h2 className="wb__title" id="wb-title">{pr.buildCenter[0]}<br /><span className="accent">{pr.buildCenter[1]}</span></h2>
      </div>

      <ul className="wb__tags" aria-label={pr.buildListLabel}>
        {pr.buildTags.map((s, k) => (
          <li key={s} className={`wb__tag s${k}`} data-reveal style={{transitionDelay: `${k * 90}ms`}}>
            <Icon name="circleCheck" size={18} />
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
