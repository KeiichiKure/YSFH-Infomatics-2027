'use client';

import { useLayoutEffect, useRef, useState } from 'react';

export type Base = 2 | 10 | 16;

const hexDigits = '0123456789ABCDEF';
const fourBitWeights = [8, 4, 2, 1];

function divisionSteps(value: number) {
  const steps: { dividend: number; quotient: number; remainder: number }[] = [];
  let dividend = value;
  do {
    const quotient = Math.floor(dividend / 2);
    steps.push({ dividend, quotient, remainder: dividend % 2 });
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

function NibbleConversion({ binary, hex, reverse = false, mapped, binaryReady = true }: {
  binary: string;
  hex: string;
  reverse?: boolean;
  mapped?: number;
  binaryReady?: boolean;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const scroller = useRef<HTMLOListElement>(null);
  const highlighted = useRef<HTMLLIElement>(null);
  const result = mapped === undefined ? hex : hex.slice(hex.length - mapped).padStart(hex.length, '·');

  useLayoutEffect(() => showWithin(scroller.current, highlighted.current), [mapped]);

  return (
    <section className="conversion-nibble-panel" aria-labelledby="conversion-nibble-title">
      <h4 id="conversion-nibble-title">{reverse ? '16進数1桁を4ビットに戻す' : '4ビットを16進数1桁にする'}</h4>
      <p>{reverse ? '1桁ずつ4ビットに置き換え、左からつなぎます。' : '右から4ビットずつ。左端は必要に応じて0で補います。'}</p>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} ref={scroller} tabIndex={mapped !== undefined && groups.length > 2 ? 0 : undefined}>
        {groups.map((group, index) => {
          const place = groups.length - index;
          const revealed = mapped === undefined || place <= mapped;
          const active = mapped === place;
          const bits = <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
            <span key={bitIndex} data-one={binaryReady && bit === '1'}><small>{fourBitWeights[bitIndex]}の位</small><b>{binaryReady ? bit : '·'}</b></span>
          ))}</div>;
          const amounts = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          const amount = Number.parseInt(hex[index], 16);
          const digit = <div className="conversion-nibble-digit"><span>16進数</span><strong>{revealed ? hex[index] : '·'}</strong></div>;
          const sum = reverse ? <><b>{amount}＝</b><span>{amounts.join('＋')}</span></> : <><span>{amounts.join('＋')}</span><b>＝{amount}</b></>;
          return (
            <li key={place} data-current={active || undefined} ref={active ? highlighted : undefined}>
              <span className="conversion-nibble-place">右から{place}組目</span>
              {reverse ? digit : bits}
              <div className="conversion-nibble-sum">
                {revealed ? sum : <span>1が立つ桁の重みを足す</span>}
              </div>
              <span className="conversion-nibble-arrow" aria-hidden="true">↓</span>
              {reverse ? bits : digit}
            </li>
          );
        })}
      </ol>
      <p className="conversion-nibble-result"><span>左から順に並べると</span><strong>{reverse ? groups.join(' ') : result}</strong><span>{reverse ? '（2進数）' : '（16進数）'}</span></p>
    </section>
  );
}

