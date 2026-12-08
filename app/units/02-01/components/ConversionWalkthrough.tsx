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

function showWithin(scroller: HTMLElement | null, item: HTMLElement | null) {
  if (!scroller || !item) return;
  const bounds = scroller.getBoundingClientRect();
  const target = item.getBoundingClientRect();
  const offset = target.top < bounds.top
    ? target.top - bounds.top
    : Math.max(0, target.bottom - bounds.bottom);
  if (offset) scroller.scrollTo({ top: scroller.scrollTop + offset, behavior: 'instant' });
}

function HexToBinaryGroups({ binary, hex, mapped }: {
  binary: string;
  hex: string;
  mapped: number;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const scroller = useRef<HTMLOListElement>(null);
  const highlighted = useRef<HTMLLIElement>(null);
  const result = groups.map((group, index) => index >= groups.length - mapped ? group : '····').join(' ');

  useLayoutEffect(() => showWithin(scroller.current, highlighted.current), [mapped]);

  return (
    <section className="conversion-nibble-panel" aria-labelledby="conversion-nibble-title">
      <h4 id="conversion-nibble-title">16進数1桁を4ビットに戻す</h4>
      <p>1桁ずつ4ビットに置き換え、左からつなぎます。</p>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} ref={scroller} tabIndex={groups.length > 2 ? 0 : undefined}>
        {groups.map((group, index) => {
          const place = groups.length - index;
          const revealed = place <= mapped;
          const active = mapped === place;
          const bits = <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
            <span key={bitIndex} data-one={revealed && bit === '1'}><small>{fourBitWeights[bitIndex]}の位</small><b>{revealed ? bit : '·'}</b></span>
          ))}</div>;
          const amounts = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          const amount = Number.parseInt(hex[index], 16);
          return (
            <li key={place} data-current={active || undefined} ref={active ? highlighted : undefined}>
              <span className="conversion-nibble-place">右から{place}組目</span>
              <div className="conversion-nibble-digit"><span>16進数</span><strong>{hex[index]}</strong></div>
              <div className="conversion-nibble-sum">
                {revealed ? <><b>{amount}＝</b><span>{amounts.join('＋')}</span></> : <span>対応する4ビットを求める</span>}
              </div>
              <span className="conversion-nibble-arrow" aria-hidden="true">↓</span>
              {bits}
            </li>
          );
        })}
      </ol>
      <p className="conversion-nibble-result">左から順に並べると <strong>{result}</strong>（2進数）</p>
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

export function ConversionIntro() {
  return (
    <aside className="conversion-coach conversion-intro" id="conversion-start-guide">
      <Image src={arithmeticMascot} alt="" sizes="72px" />
      <div><b>演算装置くんと計算してみよう</b><p>たとえば「120」を入力して「2進数にする」を選んでみよう。「開始」を押すと、割り算から答えが出るまで僕が一手ずつ案内するよ。</p></div>
    </aside>
  );
}

