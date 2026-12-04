'use client';
import { useEffect, useRef, useState } from 'react';
import { Section, Note } from './LessonParts';
import { CommunicationMethodsLab } from './CommunicationMethodsLab';

const deploymentUrl = /^https:\/\/script\.google\.com\/(?:macros|a\/macros\/(?:[a-z0-9-]+\.)+[a-z0-9-]+)\/s\/[A-Za-z0-9_-]+\/exec$/;
type PollConnection = { local: string; channel: string; google?: { href: string; embedSrc?: string } };

export function TimePlaceLab({ basePath }: { basePath: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [connection, setConnection] = useState<PollConnection | null>(null);
  const [localMode] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('poll') === 'local');
  const [height, setHeight] = useState(450);
  const [frameAttempt, setFrameAttempt] = useState(0);
  const [frameReady, setFrameReady] = useState(false);
  useEffect(() => {
    const channel = crypto.randomUUID();
    const embedQuery = `channel=${channel}&parentOrigin=${encodeURIComponent(location.origin)}`;
    const local = `${basePath}/02-04-poll/index.html?${embedQuery}`;
    let active = true;
    let opening: ReturnType<typeof setTimeout> | undefined;
    fetch(`${basePath}/02-04-poll/config.json`).then(r => r.json()).then(config => {
      let google: PollConnection['google'];
      if (
        config && typeof config === 'object' &&
        'schoolYear' in config && config.schoolYear === 2027 &&
        'webAppUrl' in config && typeof config.webAppUrl === 'string' && deploymentUrl.test(config.webAppUrl)
      ) {
        const href = config.webAppUrl;
        google = href.startsWith('https://script.google.com/a/macros/')
          ? { href }
          : { href, embedSrc: `${href}?${embedQuery}` };
      }
      if (active) {
        const delay = !localMode && google?.embedSrc ? Math.random() * 4000 : 0;
        opening = setTimeout(() => { if (active) setConnection({ local, google, channel }); }, delay);
      }
    }).catch(() => { if (active) setConnection({ local, channel }); });
    return () => { active = false; clearTimeout(opening); };
  }, [basePath, localMode]);
  useEffect(() => {
    if(!connection?.google?.embedSrc||localMode||frameReady||frameAttempt>=4)return;
    const retry=setTimeout(()=>setFrameAttempt(n=>n+1),30000+Math.random()*6000);
    return()=>clearTimeout(retry);
  },[connection,localMode,frameReady,frameAttempt]);
  useEffect(() => {
    if (!connection || (!localMode && !connection.google?.embedSrc)) return;
    const receive = (event: MessageEvent) => {
      const local = event.origin === location.origin && event.source === frame.current?.contentWindow;
      const google = event.origin === 'https://script.google.com' || event.origin === 'https://script.googleusercontent.com' || /^https:\/\/[a-z0-9-]+(?:\.|-)script\.googleusercontent\.com$/.test(event.origin);
      if ((!local && !google) || event.data?.channel !== connection.channel) return;
      if (event.data?.type === 'cm-poll-align') { frame.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (event.data?.type !== 'cm-poll-height') return;
      setFrameReady(true);
      if (Number.isFinite(event.data.height) && event.data.height >= 200 && event.data.height <= 30000) setHeight(Math.ceil(event.data.height));
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [connection, localMode]);
  const google = localMode ? undefined : connection?.google;
  const schoolApp = google && !google.embedSrc ? google : undefined;
  const source = localMode ? connection?.local : google?.embedSrc && `${google.embedSrc}&loadAttempt=${frameAttempt}`;
  return <Section number={1} question="送り手と受け手は対面している？ 同じ時刻にやり取りする？ 表の場面を見比べて確かめよう。">
    <CommunicationMethodsLab basePath={basePath} />
    <div id="time-place-lab" className="cm-poll-embed">
      {schoolApp ? <div className="cm-poll-status cm-school-poll">
        <h3>この場面なら、どう伝える？</h3>
        <p>学校のGoogleアカウントで投票・結果閲覧ができます。</p>
        <a href={schoolApp.href} target="_blank" rel="noreferrer">投票画面を開く（別タブ）</a>
      </div> : source ? <iframe key={source} ref={frame} src={source} title="伝え方の投票・理由共有" style={{ width: '100%', height, border: 0, display: 'block' }} /> : <p className="cm-poll-status" role="status">{connection ? '2027年度の集計先を準備中です。現在は投票・結果閲覧を利用できません。' : '投票画面を準備しています…'}</p>}
      {google?.embedSrc&&!frameReady&&frameAttempt>=4&&<p role="status">投票画面の接続に時間がかかっています。<button type="button" onClick={()=>setFrameAttempt(0)}>接続を再確認する</button></p>}
    </div>
    <p className="cm-summary"><b>課題1〜4は自由に選べます。</b>教員など、投票しない方は「投票せずに結果を見る」から確認できます。投票したら「もう一度投票する」で考え直そう。人数の多さで正解は決まりません。</p>
    <Note title="参加・共有について"><p>全体投票はコード不要です。テーマを選んで方法と任意の理由を送信すると、2027年度の全クラスの票と匿名の理由を表示します。自分のクラスの結果を比べるときは、先生の指定した4桁コードを入力します。Google版はGoogleスプレッドシートに保存し、終了した授業の票も全体に蓄積します。名前や実際の個人の事情は書かないでください。同じブラウザからの修正は票を増やしません。別の端末・ブラウザでは別の参加者として扱われます。</p><p>直接・非同期も選べますが、対面での会話自体は同期です。組合せの提案は理由に書き、投票後の整理で確かめよう。</p>{google?.embedSrc && <p><a href={google.href} target="_blank" rel="noreferrer">投票画面を別のタブで開く</a></p>}<p>どちらの参加方法でも、課題1〜4と考え直しは自分で選べます。集計は表示中に約10〜16秒おきに自動更新し、「最新の結果に更新」でも確認できます。先生による課題の切替・投票の締切操作は不要です。</p></Note>
  </Section>;
}
