'use client';

import { useRef, useState, type FormEvent } from 'react';
import { BaseCounter } from './BaseCounter';
import { ConversionIntro, ConversionWalkthrough, type Base } from './ConversionWalkthrough';
import { SectionTerms } from './ImportantTerms';
import '../conversion.css';

const bases = [10, 2, 16] as const;
const MAX_VALUE = 0xFFFFFFFF;
const patterns = { 2: /^[01]+$/, 10: /^\d+$/, 16: /^[0-9a-fA-F]+$/ };
const maxDigits = { 2: 32, 10: 10, 16: 8 };
const examples = { 2: '1110000111', 10: '120', 16: 'FD' };

function parseValue(input: string, base: Base) {
  const text = input.trim();
  if (text.length > maxDigits[base] || !patterns[base].test(text)) return null;
  const value = Number.parseInt(text, base);
  return value <= MAX_VALUE ? value : null;
}

const practiceSets: readonly { from: Base; input: string; targets: readonly Base[] }[] = [
  { from: 10, input: '120', targets: [2, 16] },
  { from: 10, input: '255', targets: [2, 16] },
  { from: 2, input: '11100011', targets: [10, 16] },
  { from: 2, input: '01101011', targets: [10, 16] },
  { from: 16, input: 'FD', targets: [10, 2] },
  { from: 16, input: 'AC', targets: [10, 2] },
];

const practice = practiceSets.flatMap(({ from, input, targets }, index) =>
  targets.map((target, offset) => ({ id: 13 + index * 2 + offset, from, input, target })));

type Problem = typeof practice[number];
type Conversion = Omit<Problem, 'id'>;
type Run = Conversion & { key: number; problemId?: number };

function PracticeCard({ problem, onExplain }: { problem: Problem; onExplain: (problem: Problem) => void }) {
  const [answer, setAnswer] = useState('');
  const [check, setCheck] = useState<'empty' | 'correct' | 'wrong'>();
  const { id, from, input, target } = problem;

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = answer.trim();
    if (!text) {
      setCheck('empty');
      return;
    }
    setCheck(patterns[target].test(text) && Number.parseInt(text, target) === Number.parseInt(input, from) ? 'correct' : 'wrong');
  }

  return (
    <article className="conversion-practice-card" data-check={check} id={`conversion-practice-${id}`}>
      <form onSubmit={checkAnswer}>
        <small>プリント練習{id}</small>
        <h4>{from}進数 <b>{input}</b> → {target}進数</h4>
        <label>
          <span>{target}進数の答え</span>
          <input value={answer} onChange={event => { setAnswer(event.target.value); setCheck(undefined); }} aria-label={`プリント練習${id}の答え`} inputMode={target === 16 ? 'text' : 'numeric'} autoComplete="off" />
        </label>
        <button type="submit" className="check-button">答え合わせ</button>
        {check === 'wrong' && <button type="button" className="text-button" data-activity-jump onClick={() => onExplain(problem)}>上のシミュレーターで答えを確認</button>}
        <p role="status">{check === 'correct' ? '✓ 正解！' : check === 'wrong' ? '× 途中の計算を確かめてみよう。' : check === 'empty' ? '答えを入力してください。' : target === 2 ? '先頭の0は省略できます。' : ''}</p>
      </form>
    </article>
  );
}

