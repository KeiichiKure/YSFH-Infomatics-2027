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

export function CommunicationMethodsLab({ basePath }: { basePath: string }) {
  const [selected, setSelected] = useState(0);
  const method = methods[selected];
  const synchronous = method.receiveAt === sentAt;

  return <Frame id="communication-methods" title="3つの伝え方を比べる">
    <div className="cm-tabs cm-method-tabs" role="group" aria-label="集合場所の伝え方">
      {methods.map((option, index) => <button
        key={option.image}
        type="button"
        aria-pressed={selected === index}
        aria-controls="cm-method-example"
        onClick={() => setSelected(index)}
      >{option.name}</button>)}
    </div>

    <div className="cm-method-stage" id="cm-method-example">
      <figure>
        <SceneImage name={method.image} alt={method.alt} basePath={basePath} />
        <figcaption>授業用の生成画像</figcaption>
      </figure>

      <div className="cm-method-details">
        <dl className="cm-method-axes" aria-live="polite" aria-atomic="true">
          <div>
            <dt>場所</dt>
            <dd><b>{method.direct ? '直接' : '間接'}</b>{method.direct ? '同じ場所で対面' : '機器やサービスを介す'}</dd>
          </div>
          <div>
            <dt>時刻</dt>
            <dd><b>{synchronous ? '同期' : '非同期'}</b>{synchronous ? 'その場で受け取る' : '後から受け取る'}</dd>
          </div>
        </dl>

        <div className="cm-method-flow" role="group" aria-label="送り手と受け手の時刻と場所">
          <div><b>{synchronous ? '伝える' : '送る'}</b><time>{sentAt}</time><span>教室</span></div>
          <span className="cm-method-arrow" aria-hidden="true">→</span>
          <div><b>{synchronous ? '聞く' : '読む'}</b><time>{method.receiveAt}</time><span>{method.receivePlace}</span></div>
        </div>

        <p className="cm-task">{method.explanation}</p>
      </div>
    </div>
  </Frame>;
}
