'use client';
import {clients} from '@/brand';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';

/**
 * "Trusted by": the client logos in two rows drifting in opposite directions
 * (CSS marquee, in full colour, never pausing; still for reduced motion). Each row is drawn
 * twice back to back so the loop is seamless; the copy is hidden from
 * assistive tech, and the visible list carries each client's name.
 */
export function Trust() {
  const ref = useReveals<HTMLElement>();
  const trust = useI18n().t.trust;
  const half = Math.ceil(clients.length / 2);
  const rows = [clients.slice(0, half), clients.slice(half)];
  return (
    <section id="clients" ref={ref} className="logos" aria-labelledby="logos-title">
      <div className="wrap logos__head" data-reveal>
        <span className="eyebrow">{trust.eyebrow}</span>
        {/* Visually hidden: kept only as the section's accessible name. */}
        <h2 id="logos-title" className="sr-only">{trust.heading}</h2>
      </div>
      <div className="logos__rows" dir="ltr" data-reveal>
        {rows.map((row, r) => (
          <div key={r} className={`logos__row ${r % 2 ? 'logos__row--rev' : ''}`}>
            {[0, 1].map((copy) => (
              <ul key={copy} className="logos__track" aria-hidden={copy === 1 || undefined} aria-label={copy === 0 ? trust.aria : undefined}>
                {row.map(([file, name, w, h]) => (
                  <li key={file} className="logos__item">
                    {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP logos */}
                    <img src={`/clients/${file}.webp`} alt={copy === 0 ? name : ''} width={w} height={h} loading="lazy" decoding="async" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
