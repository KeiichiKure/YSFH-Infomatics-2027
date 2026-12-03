'use client';

import { useState } from 'react';
import { Frame } from './LessonParts';
import { SceneImage } from './SceneImage';
import './communication-methods.css';

const sentAt = '15:00';
const methods = [
  {
    name: '教室で発表',
    image: 'method-presentation',
    alt: '同じ教室で、地図を指して発表する生徒と、手を挙げて質問する生徒。',
    direct: true,
    receivePlace: '同じ教室',
    receiveAt: sentAt,
    explanation: '教室でのプレゼンテーションでは、地図を見せながら集合場所を伝えます。聞き手は、その場で分からないことを質問できます。',
  },
  {
    name: 'Web会議',
    image: 'method-web-meeting',
    alt: '学校の教室と自宅にいる二人が、それぞれノートパソコンを使って話す場面。',
    direct: false,
    receivePlace: '自宅',
    receiveAt: sentAt,
    explanation: 'Web会議では、離れた相手に画面越しで集合場所を伝えます。電話と同じく、相手と時刻を合わせてその場で聞き返せます。',
  },
  {
    name: 'メッセージ',
    image: 'method-messages',
    alt: '左は午後の教室でスマートフォンから送信する生徒。右は夜の自宅でメッセージを読む生徒。',
    direct: false,
    receivePlace: '自宅',
    receiveAt: '19:00',
    explanation: 'メッセージアプリで地図を送ると、相手は帰宅後に読んだり、見直したりできます。同じアプリでも、通話は離れた相手とその場で話すので、間接で同期です。',
  },
] as const;

const places = [
  { label: '直接', note: '対面で伝える', direct: true },
  { label: '間接', note: '機器などを介す', direct: false },
] as const;

const times = [
  { label: '同期', note: '同じ時刻', synchronous: true },
  { label: '非同期', note: '時間差', synchronous: false },
] as const;

export function CommunicationMethodsLab({ basePath }: { basePath: string }) {
  const [method, setMethod] = useState<(typeof methods)[number]>(methods[0]);
  const synchronous = method.receiveAt === sentAt;

  return <Frame id="communication-methods" title="場所と時刻で、伝え方を比べる">
    <div className="cm-method-stage">
      <div className="cm-method-picker">
        <table className="cm-method-matrix">
          <caption>表から場面を選ぼう</caption>
          <colgroup><col className="cm-method-matrix-axis" /><col /><col /></colgroup>
          <thead>
            <tr>
              <th className="cm-method-matrix-corner"><span>場所 →</span><span>時刻 ↓</span></th>
              {places.map(place => <th scope="col" key={place.label} data-active={place.direct === method.direct}>
                {place.label}<small>{place.note}</small>
              </th>)}
            </tr>
          </thead>
          <tbody>
            {times.map(time => <tr key={time.label}>
              <th scope="row" data-active={time.synchronous === synchronous}>{time.label}<small>{time.note}</small></th>
              {places.map(place => {
                const option = methods.find(item => item.direct === place.direct && (item.receiveAt === sentAt) === time.synchronous);
                return <td key={place.label}>
                  {option ? <button type="button" aria-pressed={option === method} aria-controls="cm-method-timing cm-method-example" onClick={() => setMethod(option)}>
                    <SceneImage name={option.image} alt="" basePath={basePath} />
                    <span>{option.name}</span>
                  </button> : <span className="cm-method-matrix-note"><span>対面の会話は</span><span>同期</span></span>}
                </td>;
              })}
            </tr>)}
          </tbody>
        </table>
        <div className="cm-method-flow" id="cm-method-timing" role="group" aria-label="選んだ場面での送り手と受け手の時刻と場所">
          <div><b>{synchronous ? '伝える' : '送る'}</b><time>{sentAt}</time><span>教室</span></div>
          <span className="cm-method-arrow" aria-hidden="true">→</span>
          <div><b>{synchronous ? '聞く' : '読む'}</b><time>{method.receiveAt}</time><span>{method.receivePlace}</span></div>
        </div>
      </div>

      <div className="cm-method-example" id="cm-method-example">
        <h4 className="cm-method-selection" aria-live="polite" aria-atomic="true">
          {method.name}<span><b>{method.direct ? '直接' : '間接'}</b>・<b>{synchronous ? '同期' : '非同期'}</b></span>
        </h4>
        <div className="cm-method-scene">
          <figure>
            <SceneImage name={method.image} alt={method.alt} basePath={basePath} />
            <figcaption>授業用の生成画像</figcaption>
          </figure>

          <p className="cm-task">{method.explanation}</p>
        </div>
      </div>
    </div>
  </Frame>;
}
