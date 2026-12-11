import { siteName } from '@/app/site-name';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import thinkingMascot from '@/public/mascots/student-thinking.png';
import { HardwareLab } from './components/HardwareLab';
import { SoftwareLab } from './components/SoftwareLab';
import { OsPurposeLab } from './components/OsPurposeLab';
import { IoTLab } from './components/IoTLab';
import { RevisionLayout } from '@/app/components/revision2027/RevisionLayout';
import { sections } from './components/lessonData';
import './hardware.css';
import '@/app/components/revision2027/tokens.css';
import '@/app/components/revision2027/layout.css';
import '@/app/components/revision2027/course.css';
import '@/app/components/revision2027/foundation.css';
import './revision.css';
import '@/app/components/revision2027/worksheet-popup.css';

const title = `03-01 ハードウェアとソフトウェア｜2027年度改訂版・${siteName}`;
const description = '機器・OS・アプリの協力を、接続、印刷、ファイル、IoTの模擬実験で学ぶ高校情報Ⅰの教材。';

export const metadata: Metadata = {
  title, description, robots: { index: false, follow: false },
  openGraph: { title, description, images: [] },
  twitter: { title, description, images: [] },
};

export default function HardwareSoftwareUnit() {
  return <main className="hw-unit">
    <a className="hw-skip" href="#hardware">学習内容へ進む</a>
    <RevisionLayout
      header={<header className="site-header unit-header"> <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">01</span><span>{siteName}</span></Link> <span className="lesson-progress">03-01 · 教科書 pp.68–71</span> </header>}
      navigation={<nav className="u27-course-menu u27-foundation-menu" aria-label="単元内メニュー">
        <Link href="/">← 単元一覧</Link>
        <p>ハードウェアとソフトウェア</p>
        <small>教科書 pp.68–71 · プリント04</small>
        <ol>{sections.map(section => <li key={section.id}><a href={'#' + section.id}><span>{section.number}</span>{section.label}</a></li>)}</ol>
        <div className="nav-note"><b>記録・ログインなし</b><p>操作・解答は送信も保存もしません。再読み込みすると初めに戻ります。</p></div>
      </nav>}
    >
      <section className="lesson-intro u27-course-intro">
        <div className="u27-course-copy">
          <p className="eyebrow">UNIT 03-01 · HARDWARE & SOFTWARE</p>
          <div className="u27-course-badges"><span>教科書 pp.68–71 / プリント04</span><span>2027年度 改訂版</span></div>
          <h1>タップの先で、<br />何が動いている？</h1>
          <p className="hw-lead">画面の操作から、機器が動くまで。<br />ハードウェア・OS・アプリの「協力」を、動かして確かめよう。</p>
        </div>
        <div className="u27-course-support"><div className="mission-box"><span>今日のミッション</span><strong>機器・OS・アプリがどう協力するかを、身近な操作を例に説明できる。</strong></div> <aside className="mascot-guide"><Image src={thinkingMascot} alt="考えている生徒のマスコット" priority /><p><b>「誰と誰をつなぐ？」が手がかり。</b><span>予想して、試して、プリントへ。わからなくなったら、何度でも戻って大丈夫。</span></p></aside></div>
        <div className="learning-paths u27-course-paths" aria-label="学び方を選ぶ"><a href="#hardware"><span>はじめて</span><b>装置と接続から</b><small>おすすめ</small></a><a href="#software"><span>しくみ重視</span><b>OSの仲介を体験</b><small>プリント連動</small></a><a href="#iot"><span>身近な活用</span><b>スマートホームを試す</b><small>IoT</small></a></div>
        <div className="hw-intro-note u27-course-note">目安50分 · プリント04に対応 · Web上の模擬実験です。下線からプリントの該当箇所を確認できます。</div>
      </section>
      <HardwareLab />
      <SoftwareLab />
      <OsPurposeLab />
      <IoTLab />
      <footer className="lesson-footer"><div><b>{siteName}</b><span>高校 情報Ⅰ · 03-01</span></div><p>プリントと教科書の学習順序に合わせ、説明・図解・操作画面は本教材用に独自作成しています。</p><div><Link href="/third-party-notices.txt">第三者ライセンス</Link><Link href="/">単元一覧へ戻る ↑</Link></div></footer>
    </RevisionLayout>
  </main>;
}
