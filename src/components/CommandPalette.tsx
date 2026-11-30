import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { profile, sections } from '../content/resume';
import { scrollToTarget, lockScroll } from '../lib/scroll';
import { toggleTheme } from '../lib/theme';
import { copyText, toast } from '../lib/toast';
import { emit, EVT } from '../lib/events';
import { Icon } from './Icon';
import './CommandPalette.css';

interface Item {
  id: string;
  group: 'Navigate' | 'Actions' | 'Links';
  label: string;
  hint?: string;
  keywords?: string;
  run: () => void;
}

const resumeUrl = `./${profile.resumePdf}`;
const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

function buildItems(): Item[] {
  return [
    { id: 'top', group: 'Navigate', label: 'Back to top', hint: '00', keywords: 'home hero start', run: () => scrollToTarget(0) },
    ...sections.map<Item>((s) => ({
      id: s.id,
      group: 'Navigate',
      label: s.label,
      hint: s.index,
      keywords: s.id,
      run: () => scrollToTarget(`#${s.id}`),
    })),
    { id: 'theme', group: 'Actions', label: 'Toggle light / dark theme', keywords: 'mode color appearance', run: () => toggleTheme() },
    {
      id: 'copy',
      group: 'Actions',
      label: 'Copy email address',
      hint: profile.email,
      keywords: 'mail contact',
      run: async () => toast((await copyText(profile.email)) ? 'Email copied to clipboard' : profile.email),
    },
    { id: 'resume', group: 'Actions', label: 'Download résumé (PDF)', keywords: 'cv resume pdf', run: () => openUrl(resumeUrl) },
    {
      id: 'throw',
      group: 'Actions',
      label: 'Play: throw the skills around',
      hint: 'physics',
      keywords: 'game fun skills stack physics throw',
      run: () => {
        scrollToTarget('#stack');
        window.setTimeout(() => emit(EVT.throw, { on: true }), 1300);
      },
    },
    { id: 'linkedin', group: 'Links', label: 'LinkedIn', hint: '↗', keywords: 'social profile', run: () => openUrl(profile.links.linkedin) },
    { id: 'github', group: 'Links', label: 'GitHub', hint: '↗', keywords: 'code repos', run: () => openUrl(profile.links.github) },
    { id: 'email', group: 'Links', label: 'Write an email', hint: '↗', keywords: 'mail contact', run: () => { window.location.href = `mailto:${profile.email}`; } },
  ];
}

const ICON: Record<string, string | undefined> = { linkedin: 'linkedin', github: 'github' };

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const items = useMemo(buildItems, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((i) => `${i.label} ${i.keywords ?? ''} ${i.group}`.toLowerCase().includes(s));
  }, [q, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(EVT.palette, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(EVT.palette, onOpen);
    };
  }, []);

  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      lastFocus.current = document.activeElement as HTMLElement | null;
      lockScroll(true);
      setQ('');
      setIdx(0);
      requestAnimationFrame(() => input.current?.focus());
    } else if (wasOpen.current) {
      wasOpen.current = false;
      lockScroll(false);
      lastFocus.current?.focus?.({ preventScroll: true });
      lastFocus.current = null;
    }
  }, [open]);

  useEffect(() => setIdx(0), [q]);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [idx]);

  const run = (item: Item | undefined) => {
    if (!item) return;
    setOpen(false);
    // Let the palette close and scroll unlock before acting.
    window.setTimeout(item.run, 60);
  };

  const onInputKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => (i + 1) % Math.max(1, filtered.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => (i - 1 + filtered.length) % Math.max(1, filtered.length)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(filtered[idx]); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  };

  if (!open) return null;

  let lastGroup = '';
  return (
    <div className="cmdk" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="cmdk__panel" role="dialog" aria-modal="true" aria-label="Command menu">
        <div className="cmdk__search">
          <span className="cmdk__prompt accent" aria-hidden="true">&gt;</span>
          <input
            ref={input}
            autoFocus
            className="cmdk__input"
            placeholder="Type a command or jump to a section…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onInputKey}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={filtered[idx] ? `cmdk-${filtered[idx].id}` : undefined}
            aria-autocomplete="list"
            spellCheck={false}
          />
          <kbd className="cmdk__esc">esc</kbd>
        </div>
        <ul className="cmdk__list" id="cmdk-list" role="listbox" ref={list} aria-label="Commands">
          {filtered.length === 0 && <li className="cmdk__empty">No matches for “{q}”.</li>}
          {filtered.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <li key={item.id} role="none">
                {header && <div className="cmdk__group label" aria-hidden="true">{header}</div>}
                <div
                  id={`cmdk-${item.id}`}
                  role="option"
                  aria-selected={i === idx}
                  className="cmdk__item"
                  onMouseMove={() => setIdx(i)}
                  onClick={() => run(item)}
                >
                  <span className="cmdk__icon" aria-hidden="true">
                    {ICON[item.id] ? <Icon name={ICON[item.id]!} size={14} /> : <i />}
                  </span>
                  <span className="cmdk__label">{item.label}</span>
                  {item.hint && <span className="cmdk__hint">{item.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="cmdk__foot label">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span className="cmdk__brand">am<span className="accent">://</span></span>
        </div>
      </div>
    </div>
  );
}
