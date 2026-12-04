import { SectionTerms } from '@/app/components/revision2027/ImportantTerms';
import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import { sections, importantTerms } from './lessonData';
import { worksheetExcerpts } from '../worksheetExcerpts';
import Image from 'next/image';
import type { ReactNode } from 'react';
import celebratingMascot from '@/public/mascots/student-celebrating.png';

export const markStudyText = createStudyHighlighter([], {}, { name: '05', excerpts: worksheetExcerpts });

export function SectionHeading({ number, label, title, question }: { number: string; label: string; title: string; question: string }) {
  return <><div className="section-kicker"><span>{number}</span><p>{label}</p></div><div className="section-title-row"><h2>{markStudyText(title)}</h2><p className="section-question">{markStudyText(question)}</p></div></>;
}

export function PrintBadge({ numbers }: { numbers: string }) {
  return <span className="print-badge"><small>プリント練習</small><b>{numbers}</b></span>;
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return <details className="learn-more"><summary>{title}</summary><div>{markStudyText(children)}</div></details>;
}

export function PracticeCelebration({ message }: { message: string }) {
  return <div className="practice-celebration" role="status">
    <div className="mission-confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => <i key={index} />)}</div>
    <span aria-hidden="true">🎉</span><div><strong>全問正解！</strong><p>{message}</p></div>
    <Image src={celebratingMascot} alt="両手を上げて全問正解を喜ぶ生徒のマスコット" />
  </div>;
}

export function StudyTerms({ number }: { number: number }) {
  return <SectionTerms section={sections[number - 1]} terms={importantTerms} />;
}