export function BaseLab() {
  const [draft, setDraft] = useState<Conversion>({ from: 10, input: examples[10], target: 2 });
  const [run, setRun] = useState<Run>();
  const [invalid, setInvalid] = useState(false);
  const runKey = useRef(0);
  const simulator = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = run ? parseValue(run.input, run.from) : null;
  const typedBits = run?.from === 16 ? run.input.trim().length * 4 : run?.from === 2 ? run.input.trim().length : 0;
  const width = value === null ? 8 : run?.from === 2 && run.target === 10
    ? Math.max(8, typedBits)
    : Math.max(8, Math.ceil(Math.max(value.toString(2).length, typedBits) / 8) * 8);

  function editDraft(next: Conversion) {
    setDraft(next);
    setRun(undefined);
    setInvalid(false);
  }

  function begin(conversion: Conversion, problemId?: number) {
    setRun({ ...conversion, problemId, key: ++runKey.current });
    window.requestAnimationFrame(() => {
      const walkthrough = simulator.current?.querySelector<HTMLElement>('[data-activity-workspace]');
      if (!walkthrough || window.innerWidth < 960) return;
      if (conversion.from === 10 || walkthrough.getBoundingClientRect().bottom > window.innerHeight - 8) {
        walkthrough.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (parseValue(draft.input, draft.from) === null) {
      setInvalid(true);
      return;
    }
    begin(draft);
  }

  function explain({ id, ...problem }: Problem) {
    editDraft(problem);
    begin(problem, id);
    simulator.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    heading.current?.focus({ preventScroll: true });
  }

  function changeDigit(index: number, digit: string) {
    if (value === null || !run) return;
    const digits = value.toString(run.from).toUpperCase().padStart(run.from === 16 ? width / 4 : width, '0');
    const input = `${digits.slice(0, index)}${digit}${digits.slice(index + 1)}`;
    setDraft({ ...draft, input });
    setRun({ ...run, input });
  }

  return (
    <section className="learning-section" id="bases">
      <div className="section-kicker"><span>4</span><p>進法の関係 · 教科書 p.55</p></div>
      <div className="section-title-row"><div><p className="step-label">変換する</p><h2>同じ数を、3つの顔で見る</h2></div><p className="section-question">答えだけでなく、変換の道筋を説明できるようになろう。</p></div>
      <BaseCounter />
      <div className="converter-panel" id="base-converter" ref={simulator}>
        <h3 ref={heading} tabIndex={-1}>演算装置くんと進法変換</h3>
        {!run && <ConversionIntro />}
        <form className="converter-source" onSubmit={start} data-ready={!run}>
          <label><span>変換前の進法</span><select value={draft.from} onChange={event => {
            const from = Number(event.target.value) as Base;
            editDraft({ from, input: examples[from], target: from === 10 ? 2 : 10 });
          }}>{bases.map(base => <option key={base} value={base}>{base}進数</option>)}</select></label>
          <label className="converter-value"><span>{draft.from}進数の値</span><input value={draft.input} onChange={event => editDraft({ ...draft, input: event.target.value })} inputMode={draft.from === 16 ? 'text' : 'numeric'} placeholder={`例：${examples[draft.from]}`} aria-invalid={invalid} aria-describedby={!run ? 'conversion-start-guide' : undefined} autoComplete="off" /></label>
          <label><span>変換先の進法</span><select value={draft.target} onChange={event => editDraft({ ...draft, target: Number(event.target.value) as Base })}>{bases.filter(base => base !== draft.from).map(base => <option key={base} value={base}>{base}進数にする</option>)}</select></label>
          <button className="check-button" type="submit">開始</button>
          {invalid && <p className="input-error" role="alert">使える数字で入力してください。2進数は32桁、10進数は4294967295、16進数はFFFFFFFFまでです。</p>}
        </form>
        {run && value !== null && (
          <>
            <ConversionWalkthrough key={run.key} value={value} base={run.from} target={run.target} width={width} onDigitChange={changeDigit} />
            {run.problemId && <p className="conversion-practice-return"><a href={`#conversion-practice-${run.problemId}`}>プリント練習{run.problemId}に戻る ↓</a></p>}
          </>
        )}
      </div>

      <div className="worksheet-quiz conversion-practice" id="conversion-practice">
        <div className="quiz-heading"><div><p className="step-label">プリント連動</p><h3>13〜24を自力で変換</h3></div></div>
        <p>まず自分で解きます。間違えた問題は、上のシミュレーターに読み込んで途中の計算を確認できます。</p>
        <div className="conversion-practice-grid">
          {practice.map(problem => <PracticeCard key={problem.id} problem={problem} onExplain={explain} />)}
        </div>
      </div>
      <SectionTerms sectionNumber={4} />
    </section>
  );
}