function ForwardNibbles({ binary, stage, rawLength = binary.length }: { binary: string; stage: number; rawLength?: number }) {
  const groups = binary.match(/.{4}/g) ?? [];
  const place = Math.max(0, Math.ceil((stage - 1) / 3));
  const phase = stage < 2 ? 0 : ((stage - 2) % 3) + 1;
  const digits = groups.map((group, index) => {
    const position = groups.length - index;
    return position < place || (position === place && phase === 3) ? hexDigits[Number.parseInt(group, 2)] : '·';
  });
  const scroller = useRef<HTMLOListElement>(null);
  const active = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => showWithin(scroller.current, active.current), [place, stage]);

  return (
    <section className="conversion-nibble-panel conversion-forward-panel" aria-labelledby="conversion-forward-title">
      <div className="conversion-forward-heading">
        <h4 id="conversion-forward-title">16進数の作り方</h4>
        <span>{binary.length}ビットにそろえ、右から4ビットずつ区切る。{rawLength < binary.length ? '色のついた0は左端に補ったビットです。' : ''}</span>
      </div>
      <div className="conversion-group-strip" data-split={stage > 0} aria-label="変換する2進数">
        {groups.map((group, index) => <span key={index} data-current={groups.length - index === place || undefined}>
          {[...group].map((bit, offset) => <b key={offset} data-padding={index * 4 + offset < binary.length - rawLength || undefined}>{bit}</b>)}
        </span>)}
      </div>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} ref={scroller} tabIndex={groups.length > 2 ? 0 : undefined}>
        {groups.map((group, index) => {
          const position = groups.length - index;
          const current = position === place;
          const shown = position < place ? 3 : current ? phase : 0;
          const addends = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          return (
            <li key={position} ref={current ? active : undefined} data-current={current || undefined}>
              <span className="conversion-nibble-place">右から{position}組目</span>
              <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
                <span key={bitIndex} data-one={stage > 0 && bit === '1'}><small>{fourBitWeights[bitIndex]}の位</small><b>{stage ? bit : '·'}</b></span>
              ))}</div>
              <div className="conversion-nibble-addends" role="group" aria-label={shown >= 1 ? addends.join('たす') : '足し算の式'}>
                {addends.map((addend, offset) => <span key={offset} data-used={(addend > 0 && shown >= 1) || undefined}>
                  {offset > 0 && <i aria-hidden="true">＋</i>}<b key={shown >= 1 ? 'number' : 'blank'} className={shown >= 1 ? 'conversion-reveal' : undefined}>{shown >= 1 ? addend : '—'}</b>
                </span>)}
              </div>
              <div className="conversion-nibble-totals">
                <span>{shown >= 2 ? <b key="sum" className="conversion-reveal">＝{Number.parseInt(group, 2)}（10進数）</b> : '10進数の合計'}</span>
                <span aria-hidden="true">→</span>
                <div className="conversion-nibble-digit"><span>16進数</span><strong key={digits[index]} className={shown === 3 ? 'conversion-reveal' : undefined}>{digits[index]}</strong></div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="conversion-nibble-result">左から順に並べると <strong>{digits.join('')}</strong>（16進数）</p>
    </section>
  );
}

function forwardMessage(stage: number, groupCount: number) {
  if (stage === 0) return '左端は必要なら0で補って、右から4ビットずつに区切るよ。';
  if (stage === 1) return '4ビットずつに分かれたね。右端の組から計算しよう。';
  const place = Math.ceil((stage - 1) / 3);
  const phase = (stage - 2) % 3;
  if (phase === 0) return '右から' + place + '組目。8・4・2・1の位を見て足し算の式を作ろう。';
  if (phase === 1) return '足し算をして、10進数でいくつになるか確かめよう。';
  return place === groupCount ? '答えを16進数1桁ずつにして、左からつなげば完成だよ。' : '合計を16進数1桁に置き換えたよ。次は左隣の組を計算しよう。';
}

