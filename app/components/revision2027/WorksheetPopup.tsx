'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
export type WorksheetExcerpt = {
  number?: string;
  label?: string;
  sentence: string;
  note?: string;
};

function excerptText(text: string) {
  const [before, term, after] = text.split('|');
  return term === undefined ? before : <>{before}<mark className="worksheet-term-answer">{term}</mark>{after}</>;
}

export function WorksheetPopup({ worksheet, text, excerpt }: { worksheet: string; text: string; excerpt: WorksheetExcerpt }) {
  const { number, label, sentence, note } = excerpt;
  const popupId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number>(undefined);
  const pinned = useRef(false);
  const [open, setOpen] = useState(false);

  function cancelClose() {
    window.clearTimeout(closeTimer.current);
  }

  const positionPopup = useCallback(() => {
    const anchor = triggerRef.current?.getBoundingClientRect();
    const popup = popupRef.current;
    if (!anchor || !popup?.matches(':popover-open')) return;
    const { clientWidth, clientHeight } = document.documentElement;
    if (anchor.bottom <= 0 || anchor.top >= clientHeight) {
      popup.hidePopover();
      return;
    }
    const margin = 12;
    const gap = 6;
    const { width, height } = popup.getBoundingClientRect();
    const center = anchor.left + anchor.width / 2;
    const left = Math.max(margin, Math.min(center - width / 2, clientWidth - width - margin));
    const below = anchor.bottom + gap;
    const top = below + height + margin <= clientHeight ? below : anchor.top - height - gap;
    popup.style.left = `${left}px`;
    popup.style.top = `${Math.max(margin, Math.min(top, clientHeight - height - margin))}px`;
  }, []);

  function reveal() {
    cancelClose();
    const popup = popupRef.current;
    if (!popup) return;
    if (!popup.matches(':popover-open')) popup.showPopover();
    positionPopup();
  }

  function closeAfterLeaving() {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      if (pinned.current || triggerRef.current?.matches(':hover, :focus-visible')) return;
      const popup = popupRef.current;
      if (popup?.matches(':popover-open') && !popup.matches(':hover')) popup.hidePopover();
    }, 180);
  }

  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', positionPopup);
    window.addEventListener('scroll', positionPopup, true);
    return () => {
      window.removeEventListener('resize', positionPopup);
      window.removeEventListener('scroll', positionPopup, true);
    };
  }, [open, positionPopup]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="worksheet-term-trigger"
        popoverTarget={popupId}
        aria-expanded={open}
        aria-describedby={popupId}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') reveal();
        }}
        onPointerLeave={closeAfterLeaving}
        onFocus={event => {
          const trigger = event.currentTarget;
          if (!trigger.matches(':focus-visible')) return;
          const { top, bottom } = trigger.getBoundingClientRect();
          if (bottom <= 0 || top >= document.documentElement.clientHeight) {
            trigger.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          }
          reveal();
        }}
        onBlur={closeAfterLeaving}
        onClick={event => {
          event.preventDefault();
          const popup = popupRef.current;
          if (pinned.current && popup?.matches(':popover-open')) {
            popup.hidePopover();
            return;
          }
          pinned.current = true;
          reveal();
        }}
      >{text}</button>
      <span
        ref={popupRef}
        id={popupId}
        className="worksheet-term-popup"
        role="tooltip"
        popover="auto"
        onPointerEnter={cancelClose}
        onPointerLeave={closeAfterLeaving}
        onToggle={event => {
          const visible = event.currentTarget.matches(':popover-open');
          if (!visible) pinned.current = false;
          setOpen(visible);
        }}
      >
        <span className="worksheet-term-source">プリント{worksheet}{number && '　空欄' + number}</span>
        {label && <span className="worksheet-term-label">{excerptText(label)}</span>}
        <span className="worksheet-term-excerpt">{excerptText(sentence)}</span>
        {note && <span className="worksheet-term-note">{note}</span>}
      </span>
    </>
  );
}
