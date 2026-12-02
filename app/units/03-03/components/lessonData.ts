import type { ImportantTerm, LearningSection } from '@/app/components/revision2027/ImportantTerms';
import { gateInfo, reviewTerms } from './logicModels';

export const sections: LearningSection[] = [
  { id: 'gates', number: 1, label: '論理回路', worksheetLabel: '06 · 1〜32' },
  { id: 'combinations', number: 2, label: '回路の組み合わせ', worksheetLabel: '06 · 33' },
  { id: 'adders', number: 3, label: '半加算・全加算', worksheetLabel: '06 · 34〜41' },
  { id: 'bitwise', number: 4, label: '論理演算', worksheetLabel: '06 · 42・43' },
];

const sectionByWorksheet = { 1: sections[0].id, 2: sections[2].id, 3: sections[3].id };

export const importantTerms: ImportantTerm[] = reviewTerms.flatMap(({ section, term, detail }) => {
  const gate = Object.values(gateInfo).find(({ japanese }) => japanese === term);
  const blank = detail.match(/プリント空欄(\d+)です。$/);
  const entry = {
    id: term, term, definition: detail.replace(/プリント空欄\d+です。$/, ''), sectionId: sectionByWorksheet[section],
    worksheetBlanks: gate ? [String(gate.number)] : blank ? [blank[1]] : undefined,
  };
  return term === gateInfo.NAND.japanese
    ? [entry, { ...entry, sectionId: sections[1].id, worksheetBlanks: ['33'] }]
    : [entry];
});
