import { siteName } from '@/app/site-name';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import arithmeticMascot from '@/public/images/03-01-mascot-arithmetic.png';
import { LogicGateLab } from './components/LogicGateLab';
import { CircuitCombinationLab } from './components/CircuitCombinationLab';
import { AdderLab } from './components/AdderLab';
import { BitwiseLab } from './components/BitwiseLab';
import { RevisionLayout } from '@/app/components/revision2027/RevisionLayout';
import { sections } from './components/lessonData';
import './logic.css';
import '@/app/components/revision2027/tokens.css';
import '@/app/components/revision2027/layout.css';
import '@/app/components/revision2027/course.css';
import '@/app/components/revision2027/foundation.css';
import './revision.css';
import '@/app/components/revision2027/worksheet-popup.css';

const title = `03-03 論理回路と論理演算｜2027年度改訂版・${siteName}`;
const description = '論理回路、真理値表、半加算回路、論理演算を、スイッチとビット操作で学ぶ高校情報Ⅰの教材。';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images: [] },
  twitter: { title, description, images: [] },
};

export default function LogicCircuitUnit() {
  return <main className="logic-unit">
    <a className="logic-skip" href="#gates">学習内容へ進む</a>
    <RevisionLayout
      header={<header className="site-header unit-header"><Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">01</span><span>{siteName}</span></Link><span className="lesson-progress">03-03 · 教科書 pp.76–79</span></header>}
      navigation={<nav className="u27-course-menu u27-foundation-menu" aria-label="単元内メニュー">
        <Link href="/">← 単元一覧</Link>
        <p>論理回路と論理演算</p>
        <small>教科書 pp.76–79 · プリント06</small>
        <ol>{sections.map(section => <li key={section.id}><a href={'#' + section.id}><span>{section.number}</span>{section.label}</a></li>)}</ol>
        <div className="nav-note"><b>記録・ログインなし</b><p>操作・解答は送信も保存もしません。再読み込みすると初めに戻ります。</p></div>
      </nav>}
    >
      <section className="logic-intro u27-course-intro">
        <div className="u27-course-copy">
          <p className="eyebrow">UNIT 03-03 · LOGIC CIRCUITS</p>
          <div className="u27-course-badges"><span>教科書 pp.76–79 / プリント06</span><span>2027年度 改訂版</span></div>
          <h1>0と1の判断だけで、<br />計算までできる？</h1>
          <p className="logic-lead">スイッチを動かし、信号の道をたどろう。<br />小さな判断を組み合わせると、2進数の加算へつながります。</p>
        </div>
        <div className="u27-course-support"><div className="logic-mission"><span>今日のミッション</span><strong>入力・回路・出力の関係を真理値表で説明し、回路の組み合わせが計算につながることを確かめる。</strong></div> <aside className="arithmetic-confession"> <Image src={arithmeticMascot} alt="演算装置くん" priority /> <div className="speech-balloon"><span>演算装置くんの告白</span><h2>ぼく、計算が得意そうに見えるでしょう？</h2><p>実は、ぼくが直接使っているのは<strong>AND・OR・NOTという3つの判断</strong>。それを何度も組み合わせて、足し算までやっているんだ。</p><p className="naughty-hint">でも本音を言うと、もっと楽をしたい。発展では<strong>NANDひとつを使い回す作戦</strong>も、こっそり見せるよ。</p></div> </aside><p className="metaphor-note">※演算装置くんの話は学習用の単純化です。実際のコンピュータは、多数の論理回路を集積した電子回路で処理します。</p></div>
        <div className="logic-paths u27-course-paths" aria-label="学び方を選ぶ"><a href="#gates"><span>基本から</span><b>スイッチと回路</b><small>1時間目</small></a><a href="#combinations"><span>しくみ重視</span><b>回路を組み合わせる</b><small>NANDの作戦</small></a><a href="#adders"><span>2時間目から</span><b>加算とビット操作</b><small>03-02から続く</small></a></div>
        <div className="logic-intro-note u27-course-note">目安2時間 · プリント06に対応 · Web上の模擬実験です。下線からプリントの該当箇所を確認できます。</div>
      </section>
      <LogicGateLab />
      <CircuitCombinationLab />
      <AdderLab />
      <BitwiseLab />
      <footer className="lesson-footer"><div><b>{siteName}</b><span>高校 情報Ⅰ · 03-03</span></div><p>プリントと教科書の学習順序に合わせ、説明・回路図・操作画面は本教材用に独自作成しています。</p><div><Link href="/third-party-notices.txt">第三者ライセンス</Link><Link href="/">単元一覧へ戻る ↑</Link></div></footer>
    </RevisionLayout>
  </main>;
}
