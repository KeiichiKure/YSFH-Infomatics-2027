'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import arithmeticMascot from '@/public/images/03-01-mascot-arithmetic.png';

export type Base = 2 | 10 | 16;

const hexDigits = '0123456789ABCDEF';
const fourBitWeights = [8, 4, 2, 1];

function divisionSteps(value: number, divisor: 2 | 16) {
  const steps: { dividend: number; quotient: number; remainder: number }[] = [];
  let dividend = value;
  do {
    const quotient = Math.floor(dividend / divisor);
    steps.push({ dividend, quotient, remainder: dividend % divisor });
    dividend = quotient;
  } while (dividend > 0);
  return steps;
}

function showWithin(scroller: HTMLElement | null, item: HTMLElement | null, topInset = 0) {
  if (!scroller || !item) return;
  const bounds = scroller.getBoundingClientRect();
  const target = item.getBoundingClientRect();
  const offset = target.top < bounds.top + topInset
    ? target.top - bounds.top - topInset
    : Math.max(0, target.bottom - bounds.bottom);
  if (offset) scroller.scrollTo({ top: scroller.scrollTop + offset, behavior: 'instant' });
}

function NibbleConversion({ binary, hex, reverse = false, mapped }: {
  binary: string;
  hex: string;
  reverse?: boolean;
  mapped: number;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const scroller = useRef<HTMLOListElement>(null);
  const highlighted = useRef<HTMLLIElement>(null);
  const result = reverse
    ? groups.map((group, index) => index >= groups.length - mapped ? group : '····').join(' ')
    : hex.slice(hex.length - mapped).padStart(hex.length, '·');

  useLayoutEffect(() => showWithin(scroller.current, highlighted.current), [mapped]);

  return (
    <section className="conversion-nibble-panel" aria-labelledby="conversion-nibble-title">
      <h4 id="conversion-nibble-title">{reverse ? '16進数1桁を4ビットに戻す' : '4ビットを16進数1桁にする'}</h4>
      <p>{reverse ? '1桁ずつ4ビットに置き換え、左からつなぎます。' : '右から4ビットずつ。左端は必要に応じて0で補います。'}</p>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} ref={scroller} tabIndex={groups.length > 2 ? 0 : undefined}>
        {groups.map((group, index) => {
          const place = groups.length - index;
          const revealed = place <= mapped;
          const active = mapped === place;
          const showBits = !reverse || revealed;
          const bits = <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
            <span key={bitIndex} data-one={showBits && bit === '1'}><small>{fourBitWeights[bitIndex]}の位</small><b>{showBits ? bit : '·'}</b></span>
          ))}</div>;
          const amounts = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          const amount = Number.parseInt(hex[index], 16);
          const digit = <div className="conversion-nibble-digit"><span>16進数</span><strong>{reverse || revealed ? hex[index] : '·'}</strong></div>;
          const sum = reverse ? <><b>{amount}＝</b><span>{amounts.join('＋')}</span></> : <><span>{amounts.join('＋')}</span><b>＝{amount}</b></>;
          return (
            <li key={place} data-current={active || undefined} ref={active ? highlighted : undefined}>
              <span className="conversion-nibble-place">右から{place}組目</span>
              {reverse ? digit : bits}
              <div className="conversion-nibble-sum">
                {revealed ? sum : <span>{reverse ? '対応する4ビットを求める' : '1が立つ桁の重みを足す'}</span>}
              </div>
              <span className="conversion-nibble-arrow" aria-hidden="true">↓</span>
              {reverse ? bits : digit}
            </li>
          );
        })}
      </ol>
      <p className="conversion-nibble-result"><span>左から順に並べると</span><strong>{result}</strong><span>{reverse ? '（2進数）' : '（16進数）'}</span></p>
    </section>
  );
}

function StepControls({ index, max, onChange }: { index: number; max: number; onChange: (next: number) => void }) {
  return (
    <div className="conversion-step-controls" role="group" aria-label="進法変換の手順">
      <button type="button" className="text-button" onClick={() => onChange(index - 1)} disabled={index === 0}>← 前へ</button>
      <button type="button" className="check-button" onClick={() => onChange(index + 1)} disabled={index === max}>次へ →</button>
      <output>{index + 1} / {max + 1}</output>
      <button type="button" className="text-button" onClick={() => onChange(0)} disabled={index === 0}>最初から</button>
    </div>
  );
}

function Coach({ message }: { message: string }) {
  return (
    <div className="conversion-coach">
      <Image src={arithmeticMascot} alt="" sizes="72px" />
      <div><b>演算装置くん</b><p role="status">{message}</p></div>
    </div>
  );
}

