'use client';
import {useEffect, useRef, useState} from 'react';
import {useI18n} from '@/i18n/I18nProvider';
import {prefersReducedMotion} from '@/hooks/useReducedMotion';
import {clamp, easeInOutCubic, range} from '@/lib/math';
import {onFrame} from '@/lib/scroll';
import {Icon} from '../Icon';
import {LaunchScreen} from './Hero';

/**
 * Bottlenecks → what we build. One pinned scene, scrubbed by scroll:
 *
 *   entering     the hero's phone flies down into the centre of this scene as
 *                the section scrolls up under the hero (see the flight below)
 *   0.06 – 0.42  the four bottlenecks pop in around it one at a time; each adds
 *                a "Blocked" row on the phone
 *   0.44         they are struck through
 *   0.52         every label flips over to what we build (a fifth joins), the
 *                heading changes and the phone's rows turn "Fixed"
 *   0.56 – 0.96  each service lights up in turn
 *
 * The flight: while this section's top travels from the bottom of the viewport
 * to the top, a fixed "flight" phone is drawn at a blend of the hero phone's
 * live box and this scene's phone box (both measured every frame), and this
 * one's screen fades in over the hero's. The two real phones are
 * hidden meanwhile, so one phone appears to leave the hero and land here. The
 * heading stays hidden until the phone has passed its place, then fades in. Both
 * phones share one design size (300 × 610), so the swap at either end is exact.
 *
 * Only the flight is written per frame; the steps are a little React
 * state that changes about a dozen times, and CSS animates between them.
 * Phones get the same steps with the labels stacked and the phone below them.
 * Screen readers get the two lists as plain lists.
 */

const SHOW_AT = 0.06, SHOW_STEP = 0.09;
const STRIKE_AT = 0.44, BUILD_AT = 0.52;
const ON_AT = 0.56, ON_STEP = 0.08;
/** Decorative phone rows, one per bottleneck (English UI, like the other mock-ups). */
const ROWS = ['Requirements', 'User experience', 'Integrations', 'Post-launch plan'];

type Stage = {shown: number; strike: boolean; build: boolean; on: number};
const START: Stage = {shown: 0, strike: false, build: false, on: -1};
/** The phone's design size; the hero phone (.lphone) has the same. */
const PW = 300;

/** This scene's phone screen at a given step. */
function CheckScreen({st}: {st: Stage}) {
  const live = st.build;
  return (
    <div className="bn__scr">
      <div className="phone__status"><span>9:41</span><i /><span style={{display: 'flex', gap: 4}}><Icon name="signal" size={12} /><Icon name="battery" size={14} /></span></div>
      <div>
        <div className="small">Launch control</div>
        <b className="bn__st">{live ? 'Your app is live.' : st.shown ? `${st.shown} blocker${st.shown > 1 ? 's' : ''} found` : 'Checking your project…'}</b>
      </div>
      <ul className="bn__rows">
        {ROWS.map((name, k) => {
          const state = live ? 'ok' : k < st.shown ? 'bad' : 'wait';
          return (
            <li key={name} className={state}>
              <span>{name}</span>
              <em>{state === 'ok' ? 'Fixed' : state === 'bad' ? 'Blocked' : '—'}</em>
            </li>
          );
        })}
      </ul>
      <div className={`bn__go ${live ? 'on' : ''}`}>
        <span>Release 1.0</span>
        <b>{live ? 'Live' : 'On hold'}</b>
      </div>
      <div className="tabbar"><Icon name="house" size={17} /><Icon name="bars" size={17} /><Icon name="message" size={17} /><Icon name="settings" size={17} /></div>
    </div>
  );
}

function stageAt(p: number): Stage {
  const shown = p < SHOW_AT ? 0 : Math.min(4, Math.floor((p - SHOW_AT) / SHOW_STEP) + 1);
  const build = p >= BUILD_AT;
  return {shown, strike: p >= STRIKE_AT, build, on: build && p >= ON_AT ? Math.min(4, Math.floor((p - ON_AT) / ON_STEP)) : -1};
}