function DecimalWalkthrough({ value, binary, hex }: { value: number; binary: string; hex: string }) {
  const [stepIndex, setStepIndex] = useState(0);
  const steps = divisionSteps(value);
  const total = steps.length + hex.length;
  const divisionIndex = Math.min(stepIndex, steps.length - 1);
  const step = steps[divisionIndex];
  const mapped = Math.max(0, stepIndex + 1 - steps.length);
  const resultBits = steps.slice(0, divisionIndex + 1).reverse().map(item => item.remainder).join('');
  const history = useRef<HTMLDivElement>(null);
  const historyHead = useRef<HTMLTableSectionElement>(null);
  const latestRow = useRef<HTMLTableRowElement>(null);

  useLayoutEffect(() => showWithin(history.current, latestRow.current, historyHead.current?.offsetHeight), [divisionIndex]);

  return (
    <div className="decimal-walkthrough" data-activity-workspace data-activity-align="start">
      <div className="conversion-step-controls" aria-label="進法変換の手順">
        <button type="button" className="text-button" onClick={() => setStepIndex(stepIndex - 1)} disabled={stepIndex === 0}>← 前へ</button>
        <button type="button" className="check-button" onClick={() => setStepIndex(stepIndex + 1)} disabled={stepIndex === total - 1}>次へ →</button>
        <output>{stepIndex + 1} / {total}</output>
        <button type="button" className="text-button" onClick={() => setStepIndex(0)} disabled={stepIndex === 0}>最初から</button>
      </div>
      <div className="decimal-conversion-methods">
        <section className="conversion-division-panel" aria-labelledby="conversion-division-title">
          <h4 id="conversion-division-title">2で割り、余りを集める</h4>
          <div className="conversion-division-flow" key={divisionIndex}>
            <div className="conversion-dividend" data-transferred={divisionIndex > 0}><span>割られる数</span><strong>{step.dividend}</strong></div>
            <span className="conversion-division-symbol">÷ 2 ＝</span>
            <div className="conversion-quotient"><span>商</span><strong>{step.quotient}</strong></div>
            <div className="conversion-remainder"><span>余り</span><strong>{step.remainder}</strong></div>
          </div>
          <p className="conversion-division-next">{step.quotient > 0 ? <><b>次は商の {step.quotient}</b> を2で割ります。</> : <>商が0になったら、余りを<b>下から上へ</b>読みます。</>}</p>
          <div className="conversion-built-bits">
            <span>余りを右から並べた2進数</span>
            <strong key={divisionIndex}><em>{resultBits[0]}</em>{resultBits.slice(1)}</strong>
          </div>
          <div ref={history} className="conversion-division-history" tabIndex={0} role="region" aria-label="2で割った記録">
            <table aria-label="2で割った記録">
              <thead ref={historyHead}><tr><th scope="col">回</th><th scope="col">割られる数</th><th scope="col">商</th><th scope="col">余り ↑</th></tr></thead>
              <tbody>{steps.slice(0, divisionIndex + 1).map((item, index) => (
                <tr key={index} ref={index === divisionIndex ? latestRow : undefined} aria-current={index === divisionIndex ? 'step' : undefined}>
                  <th scope="row">{index + 1}</th><td>{item.dividend}</td><td>{item.quotient}</td><td><b>{item.remainder}</b></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
        <NibbleConversion binary={binary} hex={hex} mapped={mapped} binaryReady={step.quotient === 0} />
      </div>
      <p className="base-count-assistive" role="status">
        {mapped > 0 ? `右から${mapped}組目、${binary.slice(binary.length - 4 * mapped, binary.length - 4 * (mapped - 1))}は16進数の${hex[hex.length - mapped]}。`
          : `${divisionIndex + 1}回目、${step.dividend}を2で割ると、商は${step.quotient}、余りは${step.remainder}。`}
      </p>
    </div>
  );
}

function WeightCards({ digits, base, value, onDigitChange }: {
  digits: string;
  base: 2 | 16;
  value: number;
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
                <b>{index > 0 && <span>＋</span>}{number * weight}</b>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="conversion-weights-total">合計 <strong>{value}</strong>（10進数）</p>
    </section>
  );
}

export function ConversionWalkthrough({ value, base, binary, hex, onDigitChange }: {
  value: number;
  base: Base;
  binary: string;
  hex: string;
  onDigitChange: (index: number, digit: string) => void;
}) {
  if (base === 10) return <DecimalWalkthrough key={`${value}-${binary.length}`} value={value} binary={binary} hex={hex} />;

  return (
    <div className="radix-walkthrough" data-compact={base === 16 && hex.length === 2} data-activity-workspace data-activity-align="start">
      <WeightCards digits={base === 2 ? binary : hex} base={base} value={value} onDigitChange={onDigitChange} />
      <NibbleConversion binary={binary} hex={hex} reverse={base === 16} />
    </div>
  );
}