function DecimalWalkthrough({ value, target, binary, hex }: { value: number; target: 2 | 16; binary: string; hex: string }) {
  const [index, setIndex] = useState(0);
  const steps = divisionSteps(value, target);
  const length = steps.length;
  const divided = Math.min(index, length);
  const step = steps[Math.max(0, divided - 1)];
  const read = Math.min(length, Math.max(0, index - length));
  const mapped = Math.max(0, index - 2 * length);
  const raw = steps.slice(length - read).reverse().map(item => hexDigits[item.remainder]).join('');
  const result = target === 2 ? binary : hex;
  const activeRow = read ? length - read : divided - 1;
  const history = useRef<HTMLDivElement>(null);
  const historyHead = useRef<HTMLTableSectionElement>(null);
  const latestRow = useRef<HTMLTableRowElement>(null);

  useLayoutEffect(() => showWithin(history.current, latestRow.current, historyHead.current?.offsetHeight), [activeRow, mapped]);

  const digit = hexDigits[step.remainder];
  const remainder = digit === String(step.remainder) ? digit : step.remainder + '（' + digit + '）';
  const reverse = target === 16;
  let message = value + 'を' + target + '進数に直そう。' + target + 'で割って、商と余りを調べよう。';
  if (divided > 0) {
    message = step.dividend + 'を' + target + 'で割ると、商は' + step.quotient + '、余りは' + remainder + '。' +
      (step.quotient > 0 ? '次は商の' + step.quotient + 'を' + target + 'で割ってみよう。' : '商が0になったね。余りを下の行から順に読もう。');
  }
  if (read > 0 && read < length) message = '余りの' + raw.slice(-1) + 'を書いたよ。次は1行上の余りを読んで、右につなごう。';
  if (read === length) message = '余りを下から読むと' + raw + '。これが' + target + '進数だよ。' +
    (reverse ? '今度は1桁ずつ4ビットに戻して、2進数も出してみよう。' : '今度は右から4ビットずつまとめて、16進数も出してみよう。');
  if (mapped > 0) message = mapped === hex.length
    ? '変換した桁を左からつなげば完成だよ。最初の数を割り直さなくても、もう一方の進法を求められたね。'
    : reverse ? '右から1桁ずつ、対応する4ビットに置き換えよう。' : '右から4ビットずつ、対応する16進数1桁に置き換えよう。';

  return (
    <div className="decimal-walkthrough" data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={2 * length + hex.length} onChange={setIndex} />
      <Coach message={message} />
      <div className="decimal-conversion-methods">
        <section className="conversion-division-panel" aria-labelledby="conversion-division-title">
          <h4 id="conversion-division-title">{target}で割り、余りを集める</h4>
          <div className="conversion-division-flow" key={divided}>
            <div className="conversion-dividend" data-transferred={divided > 1}><span>割られる数</span><strong>{step.dividend}</strong></div>
            <span className="conversion-division-symbol">÷ {target} ＝</span>
            <div className="conversion-quotient"><span>商</span><strong>{divided ? step.quotient : '—'}</strong></div>
            <div className="conversion-remainder"><span>余り</span><strong>{divided ? remainder : '—'}</strong></div>
          </div>
          <div ref={history} className="conversion-division-history" tabIndex={0} role="region" aria-label={target + 'で割った記録'}>
            <table aria-label={target + 'で割った記録'}>
              <thead ref={historyHead}><tr><th scope="col">回</th><th scope="col">割られる数</th><th scope="col">商</th><th scope="col">余り ↑</th></tr></thead>
              <tbody>{steps.slice(0, divided).map((item, row) => (
                <tr key={row} ref={row === activeRow ? latestRow : undefined} aria-current={row === activeRow ? 'step' : undefined} data-reading={(read > 0 && row >= activeRow) || undefined}>
                  <th scope="row">{row + 1}</th><td>{item.dividend}</td><td>{item.quotient}</td><td><b>{item.remainder < 10 ? item.remainder : item.remainder + ' → ' + hexDigits[item.remainder]}</b></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
        {mapped > 0 ? <NibbleConversion binary={reverse ? binary : raw.padStart(binary.length, '0')} hex={reverse ? raw.padStart(hex.length, '0') : hex} reverse={reverse} mapped={mapped} /> : (
          <section className="conversion-nibble-panel">
            <h4>余りを下から上へ読む</h4>
            <p>商が0になった行から、余りを順番に右へ並べます。</p>
            {target === 16 && <p>余りが10〜15なら、A〜Fに置き換えます。</p>}
            <div className="conversion-built-bits">
              <span>{read === length ? target + '進数の答え' : '読み取った数字'}</span>
              <strong>{raw ? <>{raw.slice(0, -1)}<em key={read}>{raw.slice(-1)}</em></> : '—'}</strong>
            </div>
            {read === length && result !== raw && <p>{binary.length}ビットにそろえると <strong className="conversion-number">{result}</strong></p>}
          </section>
        )}
      </div>
      {mapped > 0 && <p className="conversion-primary-result">{value}（10進数） → <strong>{result}</strong>（{target}進数）</p>}
    </div>
  );
}

function WeightCards({ digits, base, value, stage, onDigitChange }: {
  digits: string;
  base: 2 | 16;
  value: number;
  stage: number;
  onDigitChange: (index: number, digit: string) => void;
}) {
  return (
    <section className="conversion-weights" aria-labelledby="conversion-weights-title">
      <h4 id="conversion-weights-title">桁の重みを足して10進数にする</h4>
      <p>{base === 2 ? '1の桁は位の重みを、0の桁は0を足します。スイッチを押して確かめよう。' : '数字の値に位の重みを掛けて足します。A〜Fの値は10〜15です。'}</p>
      <ol className="conversion-place-cards" data-extended={digits.length > 8}>
        {[...digits].map((digit, index) => {
          const power = digits.length - 1 - index;
          const weight = base ** power;
          const number = Number.parseInt(digit, base);
          return (
            <li key={power} data-active={number > 0}>
              <span className="conversion-place-weight">{weight}<small> の位</small></span>
              {base === 2 ? (
                <button type="button" className="conversion-digit-face" aria-label={`${weight}の位、現在${digit}`} aria-pressed={number === 1}
                  onClick={() => onDigitChange(index, number === 0 ? '1' : '0')}><b>{digit}</b><small>2<sup>{power}</sup></small></button>
              ) : (
                <label className="conversion-digit-face"><select aria-label={`${weight}の位の16進数字`} value={digit} onChange={event => onDigitChange(index, event.target.value)}>
                  {[...hexDigits].map(option => <option key={option}>{option}</option>)}
                </select><small>16<sup>{power}</sup></small></label>
              )}
              <div className="conversion-place-addend">
                {base === 16 && <small>{number} × {weight}</small>}
                <b>{index > 0 && <span>＋</span>}{stage > 0 ? number * weight : '—'}</b>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="conversion-weights-total">合計 <strong>{stage === 2 ? value : '—'}</strong>（10進数）</p>
    </section>
  );
}

function RadixWalkthrough({ value, base, target, binary, hex, onDigitChange }: {
  value: number;
  base: 2 | 16;
  target: Base;
  binary: string;
  hex: string;
  onDigitChange: (index: number, digit: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const weights = target === 10;
  const max = weights ? 2 : hex.length;
  const weightMessages = ['まず、それぞれの数字と位の重みを見よう。', '各桁の数字に位の重みを掛けると、足す値が出るよ。', '各桁が表す値を全部足そう。合計が10進数だよ。'];
  let message = base === 2 ? '右から4ビットずつ区切って、1組を16進数1桁にしよう。' : '16進数の1桁ずつを、対応する4ビットに置き換えよう。';
  if (index > 0) message = index === max ? '変換した桁を左からつなげば完成だよ。' : '右から順に、次の組も変換してみよう。';
  if (weights) message = weightMessages[index];

  return (
    <div className="radix-walkthrough" data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={max} onChange={setIndex} />
      <Coach message={message} />
      {weights
        ? <WeightCards digits={base === 2 ? binary : hex} base={base} value={value} stage={index} onDigitChange={onDigitChange} />
        : <NibbleConversion binary={binary} hex={hex} reverse={base === 16} mapped={index} />}
    </div>
  );
}

export function ConversionWalkthrough({ value, base, target, width, onDigitChange }: {
  value: number;
  base: Base;
  target: Base;
  width: number;
  onDigitChange: (index: number, digit: string) => void;
}) {
  const binary = value.toString(2).padStart(width, '0');
  const hex = value.toString(16).toUpperCase().padStart(width / 4, '0');

  if (base === 10) return <DecimalWalkthrough value={value} target={target === 16 ? 16 : 2} binary={binary} hex={hex} />;
  return <RadixWalkthrough value={value} base={base} target={target} binary={binary} hex={hex} onDigitChange={onDigitChange} />;
}
