'use client';
import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import {Icon} from './Icon';

/**
 * A styled single-select (WAI-ARIA "select-only combobox"): a button that opens
 * a listbox. Focus stays on the button; arrows, Home/End and type-ahead move the
 * highlight, Enter/Space choose, Escape closes. The value is submitted through a
 * hidden input named `name`, so it reads like a native <select> in FormData.
 */
type Props = {
  id?: string;
  name: string;
  /** [submitted value, visible label] */
  options: [string, string][];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** Id of the visible <label>; or give ariaLabel when there is none. */
  labelledBy?: string;
  ariaLabel?: string;
  className?: string;
  /** Shorter text for the closed button, e.g. just "+91" for a country code. */
  buttonText?: string;
};

export function Dropdown({id, name, options, value, onChange, placeholder, labelledBy, ariaLabel, className, buttonText}: Props) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({s: '', t: 0});

  const selected = options.findIndex(([v]) => v === value);
  const shown = selected >= 0 ? buttonText ?? options[selected][1] : placeholder ?? '';

  const show = () => {
    setHi(selected >= 0 ? selected : 0);
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i][0]);
    setOpen(false);
    btn.current?.focus();
  };

  // Close on a press anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({block: 'nearest'});
  }, [open, hi]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) show(); else setHi((h) => Math.min(last, h + 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) show(); else setHi((h) => Math.max(0, h - 1));
        return;
      case 'Home':
        if (open) { e.preventDefault(); setHi(0); }
        return;
      case 'End':
        if (open) { e.preventDefault(); setHi(last); }
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) choose(hi); else show();
        return;
      case 'Escape':
        if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
        return;
      case 'Tab':
        if (open) setOpen(false);
        return;
    }
    // Type-ahead: jump to the first option starting with what was typed.
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      typed.current = {s: (now - typed.current.t < 700 ? typed.current.s : '') + e.key.toLowerCase(), t: now};
      const i = options.findIndex(([, l]) => l.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) { if (!open) setOpen(true); setHi(i); }
    }
  };

  return (
    <div className={`dd ${open ? 'open' : ''} ${className ?? ''}`} ref={root}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={btn}
        id={id}
        type="button"
        role="combobox"
        className={`dd__btn ${selected < 0 ? 'is-empty' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy ? `${labelledBy} ${id ?? ''}`.trim() : undefined}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-activedescendant={open ? `${uid}-o${hi}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span className="dd__val">{shown}</span>
        <Icon name="chevronDown" size={16} className="dd__chev" />
      </button>
      <ul className="dd__list" id={listId} role="listbox" ref={list} tabIndex={-1} aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : ariaLabel} data-lenis-prevent>
        {options.map(([v, l], i) => (
          <li
            key={v}
            id={`${uid}-o${i}`}
            data-i={i}
            role="option"
            aria-selected={i === selected}
            className={`${i === hi ? 'hi' : ''} ${i === selected ? 'sel' : ''}`}
            onPointerMove={() => setHi(i)}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
          >
            <span>{l}</span>
            {i === selected && <Icon name="check" size={15} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
