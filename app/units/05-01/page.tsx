import { siteName } from '@/app/site-name';
import type { Metadata } from 'next';
import Image from 'next/image';
import thinking from '@/public/mascots/student-thinking.png';
import { NetworkCourse } from '@/app/components/revision2027/NetworkCourse';
import { NetworkLab, ServerLab, ProtocolLab } from './NetworkExperience';
import { sections } from './worksheet';
import './network.css';
import '@/app/components/revision2027/tokens.css';
import '@/app/components/revision2027/layout.css';
import '@/app/components/revision2027/course.css';
import '@/app/components/revision2027/network-course.css';
import '@/app/components/revision2027/worksheet-popup.css';

const title = `05-01 ネットワークとプロトコル｜2027年度改訂版・${siteName}`;
const description = 'LAN・サーバ・TCP/IP・ヘッダの働きを、接続とデータ転送の体験で学ぶ高校情報Ⅰの教材。';
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description, images: [] }, twitter: { title, description, images: [] } };

export default function NetworkUnit() {
  return <main className="net-unit network-course">
    <a className="net-skip" href="#network">学習内容へ進む</a>
    <NetworkCourse unit="05-01" title="ネットワークとプロトコル" pages="pp.124–129" print="07" sections={sections}
      footerNote="教科書 pp.124–129・プリント07の学習順序に合わせ、説明・図・操作画面を独自に作成しています。">
      <section className="net-intro u27-course-intro">
        <div className="u27-course-copy">
          <p className="eyebrow">UNIT 05-01 · NETWORK &amp; PROTOCOL</p>
          <div className="u27-course-badges"><span>教科書 pp.124–129 / プリント07</span><span>2027年度 改訂版</span></div>
          <h1>つながる、その先で。<br /><em>データはどう届く？</em></h1>
          <p className="net-lead">機器をつなぎ、サーバに依頼し、データの旅をたどろう。<br />見えない通信を、ひとつずつ見えるしくみに。</p>
        </div>
        <div className="u27-course-support">
          <div className="net-guide"><Image src={thinking} alt="疑問を持つ生徒のマスコット" priority /><div><b>Wi-Fiにつながっているのに、Webページが開かないのはなぜ？</b><p>つながっている場所と、止まっている場所を分けて考えてみよう。</p></div></div>
          <div className="net-mission"><small>今日のミッション</small><strong>機器・サーバ・通信のルールが協力して、データを届けるしくみを説明する。</strong></div>
        </div>
        <div className="net-paths u27-course-paths">
          <a href="#network"><b>ネットワークをつなぐ</b><span>機器とデータの行き先</span></a>
          <a href="#servers"><b>サーバに依頼する</b><span>依頼先と返事の違い</span></a>
          <a href="#protocol"><b>通信のルールを調べる</b><span>4層とデータの旅</span></a>
        </div>
        <p className="net-small u27-course-note">目安50分。すべてWeb上の模擬実験です。下線からプリントの該当箇所を確認できます。</p>
      </section>
      <NetworkLab />
      <ServerLab />
      <ProtocolLab />
    </NetworkCourse>
  </main>;
}
