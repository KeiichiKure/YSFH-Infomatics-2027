'use client';

import { useRef, useState, type ReactNode } from 'react';
import { keepActivityVisible } from '../../../components/revision2027/RevisionLayout';

export function LessonLayout({ navigation, children }: { navigation: ReactNode; children: ReactNode }) {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  return (
    <div className="lesson-layout" data-navigation={navigationOpen ? 'visible' : 'hidden'} onKeyDown={event => {
      if (event.key === 'Escape' && navigationOpen) {
        setNavigationOpen(false);
        toggleRef.current?.focus();
      }
    }}>
      <div className="lesson-toolbar" ref={toolbarRef}>
        <div className="lesson-toolbar-inner">
          <button
            ref={toggleRef}
            type="button"
            className="navigation-toggle"
            aria-controls="unit-section-navigation"
            aria-expanded={navigationOpen}
            onClick={() => setNavigationOpen(open => !open)}
          >
            <span aria-hidden="true">{navigationOpen ? '〈' : '☰'}</span>
            {navigationOpen ? '項目一覧を隠す' : '項目一覧を表示'}
          </button>
          <div id="unit-section-navigation" className="lesson-navigation" hidden={!navigationOpen} onClick={event => {
            if ((event.target as HTMLElement).closest('a[href^="#"]')) {
              setNavigationOpen(false);
              toggleRef.current?.focus();
            }
          }}>
            {navigation}
          </div>
        </div>
      </div>
      <div className="lesson-shell" onClick={event => keepActivityVisible(event, toolbarRef.current)}>
        {children}
      </div>
    </div>
  );
}