export function Problems() {
  const {t} = useI18n();
  const pr = t.problems;
  const services = t.services.items;
  const scene = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const flightHere = useRef<HTMLDivElement>(null);
  const [st, setSt] = useState<Stage>(START);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    let key = '';
    let flying = false;
    const land = (t: number) => {
      // t = 0: still in the hero; 1: landed here. Only the flight shows in between.
      const hero = document.querySelector<HTMLElement>('.lh .lphone');
      // The heading waits until the phone has passed through its place, then fades in as it lands.
      const head = scene.current?.querySelector<HTMLElement>('.bn__head');
      if (head) {
        const h = reduced ? 1 : range(t, 0.72, 1);
        head.style.opacity = h.toFixed(3);
        head.style.translate = `0 ${((1 - h) * 24).toFixed(1)}px`;
      }
      const fl = flight.current!, here = phone.current!;
      const mid = t > 0 && t < 1 && !reduced && hero !== null;
      if (hero) hero.style.visibility = mid || t >= 1 ? 'hidden' : '';
      here.style.visibility = mid || t <= 0 ? 'hidden' : '';
      if (!mid) {
        if (flying) { fl.style.visibility = 'hidden'; flying = false; }
        if (reduced) { here.style.visibility = ''; if (hero) hero.style.visibility = ''; }
        return;
      }
      flying = true;
      const a = hero!.getBoundingClientRect(), b = here.getBoundingClientRect();
      const k = easeInOutCubic(t);
      const x = a.left + (b.left - a.left) * k;
      const y = a.top + (b.top - a.top) * k;
      const w = a.width + (b.width - a.width) * k;
      fl.style.visibility = 'visible';
      fl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(w / PW).toFixed(4)})`;
      const swap = range(t, 0.4, 0.55);
      flightHere.current!.style.opacity = swap.toFixed(3);
    };

    return onFrame(() => {
      const el = scene.current;
      if (!el) return;
      const vh = innerHeight;
      const r = el.getBoundingClientRect();
      land(clamp((vh - r.top) / vh));
      if (r.bottom < 0 || r.top > vh) return;

      const span = el.offsetHeight - vh;
      const s = stageAt(span > 0 ? clamp(-r.top / span) : 1);
      const k = `${s.shown}|${s.strike}|${s.build}|${s.on}`;
      if (k !== key) { key = k; setSt(s); }
    });
  }, []);

  const slots = [0, 1, 2, 3, 4];
  const live = st.build;

  return (
    <>
    {/* The phone in flight from the hero to this scene (fixed; see above). */}
    <div className="phone-flight" ref={flight} aria-hidden="true" dir="ltr">
      <div className="phone-flight__scr"><LaunchScreen /></div>
      <div className="phone-flight__scr" ref={flightHere} style={{opacity: 0}}><CheckScreen st={START} /></div>
    </div>
    <section id="problems" ref={scene} className={`bn ${st.strike ? 'is-strike' : ''} ${live ? 'is-build' : ''}`} aria-labelledby="bn-title">
      <div className="bn__pin">
        <div className="bn__bg" aria-hidden="true" />

        <div className="bn__head">
          <div className="bn__h bn__h--a" aria-hidden={live || undefined}>
            <span className="eyebrow">{pr.eyebrow}</span>
            <h2 className="bn__title" id="bn-title">{pr.center[0]}<br />{pr.center[1]}</h2>
          </div>
          <div className="bn__h bn__h--b" aria-hidden={!live || undefined}>
            <span className="eyebrow">{pr.buildEyebrow}</span>
            <p className="bn__title">{pr.buildCenter[0]}<br /><span className="accent">{pr.buildCenter[1]}</span></p>
          </div>
        </div>

        <div className="bn__phone" ref={phone} aria-hidden="true" dir="ltr">
          <CheckScreen st={st} />
        </div>

        <div className="bn__labels" aria-hidden="true">
          {slots.map((k) => {
            const problem = pr.items[k]?.title;
            const service = services[k]?.title;
            const shown = live ? Boolean(service) : k < st.shown;
            return (
              <div key={k} className={`bn__slot s${k} ${shown ? 'in' : ''} ${st.on === k ? 'on' : ''}`} style={{transitionDelay: live ? `${k * 70}ms` : undefined}}>
                <div className="bn__card" style={{transitionDelay: live ? `${k * 70}ms` : undefined}}>
                  <span className={`bn__face bn__face--p ${problem ? '' : 'is-empty'}`}>
                    <Icon name="alert" size={18} /><span className="bn__txt">{problem}</span>
                  </span>
                  <span className="bn__face bn__face--s">
                    <span className="bn__ok"><Icon name="check" size={13} /></span><span className="bn__txt">{service}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <ul className="sr-only" aria-label={pr.listLabel}>{pr.items.map((it) => <li key={it.title}>{it.title} {it.body}</li>)}</ul>
        <ul className="sr-only" aria-label={pr.buildListLabel}>{services.map((it) => <li key={it.title}>{it.title}: {it.body}</li>)}</ul>
      </div>
    </section>
    </>
  );
}
