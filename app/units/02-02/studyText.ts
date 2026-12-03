import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import { worksheetExcerpts } from './worksheetExcerpts';

export const markStudyText = createStudyHighlighter([], {
  波: '(?<![周電音超津短長正余三矩交高低])波(?![形長数])',
  画素: '画素(?![数化])',
}, {
  name: '02-02',
  excerpts: { ...worksheetExcerpts, 標本化: worksheetExcerpts.サンプリング, 画素: worksheetExcerpts.ピクセル },
});
