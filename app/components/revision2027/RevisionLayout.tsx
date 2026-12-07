'use client';

import { useId, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';

function keepActivityVisible(event: SyntheticEvent<HTMLElement>) {
  if (!(event.target instanceof Element) || window.innerWidth < 960) return;
  const selector = event.type === 'change' ? 'select, input[type="range"], input[type="checkbox"]' : 'button:not(.worksheet-term-trigger,[data-activity-jump])';
  const workspace = event.target.closest(selector)?.closest<HTMLElement>('[data-activity-workspace]');
  const toolbar = event.currentTarget.previousElementSibling;
  if (!workspace) return;

  window.requestAnimationFrame(() => {
    const bounds = workspace.getBoundingClientRect();
    const top = Math.max(0, toolbar?.getBoundingClientRect().bottom ?? 0) + 8;
    const bottom = window.innerHeight - 8;
    if (bounds.height > bottom - top) return;
    const alignStart = workspace.dataset.activityAlign === 'start' && bounds.bottom > bottom;
    const offset = bounds.top < top || alignStart ? bounds.top - top : Math.max(0, bounds.bottom - bottom);
    if (Math.abs(offset) >= 1) window.scrollBy({ top: offset, behavior: 'instant' });
  });
}

export function RevisionLayout({ header, navigation, children }: {
  header?: ReactNode; navigation: ReactNode; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  return <div className="unit-2027" onKeyDown={event => {
    if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); }
  }}>
    {header}
    <div className="u27-toolbar"><div className="u27-toolbar-inner">
      <button className="u27-toggle" ref={toggle} type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(v => !v)}>
        <span aria-hidden="true">{open ? '〈' : '☰'}</span>{open ? '項目一覧を隠す' : '項目一覧を表示'}
      </button>
      <div className="u27-menu" id={menuId} hidden={!open} onClick={event => {
        if ((event.target as HTMLElement).closest('a[href^="#"]')) { setOpen(false); toggle.current?.focus(); }
      }}>{navigation}</div>
    </div></div>
    <article className="u27-content" onClick={keepActivityVisible} onChange={keepActivityVisible}>{children}</article>
  </div>;
}
