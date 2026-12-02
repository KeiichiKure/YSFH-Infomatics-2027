import { SectionTerms } from '@/app/components/revision2027/ImportantTerms';
import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import { sections, importantTerms } from './lessonData';
import type { ReactNode } from 'react';

export const markStudyText = createStudyHighlighter([
  ...importantTerms.map(({ term }) => term),
  '主記憶装置', '補助記憶装置', '主記憶', '補助記憶', '制御装置', '演算装置', '入力装置', '出力装置', 'OS', '応用ソフトウェア', '拡張子', 'ドライバ',
]);

export function SectionHeading({ number, label, title, question }: { number: string; label: string; title: string; question: string }) {
  return <><div className="section-kicker"><span>{number}</span><p>{label}</p></div><div className="section-title-row"><h2>{markStudyText(title)}</h2><p className="section-question">{markStudyText(question)}</p></div></>;
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return <details className="learn-more"><summary>{title}</summary><div>{markStudyText(children)}</div></details>;
}

export function StepControls({ step, count, onChange, label }: { step: number; count: number; onChange: (step: number) => void; label: string }) {
  return <div className="hw-controls" aria-label={label}><button type="button" onClick={() => onChange(step - 1)} disabled={step === 0}>← 前へ</button><output aria-live="polite">{step + 1} / {count}</output><button type="button" onClick={() => onChange(step + 1)} disabled={step === count - 1}>次へ →</button><button type="button" onClick={() => onChange(0)} disabled={step === 0}>最初に戻す</button></div>;
}

export function StudyTerms({ number }: { number: number }) {
  return <SectionTerms section={sections[number - 1]} terms={importantTerms} />;
}
