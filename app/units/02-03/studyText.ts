import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import { jpegFormatExcerpt, jpegImageExcerpt, worksheetExcerpts } from './worksheetExcerpts';

export const markStudyText = createStudyHighlighter([], {}, { name: '02-03', excerpts: worksheetExcerpts });
export const markFormats = createStudyHighlighter([], {}, {
  name: '02-03',
  excerpts: { ...worksheetExcerpts, JPEG: jpegFormatExcerpt },
});
export const markImageFormats = createStudyHighlighter([], {}, {
  name: '02-03',
  excerpts: { ...worksheetExcerpts, JPEG: jpegImageExcerpt },
});
