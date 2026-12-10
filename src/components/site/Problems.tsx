'use client';
import {useI18n} from '@/i18n/I18nProvider';
import {useReveals} from '@/hooks/useReveals';
import {Icon} from '../Icon';

/**
 * What we build: a centred heading with the services scattered around it as
 * flat grey tags. Each tag fades up in turn as the section scrolls into view.
 * Phones get the heading, then the tags stacked with a small stagger.
 */
export function Problems() {
  const {t} = useI18n();
  const pr = t.problems;
  const services = t.services.items;
  const ref = useReveals<HTMLElement>();

  return (
    <section id="problems" ref={ref} className="wb" aria-labelledby="wb-title">
      <div className="wb__head" data-reveal>
        <span className="eyebrow">{pr.buildEyebrow}</span>
        <h2 className="wb__title" id="wb-title">{pr.buildCenter[0]}<br /><span className="accent">{pr.buildCenter[1]}</span></h2>
      </div>

      <ul className="wb__tags" aria-label={pr.buildListLabel}>
        {services.map((s, k) => (
          <li key={s.title} className={`wb__tag s${k}`} data-reveal style={{transitionDelay: `${k * 90}ms`}}>
            <Icon name="circleCheck" size={18} />
            <span>{s.title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
