import { siteName } from '@/app/site-name';
import type { Metadata } from 'next';
import { NetworkCourse } from '@/app/components/revision2027/NetworkCourse';
import { sections } from './model';
import { Guide } from './Parts';
import { AddressLab } from './AddressLabs';
import { SubnetExperience } from './SubnetExperience';
import { LanLab } from './CommunicationLabs';
import { NameQuiz } from './NameQuiz';
import { DnsJourney } from './DnsJourney';
import { FlowRoutes } from './FlowRoutes';
import './internet.css';
import './internet-revision.css';
import './internet-round3.css';
import './internet-round4.css';
import './internet-round5.css';
import '@/app/components/revision2027/tokens.css';
import '@/app/components/revision2027/layout.css';
import '@/app/components/revision2027/course.css';
import '@/app/components/revision2027/network-course.css';
import '@/app/components/revision2027/worksheet-popup.css';

const title = `05-02 インターネットの仕組み｜2027年度改訂版・${siteName}`;
const description = 'IPアドレス・DHCP・NAPT・サブネット・DNS・回線共有・経路表を、プリント08と連動した体験で学ぶ高校情報Ⅰの教材。';
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description, images: [] }, twitter: { title, description, images: [] } };

export default function InternetUnit() {
  return <main className="internet-unit network-course">
    <a className="in-skip" href="#addresses">学習内容へ進む</a>
    <NetworkCourse unit="05-02" title="インターネットの仕組み" pages="pp.130–135" print="08" sections={sections}
      previous={{ href: '/units/05-01/', label: 'ネットワークとプロトコル' }}
      footerNote="教科書 pp.130–135・プリント08の学習順序に合わせ、説明・図・操作画面を独自に作成しています。">
      <section className="in-intro u27-course-intro">
        <div className="u27-course-copy">
          <p className="eyebrow">UNIT 05-02 · HOW THE INTERNET WORKS</p>
          <div className="u27-course-badges"><span>教科書 pp.130–135 / プリント08</span><span>2027年度 改訂版</span></div>
          <h1>名前をたどり、<br /><em>あなたに届く。</em></h1>
          <p className="in-lead">同じWebページを、みんなで開けるのはなぜ？<br />住所と名前から、インターネットの仕組みを解き明かそう。</p>
        </div>
        <div className="u27-course-support">
          <Guide><b>家族と同時につないでも、返事が混ざらないのはなぜ？</b><p>見えない「対応表」と「問い合わせ」を、自分で動かして確かめよう。</p></Guide>
          <div className="in-mission"><small>今日のミッション</small><strong>名前から宛先を調べ、LANの外へ送り、返事を自分の端末へ戻せる理由を説明する。</strong></div>
        </div>
        <div className="in-paths u27-course-paths">
          <a href="#addresses"><b>住所の仕組みを知る</b><span>IPとLANの設定</span></a>
          <a href="#subnet"><b>範囲を計算する</b><span>マスクと接続台数</span></a>
          <a href="#dns"><b>名前から宛先を調べる</b><span>DNSの問い合わせ</span></a>
        </div>
        <p className="in-small u27-course-note">目安2時間。1時間目は学習1〜3、2時間目は学習4〜6です。図解はWeb上の模型です。pingの実習は実機で行います。下線からプリントの該当箇所を確認できます。</p>
      </section>
      <AddressLab />
      <LanLab />
      <SubnetExperience />
      <NameQuiz />
      <DnsJourney />
      <FlowRoutes />
    </NetworkCourse>
  </main>;
}
