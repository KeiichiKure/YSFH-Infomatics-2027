'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import arithmeticMascot from '@/public/images/03-01-mascot-arithmetic.png';

export type Base = 2 | 10 | 16;

const hexDigits = '0123456789ABCDEF';
const fourBitWeights = [8, 4, 2, 1];
const groupCopyDuration = 1100;

function binaryToHexStepCount(digits: number) {
  return 5 + 3 * digits;
}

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

function LookupButton({ digit, onClick }: { digit: string; onClick: () => void }) {
  return <button type="button" className="conversion-lookup-link" data-activity-jump
    aria-controls="conversion-hex-lookup" aria-label={digit + '（16進数）を対応表で確認'} onClick={onClick}>
    <span>対応表で確認</span><span aria-hidden="true">›</span>
  </button>;
}

function HexToBinaryGroups({ binary, hex, stage, sourceDigits, onLookup }: {
  binary: string;
  hex: string;
  stage: number;
  sourceDigits?: RefObject<HTMLSpanElement | null>;
  onLookup: (value: number) => void;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const current = groups.length - Math.ceil(stage / 2);
  const puttingInPlace = stage > 0 && stage % 2 === 0;
  const placed = Math.floor(stage / 2);
  const source = useRef<HTMLLIElement>(null);
  const destination = useRef<HTMLSpanElement>(null);
  const cards = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    if (stage !== 0 || !sourceDigits?.current) return;
    const digits = [...sourceDigits.current.querySelectorAll<HTMLElement>('[data-answer-bit]')];
    const slots = [...(cards.current?.querySelectorAll<HTMLElement>('.conversion-hex-source-slot') ?? [])];
    const padding = slots.length - digits.length;
    const animations = digits.flatMap((digit, index) => animateIntoSlot(slots[padding + index], digit, index * 105));
    return () => animations.forEach(animation => animation.cancel());
  }, [stage, sourceDigits]);

  useLayoutEffect(() => {
    if (!puttingInPlace) return;
    const bits = [...(source.current?.querySelectorAll<HTMLElement>('.conversion-nibble-bits b') ?? [])];
    const slots = [...(destination.current?.querySelectorAll<HTMLElement>('.conversion-rack-slot') ?? [])];
    const animations = slots.flatMap((slot, index) => animateIntoSlot(slot, bits[index], index * 110));
    return () => animations.forEach(animation => animation.cancel());
  }, [stage, puttingInPlace]);

  return (
    <section className="conversion-nibble-panel conversion-reverse-panel" aria-labelledby="conversion-nibble-title">
      <div className="conversion-group-heading">
        <h4 id="conversion-nibble-title">2進数の作り方</h4>
        <span>16進数の1桁を4ビットに分けて下の枠へ入れる。</span>
      </div>
      <ol className="conversion-nibbles" data-pair={groups.length === 2} ref={cards}>
        {groups.map((group, index) => {
          const place = groups.length - index;
          const revealed = index >= current;
          const active = index === current;
          const amounts = [...group].map((bit, bitIndex) => Number(bit) * fourBitWeights[bitIndex]);
          const amount = Number.parseInt(hex[index], 16);
          return (
            <li key={place} data-current={active || undefined} ref={active ? source : undefined}>
              <div className="conversion-nibble-digit">
                <span>右から{place}桁目</span>
                <strong className="conversion-hex-source-slot conversion-lookup-digit">
                  <span className="conversion-rack-value">{hex[index]}</span>
                  {stage === 0 && sourceDigits && <span className="conversion-moving-copy" aria-hidden="true">{hex[index]}</span>}
                </strong>
                <LookupButton digit={hex[index]} onClick={() => onLookup(amount)} />
              </div>
              <div className="conversion-nibble-sum">
                {revealed && <><b>{amount}（10進数）＝</b><span>{amounts.join('＋')}</span></>}
              </div>
              <div className="conversion-nibble-bits">{[...group].map((bit, bitIndex) => (
                <span key={bitIndex} data-one={revealed && bit === '1'}>
                  <small>{fourBitWeights[bitIndex]}の位</small>
                  <b className={active && !puttingInPlace ? 'conversion-reveal' : undefined}
                    style={{ animationDelay: (120 + bitIndex * 145) + 'ms' }}>{revealed ? bit : '·'}</b>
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
  if (stage === 0) return '16進数の答えを1桁ずつ並べたよ。右端の桁から順に、4ビットに分けよう。';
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
      <div><b>演算装置くんと計算してみよう</b><p>そのまま「開始」を押すと、入力欄の例で変換を試せるよ。好きな数に書き換えてもいいよ。</p></div>
    </aside>
  );
}

function ForwardNibbles({ binary, raw, stage, sourceBits, onLookup }: {
  binary: string;
  raw: string;
  stage: number;
  sourceBits?: RefObject<HTMLSpanElement | null>;
  onLookup: (value: number) => void;
}) {
  const groups = binary.match(/.{4}/g) ?? [];
  const received = stage >= 2;
  const split = stage >= 3;
  const padded = stage >= 4;
  const finished = stage === binaryToHexStepCount(groups.length);
  const place = Math.max(0, Math.min(groups.length, Math.ceil((stage - 4) / 3)));
  const phase = stage >= 5 ? ((stage - 5) % 3) + 1 : 0;
  const padding = binary.length - raw.length;
  const digits = groups.map(group => hexDigits[Number.parseInt(group, 2)]);
  const focusBits = groups[groups.length - place];
  const addends = focusBits ? [...focusBits].map((bit, index) => Number(bit) * fourBitWeights[index]) : [];
  const localSource = useRef<HTMLSpanElement>(null);
  const rack = useRef<HTMLDivElement>(null);
  const answer = useRef<HTMLOutputElement>(null);

  useLayoutEffect(() => {
    if (stage !== 2) return;
    const source = sourceBits?.current ?? localSource.current;
    const bits = [...(source?.querySelectorAll<HTMLElement>('[data-answer-bit]') ?? [])];
    const slots = [...(rack.current?.querySelectorAll<HTMLElement>('.conversion-rack-slot') ?? [])];
    const animations = bits.flatMap((bit, index) => animateIntoSlot(slots[padding + index], bit, index * 24));
    return () => animations.forEach(animation => animation.cancel());
  }, [stage, sourceBits, padding]);

  useLayoutEffect(() => {
    if (!finished) return;
    const digits = [...(rack.current?.querySelectorAll<HTMLElement>('.conversion-rack-hex') ?? [])];
    const slots = [...(answer.current?.querySelectorAll<HTMLElement>('.conversion-rack-slot') ?? [])];
    const animations = slots.flatMap((slot, index) => animateIntoSlot(slot, digits[index], index * 140));
    return () => animations.forEach(animation => animation.cancel());
  }, [finished]);

  return (
    <section className="conversion-nibble-panel conversion-forward-panel" aria-labelledby="conversion-forward-title">
      <div className="conversion-group-heading">
        <h4 id="conversion-forward-title">16進数の作り方</h4>
        <span>右から4ビットずつ区切る。</span>
      </div>
      {!sourceBits && <p className="conversion-inline-answer">元の2進数 <strong><span ref={localSource}>
        {[...raw].map((bit, index) => <span data-answer-bit key={index}>{bit}</span>)}
      </span></strong></p>}
      <div className="conversion-group-strip conversion-forward-strip" ref={rack} data-split={split} aria-label="16進数に変換する2進数">
        {groups.map((group, index) => {
          const position = groups.length - index;
          const converted = finished || position < place || (position === place && phase === 3);
          return <span key={index} data-current={position === place && !finished || undefined}>
            <span className="conversion-rack-bits">
              {[...group].map((bit, offset) => {
                const addedZero = index * 4 + offset < padding;
                return <b className="conversion-rack-slot" key={offset} data-padding={addedZero && padded || undefined}>
                  <span className="conversion-rack-value">{(addedZero ? padded : received) ? bit : '·'}</span>
                  {stage === 2 && !addedZero && <span className="conversion-moving-copy" aria-hidden="true">{bit}</span>}
                </b>;
              })}
            </span>
            {split && (converted ? <button type="button" className="conversion-rack-hex conversion-lookup-digit"
              data-activity-jump aria-controls="conversion-hex-lookup"
              aria-label={digits[index] + '（16進数）、右から' + position + '組目を対応表で確認'}
              onClick={() => onLookup(Number.parseInt(group, 2))}>{digits[index]}</button>
              : <span className="conversion-rack-hex conversion-lookup-digit" data-waiting aria-hidden="true">·</span>)}
          </span>;
        })}
      </div>
      {place > 0 && focusBits && !finished && <div className="conversion-nibble-detail" key={place}>
        <span className="conversion-nibble-place">右から{place}組目</span>
        <div className="conversion-nibble-bits">{[...focusBits].map((bit, index) => (
          <span key={index} data-one={bit === '1'}><small>{fourBitWeights[index]}の位</small><b>{bit}</b></span>
        ))}</div>
        <div className="conversion-nibble-addends" role="group" aria-label={addends.join('たす')}>
          {addends.map((addend, index) => <span key={index} data-used={addend > 0 || undefined}>
            {index > 0 && <i aria-hidden="true">＋</i>}
            <b className="conversion-reveal" style={{ animationDelay: index * 95 + 'ms' }}>{addend}</b>
          </span>)}
        </div>
        <div className="conversion-nibble-totals" data-waiting={phase < 2 || undefined}>
          {phase >= 2 && <>
            <b className="conversion-reveal">＝{Number.parseInt(focusBits, 2)}（10進数）＝</b>
            <strong className="conversion-lookup-digit">{digits[groups.length - place]}（16進数）</strong>
            <LookupButton digit={digits[groups.length - place]} onClick={() => onLookup(Number.parseInt(focusBits, 2))} />
          </>}
        </div>
      </div>}
      {finished && <div className="conversion-final-answer">
        <span>16進数の答え</span>
        <output ref={answer} aria-label="16進数の答え">
          {digits.map((digit, index) => <b className="conversion-rack-slot" key={index}>
            <span className="conversion-rack-value">{digit}</span>
            <span className="conversion-moving-copy" aria-hidden="true">{digit}</span>
          </b>)}
        </output>
      </div>}
    </section>
  );
}

function forwardMessage(stage: number, binary: string, raw: string) {
  if (stage < 2) return '上の2進数の答えを、下の枠の右端にそろえよう。';
  if (stage === 2) return '右端にそろったね。右から4ビットずつ区切ろう。';
  if (stage === 3) return raw.length < binary.length
    ? '右から区切ったよ。左端で足りない桁には0を入れよう。'
    : '右から区切ったよ。どの組にも4ビットそろっているね。';
  if (stage === 4) return raw.length < binary.length
    ? '左端に0を足して' + binary.length + 'ビットにそろえたよ。次は右端の組を見よう。'
    : 'すべての組がそろったね。次は右端の組を見よう。';
  const groupCount = binary.length / 4;
  if (stage === binaryToHexStepCount(groupCount)) return '黄色い数字を左からつなぐと、16進数の答えになるよ。';
  const place = Math.ceil((stage - 4) / 3);
  const start = binary.length - place * 4;
  const group = binary.slice(start, start + 4);
  const value = Number.parseInt(group, 2);
  const phase = (stage - 5) % 3;
  if (phase === 0) return '右から' + place + '組目の ' + group + ' だよ。位の重みを足すか、対応表で同じ4ビットを探そう。';
  if (phase === 1) return '位の重みを足すと ' + value + '。対応表でも、この4ビットと同じ行を見れば確かめられるよ。';
  return group + ' は16進数の ' + hexDigits[value] + ' だよ。' +
    (place === groupCount ? 'すべての組の数字がそろったね。' : '次は左隣の組を見よう。');
}

function animateCopy(token: HTMLElement | null, from: HTMLElement | null, to: HTMLElement | null, delay = 0, duration = 720) {
  if (!token || !from || !to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const x = (start.left + start.width / 2) - (end.left + end.width / 2);
  const y = (start.top + start.height / 2) - (end.top + end.height / 2);
  return token.animate([
    { transform: 'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px)', opacity: 1 },
    { transform: 'translate(-50%, -50%)', opacity: 1, offset: 0.88 },
    { transform: 'translate(-50%, -50%)', opacity: 0 },
  ], { duration, delay, easing: 'ease-in-out' });
}

function animateIntoSlot(slot: HTMLElement | undefined, from: HTMLElement | undefined, delay: number) {
  if (!slot || !from) return [];
  const value = slot.querySelector<HTMLElement>('.conversion-rack-value');
  const copy = slot.querySelector<HTMLElement>('.conversion-moving-copy');
  if (!value || !copy) return [];
  const flight = animateCopy(copy, from, slot, delay, groupCopyDuration);
  if (!flight) return [];
  const arrival = value.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 160, delay: groupCopyDuration - 140 + delay, fill: 'both',
  });
  return [flight, arrival];
}

function HexLookup({ selection }: { selection?: { value: number } }) {
  const details = useRef<HTMLDetailsElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const match = useRef<HTMLTableRowElement>(null);

  useLayoutEffect(() => {
    const panel = details.current;
    const scroll = scroller.current;
    const row = match.current;
    if (!selection || !panel || !scroll || !row) return;
    panel.open = true;
    const box = scroll.getBoundingClientRect();
    const line = row.getBoundingClientRect();
    scroll.scrollTop += (line.top + line.bottom - box.top - box.bottom) / 2;
    if (window.innerWidth <= 880) panel.scrollIntoView({ block: 'nearest' });
  }, [selection]);

  return (
    <details className="conversion-lookup" id="conversion-hex-lookup" ref={details}>
      <summary><span>対応表を開く</span><span>対応表を閉じる</span></summary>
      <div className="conversion-lookup-scroll" role="region" tabIndex={0} aria-label="2進数・10進数・16進数の対応表" ref={scroller}>
        <table aria-label="2進数・10進数・16進数の対応">
          <thead><tr><th scope="col">2進数</th><th scope="col">10進数</th><th scope="col">16進数</th></tr></thead>
          <tbody>{Array.from({ length: 17 }, (_, value) => (
            <tr key={value} data-boundary={value === 16 || undefined}
              aria-current={selection?.value === value || undefined} ref={selection?.value === value ? match : undefined}>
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
  const [selection, setSelection] = useState<{ value: number }>();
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
  const groupTotal = reverse ? 1 + 2 * hex.length : binaryToHexStepCount(hex.length);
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
  if (read === length) message = target + '進数の答えが出たよ。この下で、もう一方の進法に変えよう。';
  if (groupStage > 0) message = reverse
    ? hexToBinaryMessage(groupStage - 1, hex, binary)
    : forwardMessage(groupStage, binary, raw);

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
            <h4>式の余りを下から読む</h4>
            <p>商が0になったら、式の余りを下から一つずつ、読んだ順に並べます。</p>
            <div className="conversion-built-bits">
              <span>{read === length ? target + '進数の答え' : '読み取った数字'}</span>
              <strong>
                <span ref={answerBits}>{raw ? [...raw].map((bit, position) => {
                  const latest = position === read - 1;
                  const arriving = latest && reading;
                  return <span key={position} ref={latest ? readDigit : undefined} data-latest={latest || undefined}
                    className={arriving ? 'conversion-read-digit conversion-copy-destination' : 'conversion-read-digit'}>
                    <span data-answer-bit>{bit}</span>
                    {arriving && <span ref={movingDigit} className="conversion-moving-copy" aria-hidden="true">{bit}</span>}
                  </span>;
                }) : '—'}</span>
              </strong>
            </div>
            {grouping && (reverse
              ? <HexToBinaryGroups binary={binary} hex={hex} stage={groupStage - 1} sourceDigits={answerBits} onLookup={value => setSelection({ value })} />
              : <ForwardNibbles binary={binary} raw={raw} stage={groupStage} sourceBits={answerBits} onLookup={value => setSelection({ value })} />)}
          </section>
          {grouping && <HexLookup selection={selection} />}
      </div>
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
  const places = [...digits].map((digit, index) => {
    const power = digits.length - 1 - index;
    const weight = base ** power;
    const number = Number.parseInt(digit, base);
    return { digit, index, power, weight, number, product: weight * number };
  });
  const columnCount = places.length <= 10 ? places.length : 8;
  const rows = Array.from({ length: Math.ceil(places.length / columnCount) }, (_, index) =>
    places.slice(index * columnCount, (index + 1) * columnCount));
  const multiplicationStage = base === 16 ? 2 : 1;
  const showAddends = stage >= multiplicationStage;

  return (
    <section className="conversion-weights" data-base={base} data-extended={rows.length > 1} aria-labelledby="conversion-weights-title">
      <h4 id="conversion-weights-title">桁の重みを足して10進数にする</h4>
      <p>{base === 2 ? '1の桁は位の重みを、0の桁は0を足します。スイッチを押して確かめよう。' : '数字の値に位の重みを掛けて足します。A〜Fの値は10〜15です。'}</p>
      <div className="bit-calculation-scroll conversion-weight-scroll" role="region" aria-label="桁ごとの計算" tabIndex={0}>
        <div className="bit-calculation conversion-weight-calculation"
          style={{ '--conversion-places': columnCount } as CSSProperties}>
          {rows.map(row => <div className="conversion-weight-row" key={row[0].power}>
            <div className="bit-aligned-grid bit-place-values">
              {row.map(({ weight }) => <span key={weight}>{weight}<small>の位</small></span>)}
            </div>
            <div className="bit-aligned-grid bit-switches" aria-label={base === 2 ? '2進数のスイッチ' : '16進数の桁'}>
              {row.map(({ digit, index, power, weight, number }) => base === 2
                ? <button key={power} type="button" className={number ? 'on' : ''} aria-pressed={number === 1}
                    aria-label={weight + 'の位、現在' + digit} onClick={() => onDigitChange(index, number === 0 ? '1' : '0')}>
                    <b>{digit}</b><small>2<sup>{power}</sup></small>
                  </button>
                : <div key={power} className={number ? 'bit-static-digit on' : 'bit-static-digit'}>
                    <b>{digit}</b><small>16<sup>{power}</sup></small>
                  </div>)}
            </div>
            {base === 16 && <>
              <div className="bit-aligned-grid bit-multiplication-row conversion-digit-values" data-waiting={stage === 0 || undefined}>
                {row.map(({ digit, number, power }) => <span key={power}>
                  <b>{digit}</b><i aria-hidden="true">→</i><b>{number}</b><small>10進数</small>
                </span>)}
              </div>
              <div className="bit-aligned-grid bit-multiplication-row" data-waiting={!showAddends || undefined}>
                {row.map(({ weight, number }) => <span key={weight}><small>{number} × {weight}</small></span>)}
              </div>
            </>}
            <div className="bit-aligned-grid bit-addition-row">
              {row.map(({ power, product, index }) => <span key={power} className={showAddends && product ? 'active' : 'inactive'}>
                {showAddends ? product : '—'}{showAddends && index < places.length - 1 && <i>＋</i>}
              </span>)}
            </div>
          </div>)}
        </div>
        <output className="bit-total"><i aria-hidden="true">＝</i><strong>{stage > multiplicationStage ? value : '—'}</strong><span>10進数</span></output>
      </div>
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
  const [selection, setSelection] = useState<{ value: number }>();
  const weights = target === 10;
  const raw = base === 2 ? value.toString(2) : '';
  const weightMessages = [
    'まず、それぞれの数字と位の重みを見よう。',
    ...(base === 16 ? ['各桁の数字が表す値を、10進数で書こう。'] : []),
    '各桁の値に位の重みを掛けると、足す値が出るよ。',
    '各桁が表す値を全部足そう。合計が10進数だよ。',
  ];
  const max = weights ? weightMessages.length - 1 : base === 2 ? binaryToHexStepCount(hex.length) : 2 * hex.length;
  const message = weights ? weightMessages[index] : base === 2
    ? forwardMessage(index, binary, raw)
    : hexToBinaryMessage(index, hex, binary);

  return (
    <div className="radix-walkthrough" data-grouping={!weights} data-activity-workspace data-activity-align="start">
      <StepControls index={index} max={max} onChange={setIndex} />
      <Coach message={message} />
      {weights
        ? <WeightCards digits={base === 2 ? binary : hex} base={base} value={value} stage={index} onDigitChange={onDigitChange} />
        : base === 2 ? <ForwardNibbles binary={binary} raw={raw} stage={index} onLookup={value => setSelection({ value })} />
          : <HexToBinaryGroups binary={binary} hex={hex} stage={index} onLookup={value => setSelection({ value })} />}
      {!weights && <HexLookup selection={selection} />}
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
  const hex = value.toString(16).toUpperCase().padStart(Math.ceil(width / 4), '0');

  if (base === 10) return <DecimalWalkthrough value={value} target={target === 16 ? 16 : 2} binary={binary} hex={hex} />;
  return <RadixWalkthrough value={value} base={base} target={target} binary={binary} hex={hex} onDigitChange={onDigitChange} />;
}
