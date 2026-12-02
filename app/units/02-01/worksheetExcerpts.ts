import type { importantTerms } from './importantTerms';

export type WorksheetTermId = typeof importantTerms[number]['id'];

type WorksheetExcerpt = {
  number: string;
  label?: string;
  sentence: string;
  note?: string;
};

// 縦線で囲んだ語が、プリントで空欄になっている箇所です。
export const worksheetExcerpts: Record<WorksheetTermId, WorksheetExcerpt> = {
  continuous: {
    number: '①',
    label: 'アナログ',
    sentence: '温度や音の強さ、光の明るさなど連続的に変化する量を、柱の長さや電圧などの|連続的|な量で表現する方法',
  },
  discrete: {
    number: '②',
    label: 'デジタル',
    sentence: '温度や音の強さ、光の明るさなど連続的に変化する量を、時間的または空間的に一定の間隔で区切り、|離散的|な量で表現する方法',
  },
  'binary-system': {
    number: '③',
    sentence: 'このように０と１の組み合わせで数を表現する方法を|２進法|、③（2進法）で表した数値を２進数という。',
  },
  'binary-number': {
    number: '④',
    sentence: 'このように０と１の組み合わせで数を表現する方法を２進法、③（2進法）で表した数値を|２進数|という。',
  },
  bit: {
    number: '⑤',
    sentence: '情報量の最小単位を|ビット|といい、２進数の１桁に相当する。',
  },
  'eight-bits': {
    number: '⑥',
    sentence: 'また、|８ビット|をまとめて１バイトという。',
  },
  byte: {
    number: '⑦',
    sentence: 'また、８ビットをまとめて|１バイト|という。',
  },
  '1024': {
    number: '⑧',
    sentence: '大きな情報量は、慣習的に２¹⁰＝|１０２４|倍ごとに、１ＫＢ（キロバイト）１ＭＢ（メガバイト）１ＧＢ（ギガバイト）１ＴＢ（テラバイト）などを用いることが多い。',
  },
  'decimal-system': {
    number: '⑨',
    sentence: '私たちが日常的に利用している数値は、０から９までの１０種類の数字を用いた|１０進法|で表現されている。',
  },
  'decimal-number': {
    number: '⑩',
    sentence: '⑨（10進法）で表現された数値を|10進数|という。',
  },
  'hexadecimal-system': {
    number: '⑪',
    sentence: '２進数は一般に桁数が多くなるため、０から９までの１０種類の数字とＡからＦまでの６種類の文字を組み合わせて表現する|１６進法|も使われる。',
  },
  'hexadecimal-number': {
    number: '⑫',
    sentence: '⑪（16進法）で表現された数字を|16進数|という。',
  },
  'single-byte': {
    number: '㉕',
    sentence: '１バイトで２⁸（＝２５６)種類、２バイトで２¹⁶（＝６５５３６）種類の文字を表現できることから、英数字や記号などは（|1バイト|）漢字などは（2バイト）以上で表す。',
  },
  'two-bytes': {
    number: '㉖',
    sentence: '１バイトで２⁸（＝２５６)種類、２バイトで２¹⁶（＝６５５３６）種類の文字を表現できることから、英数字や記号などは（1バイト）漢字などは（|2バイト|）以上で表す。',
  },
  mojibake: {
    number: '㉗',
    sentence: '異なる文字コードを採用している情報機器の間では、同じ2進数のコードでも別の文字として表示される|文字化け|という現象や、他の機種では正しく表示されない機種依存文字が存在する。',
  },
  'platform-dependent': {
    number: '㉘',
    sentence: '異なる文字コードを採用している情報機器の間では、同じ2進数のコードでも別の文字として表示される文字化けという現象や、他の機種では正しく表示されない|機種依存文字|が存在する。',
  },
  'variable-length': {
    number: '㉙',
    sentence: 'UTF-8はUnicodeの一種で、１文字を１～６バイトの|可変長|で表現するのが特徴である。',
    note: '現在のUTF-8では、Unicodeのコードポイント1つを1〜4バイトで表します。',
  },
};
