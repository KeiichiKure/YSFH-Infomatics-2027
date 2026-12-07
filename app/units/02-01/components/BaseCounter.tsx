'use client';

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref } from 'react';
import { WorksheetTerm } from './WorksheetTerm';
import '../base-counter.css';

const zero = BigInt(0);
const one = BigInt(1);
const tableBlockSize = BigInt(64);
const tableRowCount = 257;

const bases = [
  { radix: 2, label: '2進数', digits: '0・1', system: 'binary-system', term: 'binary-number' },
  { radix: 10, label: '10進数', digits: '0〜9', system: 'decimal-system', term: 'decimal-number' },
  { radix: 16, label: '16進数', digits: '0〜9・A〜F', system: 'hexadecimal-system', term: 'hexadecimal-number' },
] as const;

const speeds = [
  { label: 'ゆっくり', delay: 1000 },
  { label: '速く', delay: 250 },
  { label: '超速く', delay: 80 },
];

function formatCount(value: bigint, radix: number) {
  return value.toString(radix).toUpperCase();
}

function isCarry(value: bigint, radix: number) {
  return value !== zero && value % BigInt(radix) === zero;
}

function describeCount(value: bigint, increased: boolean) {
  return bases.map(({ radix, label }) => `${label}${formatCount(value, radix)}${increased && isCarry(value, radix) ? '、桁上がり' : ''}`).join('。');
}

function CountRow({ value, previousValue, base }: { value: bigint; previousValue: bigint; base: typeof bases[number] }) {
  const { radix, digits, system, term } = base;
  const current = formatCount(value, radix);
  const previous = formatCount(previousValue, radix).padStart(current.length, '0').slice(-current.length);
  const lastCarry = value - value % BigInt(radix);
  const carrying = previousValue < value && isCarry(value, radix);
  const firstChanged = [...current].findIndex((digit, index) => digit !== previous[index]);

  return (
    <div className="base-count-row" data-carry={carrying}>
      <div className="base-count-label">
        <h4><WorksheetTerm id={term} /></h4>
        <p><WorksheetTerm id={system} />で使う数字 {digits}</p>
      </div>
      <div className="base-count-digits">
        <span className="base-count-assistive">{current}</span>
        {[...current].map((digit, index) => {
          const place = current.length - index - 1;
          let state;
          if (previous[index] !== digit) {
            state = carrying ? (index === firstChanged ? 'carry' : 'reset') : 'changed';
          }
          return (
            <span className="base-count-digit" key={place} data-change={state} aria-hidden="true">
              {state === 'carry' && <span className="base-count-arrow">↑</span>}
              {digit}
            </span>
          );
        })}
      </div>
      <div className="base-count-history">
        <span>{carrying ? '↑ 桁上がり' : '直近の桁上がり'}</span>
        <b>{lastCarry === zero ? '—' : `${formatCount(lastCarry - one, radix)} → ${formatCount(lastCarry, radix)}`}</b>
      </div>
    </div>
  );
}

const CountTableRow = memo(function CountTableRow({ value, active, rowRef }: {
  value: bigint;
  active: boolean;
  rowRef?: Ref<HTMLTableRowElement>;
}) {
  return (
    <tr ref={rowRef} aria-current={active ? 'true' : undefined}>
      {bases.map(({ radix }) => {
        const carried = isCarry(value, radix);
        return (
          <td key={radix} data-carry={carried || undefined}>
            <span className="base-table-number">{formatCount(value, radix)}</span>
            {carried && <><span className="base-table-arrow" aria-hidden="true">↑</span><span className="base-count-assistive"> 桁上がり</span></>}
            {active && radix === 10 && <span className="base-table-current">現在</span>}
          </td>
        );
      })}
    </tr>
  );
});

