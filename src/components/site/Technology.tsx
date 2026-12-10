'use client';
import {useEffect, useRef, type CSSProperties} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {onFrame} from '@/lib/scroll';
import {Icon, type IconName} from '../Icon';

/**
 * Drift wall + dock. Rows of stack tiles (each technology's logo, or an icon
 * where it isn't a single product) drift in opposite directions, narrowing
 * into an inverted pyramid; under the cursor the wall slows and tiles magnify
 * by distance, like a dock. Runs on the page loop, only while in view.
 * Logos: Devicon (MIT), in /public/tech; trademarks of their owners.
 */

type Key = keyof ReturnType<typeof useI18n>['t']['tech']['items'];
type Tile = {id: Key; logo?: string; icon?: IconName};

const ROWS: Tile[][] = [
  [{id: 'flutter', logo: 'flutter'}, {id: 'reactNative', logo: 'react-native'}, {id: 'ios', logo: 'apple'}, {id: 'android', logo: 'android'}, {id: 'react', logo: 'react'}, {id: 'next', logo: 'nextjs'}, {id: 'ts', logo: 'typescript'}, {id: 'node', logo: 'nodejs'}],
  [{id: 'django', logo: 'django'}, {id: 'rest', icon: 'plug'}, {id: 'pg', logo: 'postgresql'}, {id: 'mongo', logo: 'mongodb'}, {id: 'firebase', logo: 'firebase'}, {id: 'mysql', logo: 'mysql'}],
  [{id: 'aws', logo: 'aws'}, {id: 'azure', logo: 'azure'}, {id: 'gcp', logo: 'gcp'}, {id: 'docker', logo: 'docker'}],
  [{id: 'llm', icon: 'brain'}, {id: 'auto', icon: 'workflow'}, {id: 'pay', icon: 'card'}],
];
const SPEED = [22, 16, 12, 9];
/** Tiles left in view per row, top to bottom: the wall narrows into an inverted pyramid. */
const VISIBLE = [8, 6, 4, 2];

export function Technology() {
  const ref = useReveals<HTMLElement>();
  const tech = useI18n().t.tech;
  const wall = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const w = wall.current!;
    const reduced = prefersReducedMotion();
    const fine = matchMedia('(pointer: fine)').matches;
    const xs = tracks.current.map(() => 0);
    let px = -1e4, py = -1e4;
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
    const leave = () => { px = py = -1e4; };
    w.addEventListener('pointermove', move);
    w.addEventListener('pointerleave', leave);
    const tiles = [...w.querySelectorAll<HTMLElement>('.tile')];

    const off = onFrame((_, dt) => {
      const r = w.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const hovering = px > -1e3;
      tracks.current.forEach((t, i) => {
        const half = t.scrollWidth / 2;
        if (!reduced) xs[i] += (i % 2 ? 1 : -1) * SPEED[i] * (hovering ? 0.25 : 1) * dt;
        if (xs[i] <= -half) xs[i] += half;
        if (xs[i] > 0) xs[i] -= half;
        t.style.transform = `translate3d(${xs[i]}px,0,0)`;
      });
      if (!fine) return;
      for (const t of tiles) {
        const b = t.getBoundingClientRect();
        const d = Math.hypot(px - (b.left + b.width / 2), py - (b.top + b.height / 2));
        const s = 1 + Math.max(0, 1 - d / 190) * 0.45;
        t.style.scale = s > 1.001 ? s.toFixed(3) : '';
        t.style.zIndex = s > 1.2 ? '2' : '';
      }
    });
    return () => {
      off();
      w.removeEventListener('pointermove', move);
      w.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <section id="technology" ref={ref} className="tech" aria-labelledby="tech-title">
      <div className="wall" ref={wall} dir="ltr">
        {ROWS.map((row, ri) => {
          const reps = Math.ceil(16 / row.length) + 1;
          const list = Array.from({length: reps * 2}, () => row).flat();
          return (
            <div className="wall__row" key={ri} style={{'--n': VISIBLE[ri] ?? 2} as CSSProperties}>
              <div className="wall__track" ref={(el) => { if (el) tracks.current[ri] = el; }} role="list" aria-label={tech.rows[ri]}>
                {list.map((it, i) => {
                  const [name, desc] = tech.items[it.id];
                  const real = i < row.length;
                  return (
                    <div key={i} role="listitem" aria-hidden={!real || undefined} className={`tile ${(i + ri) % 3 === 1 ? 's' : 'i'}`} aria-label={real ? `${name}: ${desc}` : undefined}>
                      {it.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- static SVG logos
                        <img className="tile__logo" src={`/tech/${it.logo}.svg`} alt="" width={46} height={46} loading="lazy" draggable={false} />
                      ) : (
                        <Icon name={it.icon ?? 'sparkles'} size={36} className="tile__icon" />
                      )}
                      <span className="tip" aria-hidden="true"><b>{name}</b> · {desc}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="tech__title" data-reveal>
        <span className="eyebrow">{tech.eyebrow}</span>
        <h2 id="tech-title">{tech.heading}</h2>
        <p>{tech.body}</p>
      </div>
    </section>
  );
}
