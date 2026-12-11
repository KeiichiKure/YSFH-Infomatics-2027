import { siteName } from '@/app/site-name';
import type { Metadata } from 'next';
import Link from 'next/link';
import { NetworkCourse } from '@/app/components/revision2027/NetworkCourse';
import { sections } from './model';
import { Guide } from './LessonParts';
import { WebLesson, MailLesson } from './JourneyLabs';
import { RisksLesson, MalwareLesson, DefensesLesson, ParityLesson } from './SecurityLabs';
import '../05-02/internet.css';
import './security.css';
import '@/app/components/revision2027/tokens.css';
import '@/app/components/revision2027/layout.css';
import '@/app/components/revision2027/course.css';
import '@/app/components/revision2027/network-course.css';
import '@/app/components/revision2027/worksheet-popup.css';

const title = `05-03 Webページとネットワークセキュリティ｜2027年度改訂版・${siteName}`;
const description = 'Web閲覧・メール送受信の流れと、ネットワークセキュリティ、誤り検出をプリント09と連動して学ぶ教材。';
export const metadata: Metadata = { title, description, robots: { index: false, follow: false }, openGraph: { title, description, images: [] }, twitter: { title, description, images: [] } };

export default function NetworkSecurityUnit() {
  return <main className="internet-unit security-unit network-course">
    <a className="in-skip" href="#web">学習内容へ進む</a>
    <NetworkCourse unit="05-03" title="Webページとネットワークセキュリティ" pages="pp.136–141" print="09" sections={sections}
      previous={{ href: '/units/05-02/', label: 'インターネットの仕組み' }}
      footerNote="教科書 pp.136–141・プリント09に対応。図・操作画面は教材用に作成しています。">
      <section className="in-intro u27-course-intro">
        <div className="u27-course-copy">
          <p className="eyebrow">UNIT 05-03 · WEB, MAIL &amp; SECURITY</p>
          <div className="u27-course-badges"><span>教科書 pp.136–141 / プリント09</span><span>2027年度 改訂版</span></div>
          <h1>届くしくみを知り、<br /><em>安全を考える。</em></h1>
          <p className="in-lead">Webページもメールも、相手の場所を調べて道を進む。<br />その通信と情報を、どう守ればよいだろう？</p>
        </div>
        <div className="u27-course-support">
          <Guide><b>05-02で育てた経路表は、何を届けるときにも使える？</b><p>Webの要求とメールを同じ道の図で追い、届いた後の違いを見てみよう。</p></Guide>
          <div className="in-mission"><small>今日のミッション</small><strong>Webとメールの流れを説明し、脅威に応じた対策と誤り検出の限界を選べるようになる。</strong></div>
        </div>
        <div className="in-paths u27-course-paths">
          <a href="#web"><small>1時間目</small><b>届くしくみ</b><span>Webとメール</span></a>
          <a href="#risks"><small>2時間目</small><b>脅威を見分ける</b><span>方針・不正アクセス・マルウェア</span></a>
          <a href="#defenses"><small>3時間目</small><b>守る・確かめる</b><span>制御と誤り検出</span></a>
        </div>
        <p className="in-small u27-course-note">目安3時間。図と通信は学習用の模型です。<Link className="in-text-link" href="/units/05-02/#routing-lab">05-02「経路表を育てる」</Link>を振り返ることもできます。下線からプリントの該当箇所を確認できます。</p>
      </section>
      <WebLesson />
      <MailLesson />
      <RisksLesson />
      <MalwareLesson />
      <DefensesLesson />
      <ParityLesson />
    </NetworkCourse>
  </main>;
}