function CountTable({ value }: { value: bigint }) {
  const scrollport = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLTableSectionElement>(null);
  const currentRow = useRef<HTMLTableRowElement>(null);
  const block = value / tableBlockSize;
  const start = block > zero ? (block - one) * tableBlockSize : zero;
  const rows = useMemo(() => Array.from({ length: tableRowCount }, (_, index) => start + BigInt(index)), [start]);

  function showCurrent() {
    const viewport = scrollport.current;
    const row = currentRow.current;
    const head = header.current;
    if (!viewport || !row || !head) return;

    const rowBounds = row.getBoundingClientRect();
    const availableCenter = (viewport.clientHeight + head.offsetHeight) / 2;
    const offset = rowBounds.top - viewport.getBoundingClientRect().top + rowBounds.height / 2 - availableCenter;
    viewport.scrollTo({ top: viewport.scrollTop + offset, behavior: 'instant' });
  }

  useLayoutEffect(showCurrent, [value]);

  return (
    <section className="base-count-table" aria-labelledby="base-table-title">
      <div className="base-table-bar">
        <h4 id="base-table-title">数の変化を一覧で見る</h4>
        <button type="button" className="text-button" data-activity-jump onClick={showCurrent}>現在の行へ</button>
      </div>
      <p id="base-table-guide"><span className="base-table-arrow" aria-hidden="true">↑</span> 前の行から桁上がり。停止中は表をスクロールできます。</p>
      <div ref={scrollport} className="base-table-scroll" tabIndex={0} role="region" aria-labelledby="base-table-title" aria-describedby="base-table-guide">
        <table aria-labelledby="base-table-title">
          <thead ref={header}><tr>{bases.map(({ radix, label }) => <th key={radix} scope="col">{label}</th>)}</tr></thead>
          <tbody>
            {rows.map(row => <CountTableRow key={row.toString()} value={row} active={row === value} rowRef={row === value ? currentRow : undefined} />)}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function BaseCounter() {
  const [count, setCount] = useState({ value: zero, previousValue: zero, delay: 0, announcement: '' });
  const { value, previousValue, delay, announcement } = count;

  useEffect(() => {
    if (delay === 0) return;
    const timer = window.setInterval(() => {
      setCount(current => current.delay === delay ? { ...current, previousValue: current.value, value: current.value + one } : current);
    }, delay);
    return () => window.clearInterval(timer);
  }, [delay]);

  function step(amount: bigint) {
    setCount(current => {
      const next = current.value + amount;
      if (next < zero) return current;
      return { value: next, previousValue: current.value, delay: 0, announcement: describeCount(next, amount > zero) };
    });
  }

  function pause() {
    setCount(current => ({ ...current, delay: 0, announcement: `停止。${describeCount(current.value, current.previousValue < current.value)}` }));
  }

  function reset() {
    setCount({ value: zero, previousValue: zero, delay: 0, announcement: 'すべて0に戻しました。' });
  }

  return (
    <section className="base-counter" id="base-counter" aria-labelledby="base-counter-title">
      <div className="base-count-workspace" data-activity-workspace data-activity-align="start">
        <header>
          <h3 id="base-counter-title">0から数えて、桁上がりを見つけよう</h3>
          <p>同じ数を3つの進法で表示します。16進数のA〜Fは10〜15です。</p>
        </header>
        <div className="base-count-controls">
          <div className="base-count-buttons">
            <button type="button" className="check-button" onClick={() => step(one)}>1増やす</button>
            <button type="button" className="text-button" onClick={() => step(-one)} disabled={value === zero}>1減らす</button>
            <button type="button" className="text-button" onClick={reset}>0に戻す</button>
          </div>
          <div className="base-count-auto" role="group" aria-label="自動で1ずつ増やす">
            <span>自動</span>
            <div className="base-count-buttons">
              {speeds.map(speed => (
                <button type="button" className="text-button" key={speed.delay} aria-pressed={delay === speed.delay}
                  onClick={() => setCount(current => ({ ...current, delay: speed.delay, announcement: '' }))}>
                  {speed.label}
                </button>
              ))}
              <button type="button" className="text-button" onClick={pause} disabled={delay === 0}>停止</button>
            </div>
          </div>
        </div>
        <div className="base-count-comparison">
          <div className="base-count-display">
            <div className="base-count-readouts">
              {bases.map(base => <CountRow key={base.radix} base={base} value={value} previousValue={previousValue} />)}
            </div>
            <p className="base-count-guide">桁上がりでは、右の桁が0に戻り、↑の桁が1増えます。</p>
          </div>
          <CountTable value={value} />
        </div>
      </div>
      <p className="base-count-assistive" role="status">{announcement}</p>
    </section>
  );
}
