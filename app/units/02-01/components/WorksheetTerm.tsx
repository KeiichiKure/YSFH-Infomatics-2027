import { WorksheetPopup } from '@/app/components/revision2027/WorksheetPopup';
import { worksheetExcerpts, type WorksheetTermId } from '../worksheetExcerpts';

export function WorksheetTerm({ id }: { id: WorksheetTermId }) {
  const excerpt = worksheetExcerpts[id];
  const term = excerpt.sentence.split('|')[1].normalize('NFKC');
  return <WorksheetPopup worksheet="02-01" text={term} excerpt={excerpt} />;
}