function animateCopy(token: HTMLElement | null, from: HTMLElement | null, to: HTMLElement | null) {
  if (!token || !from || !to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const x = (start.left + start.width / 2) - (end.left + end.width / 2);
  const y = (start.top + start.height / 2) - (end.top + end.height / 2);
  return token.animate([
    { transform: 'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px)', opacity: 1 },
    { transform: 'translate(-50%, -50%)', opacity: 1, offset: 0.88 },
    { transform: 'translate(-50%, -50%)', opacity: 0 },
  ], { duration: 720, easing: 'ease-in-out' });
}

function DecimalWalkthrough({ value, target, binary, hex }: { value: number; target: 2 | 16; binary: string; hex: string }) {
  const [{ index, forward }, setProgress] = useState({ index: 0, forward: false });
  const steps = divisionSteps(value, target);
  const length = steps.length;
  const divisionEnd = 2 * length - 1;
  const division = Math.min(Math.floor(index / 2), length - 1);
  const solved = index >= divisionEnd || index % 2 === 1;
  const step = steps[division];
  const collected = division + Number(solved);
  const read = Math.min(length, Math.max(0, index - divisionEnd));
  const groupStage = Math.max(0, index - divisionEnd - length);
  const grouping = groupStage > 0;
  const raw = steps.slice(length - read).reverse().map(item => hexDigits[item.remainder]).join('');
  const result = target === 2 ? binary : hex;
  const activeRow = read ? length - read : collected - 1;
  const reverse = target === 16;
  const groupTotal = reverse ? hex.length : 1 + 3 * hex.length;
  const copying = forward && division > 0 && !solved;
  const reading = forward && index > divisionEnd && !groupStage;

  const priorQuotient = useRef<HTMLElement>(null);
  const dividend = useRef<HTMLElement>(null);
  const equations = useRef<HTMLOListElement>(null);
  const currentEquation = useRef<HTMLLIElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const selectedRemainder = useRef<HTMLElement>(null);
  const readDigit = useRef<HTMLElement>(null);
  const movingDigit = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (grouping) equations.current?.scrollTo({ top: 0, behavior: 'instant' });
    else showWithin(equations.current, currentEquation.current);
  }, [division, solved, grouping]);
  useLayoutEffect(() => showWithin(rail.current, selectedRemainder.current), [activeRow]);
  useLayoutEffect(() => {
    const animation = copying
      ? animateCopy(movingDigit.current, priorQuotient.current, dividend.current)
      : reading ? animateCopy(movingDigit.current, selectedRemainder.current, readDigit.current) : undefined;
    return () => animation?.cancel();
  }, [index, copying, reading]);

  const digit = hexDigits[step.remainder];
  const remainder = step.remainder < 10 ? digit : step.remainder + '（' + digit + '）';
  let message = 'まず ' + value + ' ÷ ' + target + ' の式を作るよ。';
  if (division > 0 && !solved) message = '前の商 ' + step.dividend + ' をコピーするよ。次の式は ' + step.dividend + ' ÷ ' + target + ' だね。';
  if (solved) message = '商は ' + step.quotient + '、余りは ' + remainder + '。余りを列に残そう。' +
    (step.quotient > 0 ? '次はこの商を使って割るよ。' : '商が0になったね。余りを下から読もう。');
  if (read > 0 && read < length) message = '下から' + read + '番目の余り ' + raw.slice(-1) + ' を答えの右に置こう。次は1つ上だよ。';
  if (read === length) message = '余りを下から並べると ' + raw + '。これが' + target + '進数だよ。この答えを使ってもう一方の進法に変えよう。';
  if (groupStage > 0) message = reverse
    ? (groupStage === groupTotal ? '各桁の4ビットを左からつなぐと、2進数になるよ。' : '16進数の1桁を対応する4ビットに置き換えよう。')
    : forwardMessage(groupStage, hex.length);

  return (
    <div className="decimal-walkthrough" data-grouping={grouping} data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={divisionEnd + length + groupTotal} onChange={next => setProgress({ index: next, forward: next > index })} />
      <Coach message={message} />
      <div className="decimal-conversion-methods">
          <section className="conversion-division-panel" aria-labelledby="division-equation-title">
            <h4 id="division-equation-title">{target}で割る式を作る</h4>
            <ol className="conversion-equations" ref={equations} aria-label="上から順に並べた割り算の式" tabIndex={0}>
              {steps.slice(0, division + 1).map((item, row) => {
                const current = row === division;
                const complete = row < collected;
                const copyHere = current && copying;
                const remainderDigit = hexDigits[item.remainder];
                return (
                  <li className="conversion-division-flow" key={row} ref={current ? currentEquation : undefined} aria-current={current ? 'step' : undefined}>
                    <div className="conversion-dividend"><span>割られる数</span>
                      <strong ref={current ? dividend : undefined} className={copyHere ? 'conversion-copy-destination' : undefined}><span>{item.dividend}</span>
                        {copyHere && <span ref={movingDigit} className="conversion-moving-copy" aria-hidden="true">{item.dividend}</span>}
                      </strong>
                    </div>
                    <span className="conversion-division-symbol">÷ {target} ＝</span>
                    <div className="conversion-quotient"><span>商</span><strong ref={row === division - 1 ? priorQuotient : undefined} data-copy-source={(row === division - 1 && copying) || undefined} className={current && complete ? 'conversion-reveal' : undefined}>{complete ? item.quotient : '—'}</strong></div>
                    <div className="conversion-remainder"><span>余り</span><strong className={current && complete ? 'conversion-reveal' : undefined}>{complete ? (item.remainder < 10 ? remainderDigit : item.remainder + '（' + remainderDigit + '）') : '—'}</strong></div>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="conversion-nibble-panel">
            <h4>余りだけを残す</h4>
            <div className="conversion-remainder-work">
              <ol ref={rail} className="conversion-remainder-rail" aria-label="割った順に上から並べた余り" tabIndex={0}>
                {steps.slice(0, collected).map((item, row) => (
                  <li key={row} aria-current={row === activeRow ? 'step' : undefined} data-reading={(read > 0 && row >= activeRow) || undefined}>
                    <small>{row + 1}回目</small><b ref={row === activeRow ? selectedRemainder : undefined}>{hexDigits[item.remainder]}</b>
                  </li>
                ))}
              </ol>
              <div>
                {!grouping && <p> {solved && step.quotient === 0 ? '↑ 下の余りから順に読みます。' : '割るたびに、余りを左の列の下に置きます。'}</p>}
                <div className="conversion-built-bits">
                  <span>{read === length ? target + '進数の答え' : '読み取った数字'}</span>
                  <strong>{raw ? <>{raw.slice(0, -1)}
                    <em key={read} ref={readDigit} className={reading ? 'conversion-copy-destination' : undefined}><span>{raw.slice(-1)}</span>
                      {reading && <span ref={movingDigit} className="conversion-moving-copy" aria-hidden="true">{raw.slice(-1)}</span>}
                    </em>
                  </> : '—'}</strong>
                </div>
                {read === length && result !== raw && <p>{binary.length}ビットにそろえると <strong className="conversion-number">{result}</strong></p>}
              </div>
            </div>
          </section>
      </div>
      {grouping && (reverse
        ? <HexToBinaryGroups binary={binary} hex={raw.padStart(hex.length, '0')} mapped={groupStage} />
        : <ForwardNibbles binary={raw.padStart(binary.length, '0')} rawLength={raw.length} stage={groupStage} />)}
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
  const max = weights ? 2 : base === 2 ? 1 + 3 * hex.length : hex.length;
  const weightMessages = ['まず、それぞれの数字と位の重みを見よう。', '各桁の数字に位の重みを掛けると、足す値が出るよ。', '各桁が表す値を全部足そう。合計が10進数だよ。'];
  let message = base === 2 ? '右から4ビットずつ区切って、1組を16進数1桁にしよう。' : '16進数の1桁ずつを、対応する4ビットに置き換えよう。';
  if (index > 0) message = index === max ? '変換した桁を左からつなげば完成だよ。' : '右から順に、次の組も変換してみよう。';
  if (weights) message = weightMessages[index];
  else if (base === 2) message = forwardMessage(index, hex.length);

  return (
    <div className="radix-walkthrough" data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={max} onChange={setIndex} />
      <Coach message={message} />
      {weights
        ? <WeightCards digits={base === 2 ? binary : hex} base={base} value={value} stage={index} onDigitChange={onDigitChange} />
        : base === 2 ? <ForwardNibbles binary={binary} stage={index} /> : <HexToBinaryGroups binary={binary} hex={hex} mapped={index} />}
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
