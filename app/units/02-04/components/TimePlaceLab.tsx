'use client';
import { useEffect, useRef, useState } from 'react';
import { Section, Note } from './LessonParts';
import { CommunicationMethodsLab } from './CommunicationMethodsLab';

const deploymentUrl = /^https:\/\/script\.google\.com\/(?:macros|a\/macros\/(?:[a-z0-9-]+\.)+[a-z0-9-]+)\/s\/[A-Za-z0-9_-]+\/exec$/;
type PollConnection = { local: string; channel: string; google?: string };

export function TimePlaceLab({ basePath }: { basePath: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [connection, setConnection] = useState<PollConnection | null>(null);
  const [localMode] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('poll') === 'local');
  const [height, setHeight] = useState(450);
  const [frameAttempt, setFrameAttempt] = useState(0);
  const [frameReady, setFrameReady] = useState(false);
  const [waitingTooLong, setWaitingTooLong] = useState(false);
  const embedSrc = localMode ? connection?.local : connection?.google;
  const source = embedSrc && `${embedSrc}&loadAttempt=${frameAttempt}`;
  const pending = Boolean(source && !frameReady);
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
        google = `${config.webAppUrl}?${embedQuery}`;
      }
      if (active) {
        const delay = !localMode && google ? Math.random() * 4000 : 0;
        opening = setTimeout(() => { if (active) setConnection({ local, google, channel }); }, delay);
      }
    }).catch(() => { if (active) setConnection({ local, channel }); });
    return () => { active = false; clearTimeout(opening); };
  }, [basePath, localMode]);
  useEffect(() => {
    if (!embedSrc || frameReady) return;
    const notice = setTimeout(() => setWaitingTooLong(true), 8000);
    const retry = !localMode && frameAttempt < 4 ? setTimeout(() => setFrameAttempt(n => n + 1), 30000 + Math.random() * 6000) : undefined;
    return () => { clearTimeout(notice); clearTimeout(retry); };
  }, [embedSrc, localMode, frameReady, frameAttempt]);
  useEffect(() => {
    if (!connection || (!localMode && !connection.google)) return;
    const receive = (event: MessageEvent) => {
      const local = event.origin === location.origin && event.source === frame.current?.contentWindow;
      const google = event.origin === 'https://script.google.com' || event.origin === 'https://script.googleusercontent.com' || /^https:\/\/[a-z0-9-]+(?:\.|-)script\.googleusercontent\.com$/.test(event.origin);
      if ((!local && !google) || event.data?.channel !== connection.channel) return;
      if (event.data?.type === 'cm-poll-align') { frame.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (event.data?.type !== 'cm-poll-height' || !Number.isFinite(event.data.height) || event.data.height < 200 || event.data.height > 30000) return;
      setFrameReady(true);
      setHeight(Math.ceil(event.data.height));
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [connection, localMode]);
  return <Section number={1} question="送り手と受け手は対面している？ 同じ時刻にやり取りする？ 表の場面を見比べて確かめよう。">
    <CommunicationMethodsLab basePath={basePath} />
    <div id="time-place-lab" className="cm-poll-embed">
      {source ? <iframe
        key={source}
        ref={frame}
        src={source}
        title="伝え方の投票・理由共有"
        className={pending ? 'cm-poll-pending' : undefined}
        aria-hidden={pending || undefined}
        tabIndex={pending ? -1 : undefined}
        style={{ width: '100%', height, border: 0, display: 'block' }}
      /> : <p className="cm-poll-status" role="status">{connection ? '2027年度の集計先を準備中です。現在は投票・結果閲覧を利用できません。' : '投票画面を準備しています…'}</p>}
      {pending && <div className="cm-poll-status">
        <p role="status">{waitingTooLong ? '投票画面を表示できていません。' : '投票画面を読み込んでいます…'}</p>
        {waitingTooLong && !localMode && <p>学校のGoogleアカウントにログイン済みのブラウザーで再読み込みしてください。</p>}
        {waitingTooLong && <button type="button" onClick={() => {
          setWaitingTooLong(false);
          setFrameAttempt(attempt => (attempt + 1) % 5);
        }}>投票欄を再読み込み</button>}
      </div>}
    </div>
    <p className="cm-summary"><b>課題1〜4は自由に選べます。</b>教員など、投票しない方は「投票せずに結果を見る」から確認できます。投票したら「もう一度投票する」で考え直そう。人数の多さで正解は決まりません。</p>
    <Note title="参加・共有について"><p>全体投票はコード不要です。テーマを選んで方法と任意の理由を送信すると、2027年度の全クラスの票と匿名の理由を表示します。自分のクラスの結果を比べるときは、先生の指定した4桁コードを入力します。Google版はGoogleスプレッドシートに保存し、終了した授業の票も全体に蓄積します。名前や実際の個人の事情は書かないでください。同じブラウザからの修正は票を増やしません。別の端末・ブラウザでは別の参加者として扱われます。</p><p>直接・非同期も選べますが、対面での会話自体は同期です。組合せの提案は理由に書き、投票後の整理で確かめよう。</p><p>どちらの参加方法でも、課題1〜4と考え直しは自分で選べます。集計は表示中に約10〜16秒おきに自動更新し、「最新の結果に更新」でも確認できます。先生による課題の切替・投票の締切操作は不要です。</p></Note>
  </Section>;
}
