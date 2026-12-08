'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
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

function HexToBinaryGroups({ binary, hex, stage }: {
  binary: string;
  hex: string;
  stage: number;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const current = groups.length - Math.ceil(stage / 2);
  const puttingInPlace = stage > 0 && stage % 2 === 0;
  const placed = Math.floor(stage / 2);
  const source = useRef<HTMLLIElement>(null);
  const destination = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!puttingInPlace || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bits = [...(source.current?.querySelectorAll<HTMLElement>('.conversion-nibble-bits b') ?? [])];
    const slots = [...(destination.current?.querySelectorAll<HTMLElement>('.conversion-rack-slot') ?? [])];
    const animations = slots.flatMap((slot, index) => {
      const value = slot.querySelector<HTMLElement>('.conversion-rack-value');
      const copy = slot.querySelector<HTMLElement>('.conversion-moving-copy');
      if (!value || !copy || !bits[index]) return [];
      const delay = index * 65;
      const arrival = value.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, delay: 630 + delay, fill: 'both' });
      return [animateCopy(copy, bits[index], slot, delay), arrival];
    });
    return () => animations.forEach(animation => animation?.cancel());
  }, [stage, puttingInPlace]);

  return (
    <section className="conversion-nibble-panel conversion-reverse-panel" aria-labelledby="conversion-nibble-title">
      <div className="conversion-group-heading">
        <h4 id="conversion-nibble-title">2進数の作り方</h4>
        <span>16進数の1桁を4ビットに分け、同じ位置の枠に入れる。</span>
      </div>
      <ol className="conversion-nibbles" data-pair={groups.length === 2}>
        {groups.map((group, index) => {
          const place = groups.length - index;
          const revealed = index >= current;
          const active = index === current;
          const amounts = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          const amount = Number.parseInt(hex[index], 16);
          return (
            <li key={place} data-current={active || undefined} ref={active ? source : undefined}>
              <div className="conversion-nibble-digit">
                <span>右から{place}桁目</span><strong>{hex[index]}</strong>
              </div>
              <div className="conversion-nibble-sum">
                {revealed && <><b>{amount}＝</b><span>{amounts.join('＋')}</span></>}
              </div>
              <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
                <span key={bitIndex} data-one={revealed && bit === '1'}>
                  <small>{fourBitWeights[bitIndex]}の位</small>
                  <b className={active && !puttingInPlace ? 'conversion-reveal' : undefined}
                    style={{ animationDelay: bitIndex * 65 + 'ms' }}>{revealed ? bit : '·'}</b>
                </span>
              ))}</div>
            </li>
          );
        })}
      </ol>
      <p className="conversion-reverse-result-label">{placed === groups.length ? '2進数の答え' : '変換した4ビットを入れる枠'}</p>
      <output className="conversion-group-strip" data-split="true" aria-label="2進数の答えの枠">
        {groups.map((group, index) => {
          const active = index === current;
          const arrived = index >= groups.length - placed;
          return <span key={index} data-current={active || undefined} ref={active ? destination : undefined}>
            {[...group].map((bit, offset) => <b className="conversion-rack-slot" key={offset}>
              <span className="conversion-rack-value">{arrived ? bit : '·'}</span>
              {active && puttingInPlace && <span className="conversion-moving-copy" aria-hidden="true">{bit}</span>}
            </b>)}
          </span>;
        })}
      </output>
    </section>
  );
}

