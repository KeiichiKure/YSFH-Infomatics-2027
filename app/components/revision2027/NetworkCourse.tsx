import { siteName } from '@/app/site-name';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { RevisionLayout } from './RevisionLayout';

type Props = {
  unit: string;
  title: string;
  pages: string;
  print: string;
  sections: readonly (readonly [string, string])[];
  previous?: { href: string; label: string };
  footerNote: string;
  children: ReactNode;
};

export function NetworkCourse({ unit, title, pages, print, sections, previous, footerNote, children }: Props) {
  return <RevisionLayout
    header={<header className="site-header unit-header">
      <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">01</span><span>{siteName}</span></Link>
      <span className="lesson-progress">{unit} · 教科書 {pages}</span>
    </header>}
    navigation={<nav className="u27-course-menu" aria-label="単元内メニュー">
      <Link href="/">← 単元一覧</Link>
      <p>{title}</p>
      <small>教科書 {pages} · プリント{print}</small>
      <ol>{sections.map(([id, label], index) => <li key={id}>
        <a href={'#' + id}><span>{index + 1}</span>{label}</a>
      </li>)}</ol>
      <div className="nav-note"><b>記録・ログインなし</b><p>操作と解答は外部へ送信せず、保存もしません。再読み込みすると最初に戻ります。</p></div>
      {previous && <Link href={previous.href}>前の単元　{previous.label}</Link>}
    </nav>}
  >
    {children}
    <footer className="lesson-footer">
      <div><b>{siteName}</b><span>高校 情報Ⅰ · {unit}</span></div>
      <p>{footerNote}</p>
      <div><Link href="/third-party-notices.txt">第三者ライセンス</Link><Link href="/">単元一覧へ戻る ↑</Link></div>
    </footer>
  </RevisionLayout>;
}
