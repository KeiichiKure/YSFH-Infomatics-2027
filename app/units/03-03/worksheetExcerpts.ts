import type { WorksheetExcerpt } from '@/app/components/revision2027/WorksheetPopup';

const excerpts = {
  "論理積回路": {
    "number": "①",
    "label": "基本的な論理回路",
    "sentence": "AND回路（|論理積回路|）。"
  },
  "論理和回路": {
    "number": "②",
    "label": "基本的な論理回路",
    "sentence": "OR回路（|論理和回路|）。"
  },
  "否定回路": {
    "number": "③",
    "label": "基本的な論理回路",
    "sentence": "NOT回路（|否定回路|）。"
  },
  "否定論理積回路": {
    "number": "④",
    "label": "実際的な論理回路",
    "sentence": "NAND回路（|否定論理積回路|）。"
  },
  "否定論理和回路": {
    "number": "⑤",
    "label": "実際的な論理回路",
    "sentence": "NOR回路（|否定論理和回路|）。"
  },
  "排他的論理和回路": {
    "number": "⑥",
    "label": "実際的な論理回路",
    "sentence": "XOR（EOR）回路（|排他的論理和回路|）。"
  },
  "半加算回路": {
    "label": "|半加算回路|",
    "sentence": "1桁の2進数を2つ加算する回路。"
  },
  "全加算回路": {
    "label": "|全加算回路|",
    "sentence": "1桁の2進数を3つ加算する回路。下位からの桁上げに対応することができる。半加算回路を2つ組み合わせて表現できる。"
  },
  "ビットセット": {
    "number": "㊷",
    "label": "論理演算",
    "sentence": "論理演算を利用すれば、特定のビットだけを強制的に1にする（|ビットセット|）などのビット操作を行うことができる。"
  },
  "ビット反転": {
    "number": "㊸",
    "label": "論理演算",
    "sentence": "論理演算を利用すれば、ビット列を反転させる（|ビット反転|）などのビット操作を行うことができる。"
  },
  "論理演算": {
    "label": "論理演算",
    "sentence": "真と偽の2つの値による演算のことを|論理演算|といい、演算結果も真と偽のどちらかになる。"
  },
  "真理値表": {
    "label": "論理回路",
    "sentence": "|真理値表|を作成してみよう。"
  }
} satisfies Readonly<Record<string, WorksheetExcerpt>>;

export const worksheetExcerpts: Readonly<Record<string, WorksheetExcerpt>> = {
  ...excerpts,
  AND: excerpts.論理積回路,
  OR: excerpts.論理和回路,
  NOT: excerpts.否定回路,
  NAND: excerpts.否定論理積回路,
  NOR: excerpts.否定論理和回路,
  XOR: excerpts.排他的論理和回路,
  EOR: excerpts.排他的論理和回路,
};

export const nandCombinationExcerpt: WorksheetExcerpt = {
  number: '㉝',
  label: '論理回路の組み合わせ',
  sentence: 'AND回路・OR回路・NOT回路の演算は、|NAND|回路だけを用いて表現することができる。',
};