function hexToBinaryMessage(stage: number, hex: string, binary: string) {
  if (stage === 0) return '16進数の桁ごとに、4ビットを入れる枠を用意したよ。右端の桁から変換しよう。';
  const index = hex.length - Math.ceil(stage / 2);
  const group = binary.slice(index * 4, index * 4 + 4);
  if (stage % 2 === 1) return '16進数の ' + hex[index] + ' を、8・4・2・1の位に分けると ' + group + ' だよ。';
  const next = index > 0 ? '次は左隣の桁を見よう。' : '各組を左からつなげば、2進数の答えになるよ。';
  return group + ' を右から' + (hex.length - index) + '組目の枠に入れるよ。' + next;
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

function ForwardNibbles({ binary, stage, rawLength = binary.length, sourceBits }: {
  binary: string;
  stage: number;
  rawLength?: number;
  sourceBits?: RefObject<HTMLSpanElement | null>;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const filled = stage >= 2;
  const split = stage >= 3;
  const place = Math.max(0, Math.ceil((stage - 3) / 3));
  const phase = stage < 4 ? 0 : ((stage - 4) % 3) + 1;
  const padding = binary.length - rawLength;
  const digits = groups.map((group, index) => {
    const position = groups.length - index;
    return position < place || (position === place && phase === 3) ? hexDigits[Number.parseInt(group, 2)] : '·';
  });
  const rack = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (stage !== 2 || !sourceBits?.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const source = [...sourceBits.current.querySelectorAll<HTMLElement>('[data-answer-bit]')];
    const slots = [...(rack.current?.querySelectorAll<HTMLElement>('.conversion-rack-slot') ?? [])];
    const animations = source.flatMap((bit, index) => {
      const slot = slots[padding + index];
      const next = slot?.querySelector<HTMLElement>('.conversion-rack-value');
      const zero = slot?.querySelector<HTMLElement>('.conversion-rack-zero');
      const copy = slot?.querySelector<HTMLElement>('.conversion-moving-copy');
      if (!next || !zero || !copy) return [];
      const delay = index * 24;
      const timing = { duration: 110, delay: 630 + delay, fill: 'both' } as const;
      return [animateCopy(copy, bit, slot, delay), next.animate([{ opacity: 0 }, { opacity: 1 }], timing), zero.animate([{ opacity: 1 }, { opacity: 0 }], timing)];
    });
    return () => animations.forEach(animation => animation?.cancel());
  }, [stage, padding, sourceBits]);

  return (
    <section className="conversion-nibble-panel conversion-forward-panel" aria-labelledby="conversion-forward-title">
      <div className="conversion-group-heading">
        <h4 id="conversion-forward-title">16進数の作り方</h4>
        <span>{binary.length}ビットの枠に入れ、右から4ビットずつ区切る。{padding > 0 && filled ? '色のついた0は左端に補ったビットです。' : ''}</span>
      </div>
      <div className="conversion-group-strip" ref={rack} data-split={split} aria-label={filled ? '枠に入れた2進数' : '0が入ったビットの枠'}>
        {groups.map((group, index) => <span key={index} data-current={groups.length - index === place || undefined}>
          {[...group].map((bit, offset) => {
            const padded = index * 4 + offset < padding;
            return <b className="conversion-rack-slot" key={offset} data-padding={(padded && filled) || undefined}>
              <span className="conversion-rack-value">{filled ? bit : '0'}</span>
              {stage === 2 && !padded && sourceBits && <><span className="conversion-rack-zero" aria-hidden="true">0</span><span className="conversion-moving-copy" aria-hidden="true">{bit}</span></>}
            </b>;
          })}
        </span>)}
      </div>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} data-waiting={!split || undefined} aria-hidden={!split || undefined}>
        {groups.map((group, index) => {
          const position = groups.length - index;
          const current = position === place;
          const shown = position < place ? 3 : current ? phase : 0;
          const addends = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          return (
            <li key={position} data-current={current || undefined}>
              <span className="conversion-nibble-place">右から{position}組目</span>
              <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
                <span key={bitIndex} data-one={split && bit === '1'}><small>{fourBitWeights[bitIndex]}の位</small><b>{split ? bit : '0'}</b></span>
              ))}</div>
              <div className="conversion-nibble-addends" data-waiting={shown === 0 || undefined} role="group" aria-label={shown >= 1 ? addends.join('たす') : undefined}>
                {addends.map((addend, offset) => <span key={offset} data-used={(addend > 0 && shown >= 1) || undefined}>
                  {offset > 0 && shown >= 1 && <i aria-hidden="true">＋</i>}<b key={shown >= 1 ? 'number' : 'blank'} className={shown >= 1 ? 'conversion-reveal' : undefined}>{shown >= 1 ? addend : '0'}</b>
                </span>)}
              </div>
              <div className="conversion-nibble-totals" data-waiting={shown < 2 || undefined}>
                <span>{shown >= 2 ? <b key="sum" className="conversion-reveal">＝{Number.parseInt(group, 2)}（10進数）</b> : '10進数の合計'}</span>
                <span aria-hidden="true" data-waiting={shown < 3 || undefined}>→</span>
                <div className="conversion-nibble-digit" data-waiting={shown < 3 || undefined}><span>16進数</span><strong key={digits[index]} className={shown === 3 ? 'conversion-reveal' : undefined}>{digits[index]}</strong></div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="conversion-nibble-result" data-waiting={stage < 6 || undefined}>左から順に並べると <strong>{digits.join('')}</strong>（16進数）</p>
    </section>
  );
}

function forwardMessage(stage: number, groupCount: number) {
  if (stage < 2) return 'まず0が並んだ枠を用意しよう。2進数を右端にそろえて入れるよ。';
  if (stage === 2) return '2進数が枠に入ったね。数字が届かなかった左側は0のままだよ。';
  if (stage === 3) return '右から4ビットずつに区切ったよ。どの組も8・4・2・1の位で考えよう。';
  const place = Math.ceil((stage - 3) / 3);
  const phase = (stage - 4) % 3;
  if (phase === 0) return '右から' + place + '組目も、8・4・2・1の位のうち、1が入った位の重みを足そう。';
  if (phase === 1) return '足し算をして、10進数でいくつになるか確かめよう。';
  return place === groupCount ? '答えを16進数1桁ずつにして、左からつなげば完成だよ。' : '合計を16進数1桁に置き換えたよ。次は左隣の組を計算しよう。';
}

function animateCopy(token: HTMLElement | null, from: HTMLElement | null, to: HTMLElement | null, delay = 0) {
  if (!token || !from || !to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const x = (start.left + start.width / 2) - (end.left + end.width / 2);
  const y = (start.top + start.height / 2) - (end.top + end.height / 2);
  return token.animate([
    { transform: 'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px)', opacity: 1 },
    { transform: 'translate(-50%, -50%)', opacity: 1, offset: 0.88 },
    { transform: 'translate(-50%, -50%)', opacity: 0 },
  ], { duration: 720, delay, easing: 'ease-in-out' });
}

function HexLookup() {
  return (
    <details className="conversion-lookup">
      <summary><span>対応表を開く</span><span>対応表を閉じる</span></summary>
      <div className="conversion-lookup-scroll" role="region" tabIndex={0} aria-label="2進数・10進数・16進数の対応表">
        <table aria-label="2進数・10進数・16進数の対応">
          <thead><tr><th scope="col">2進数</th><th scope="col">10進数</th><th scope="col">16進数</th></tr></thead>
          <tbody>{Array.from({ length: 17 }, (_, value) => (
            <tr key={value} data-boundary={value === 16 || undefined}>
              <td>{value.toString(2).padStart(4, '0')}</td><td>{value}</td><td>{value.toString(16).toUpperCase()}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  );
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
  const activeRow = read ? length - read : division;
  const reverse = target === 16;
  const groupTotal = reverse ? 1 + 2 * hex.length : 3 + 3 * hex.length;
  const copying = forward && division > 0 && !solved;
  const reading = forward && index > divisionEnd && !groupStage;

  const priorQuotient = useRef<HTMLElement>(null);
  const dividend = useRef<HTMLElement>(null);
  const equations = useRef<HTMLOListElement>(null);
  const currentEquation = useRef<HTMLLIElement>(null);
  const selectedRemainder = useRef<HTMLElement>(null);
  const answerBits = useRef<HTMLSpanElement>(null);
  const readDigit = useRef<HTMLElement>(null);
  const movingDigit = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => showWithin(equations.current, currentEquation.current), [activeRow, solved, grouping]);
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
  if (solved) message = '商は ' + step.quotient + '、余りは ' + remainder + '。' +
    (step.quotient > 0 ? '次はこの商を使って割るよ。' : '商が0になったね。左の式の一番下から、余りを読もう。');
  if (read > 0 && read < length) message = '左の式から余り ' + raw.slice(-1) + ' を取って、答えの右に置こう。次は1行上だよ。';
  if (read === length) message = '余りを下から並べると ' + raw + '。これが' + target + '進数だよ。この答えを使ってもう一方の進法に変えよう。';
  if (groupStage > 0) message = reverse
    ? hexToBinaryMessage(groupStage - 1, hex, binary)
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
                  <li className="conversion-division-flow" key={row} ref={row === activeRow ? currentEquation : undefined} aria-current={row === activeRow ? 'step' : undefined}>
                    <div className="conversion-dividend"><span>割られる数</span>
                      <strong ref={current ? dividend : undefined} className={copyHere ? 'conversion-copy-destination' : undefined}><span>{item.dividend}</span>
                        {copyHere && <span ref={movingDigit} className="conversion-moving-copy" aria-hidden="true">{item.dividend}</span>}
                      </strong>
                    </div>
                    <span className="conversion-division-symbol">÷ {target} ＝</span>
                    <div className="conversion-quotient"><span>商</span><strong ref={row === division - 1 ? priorQuotient : undefined} data-copy-source={(row === division - 1 && copying) || undefined} className={current && complete ? 'conversion-reveal' : undefined}>{complete ? item.quotient : '—'}</strong></div>
                    <div className="conversion-remainder" data-reading={(read > 0 && row === activeRow && !grouping) || undefined}><span>余り</span><strong ref={row === activeRow ? selectedRemainder : undefined} className={current && complete ? 'conversion-reveal' : undefined}>{complete ? (item.remainder < 10 ? remainderDigit : item.remainder + '（' + remainderDigit + '）') : '—'}</strong></div>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="conversion-nibble-panel conversion-answer-panel">
            {!grouping && <>
              <h4>式の余りを下から読む</h4>
              <p>商が0になったら、左の式から余りを一つずつ取り、読んだ順に右へ並べます。</p>
            </>}
            <div className="conversion-built-bits">
              <span>{read === length ? target + '進数の答え' : '読み取った数字'}</span>
              <strong>
                <span ref={answerBits}>{raw ? <>
                  {[...raw.slice(0, -1)].map((bit, position) => <span key={position} data-answer-bit>{bit}</span>)}
                  <em key={read} ref={readDigit} className={reading ? 'conversion-copy-destination' : undefined}>
                    <span data-answer-bit>{raw.slice(-1)}</span>
                    {reading && <span ref={movingDigit} className="conversion-moving-copy" aria-hidden="true">{raw.slice(-1)}</span>}
                  </em>
                </> : '—'}</span>
              </strong>
            </div>
            {grouping && <HexLookup />}
          </section>
      </div>
      {grouping && (reverse
        ? <HexToBinaryGroups binary={binary} hex={hex} stage={groupStage - 1} />
        : <ForwardNibbles binary={raw.padStart(binary.length, '0')} rawLength={raw.length} stage={groupStage} sourceBits={answerBits} />)}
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
  const max = weights ? 2 : base === 2 ? 3 + 3 * hex.length : 2 * hex.length;
  const weightMessages = ['まず、それぞれの数字と位の重みを見よう。', '各桁の数字に位の重みを掛けると、足す値が出るよ。', '各桁が表す値を全部足そう。合計が10進数だよ。'];
  const message = weights ? weightMessages[index] : base === 2
    ? forwardMessage(index, hex.length)
    : hexToBinaryMessage(index, hex, binary);

  return (
    <div className="radix-walkthrough" data-grouping={!weights} data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={max} onChange={setIndex} />
      <Coach message={message} />
      {weights
        ? <WeightCards digits={base === 2 ? binary : hex} base={base} value={value} stage={index} onDigitChange={onDigitChange} />
        : base === 2 ? <ForwardNibbles binary={binary} stage={index} /> : <HexToBinaryGroups binary={binary} hex={hex} stage={index} />}
      {!weights && <HexLookup />}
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
