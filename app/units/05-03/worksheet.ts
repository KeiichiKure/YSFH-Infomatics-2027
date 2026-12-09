import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import type { ImportantTerm } from '@/app/components/revision2027/ImportantTerms';
import type { WorksheetExcerpt } from '@/app/components/revision2027/WorksheetPopup';
import { sections, terms } from './model';

export const importantTerms: ImportantTerm[] = terms.map(([blank, term, definition, number]) => ({
  id: blank,
  term,
  definition: definition.replace(/プリントの空欄は「4」。$/, ''),
  sectionId: sections[number - 1][0],
}));

const excerpts: Record<string, WorksheetExcerpt> = {
  URL: { number: '②', sentence: 'ユーザがブラウザに、www.kantei.go.jp/index.htmlと|URL|を入力する。' },
  DNS: { number: '③', sentence: 'クライアントがwww.kantei.go.jpのIPアドレスを|DNS|サーバに問い合わせる。' },
  ルータ: { number: '④', sentence: 'IPアドレスから、複数の|ルータ|を経由してWebサーバに向かう。' },
  パケット: { number: '⑤', sentence: 'Webサーバは、該当するWebサイトのページのデータを|パケット|に分割して、それぞれのパケットに⑥（ヘッダ情報）を付加して送信する。' },
  ヘッダ情報: { number: '⑥', sentence: 'Webサーバはページのデータを⑤（パケット）に分割して、それぞれの⑤（パケット）に|ヘッダ情報|を付加して、HTTPSのプロトコルで送信する。' },
  SMTP: { number: '⑧', sentence: 'メールの送受信には、TCP/IP上の⑦（4）層にあるプロトコルである|SMTP|送信・転送やPOP受信または⑨（IMAP）受信を使う。' },
  IMAP: { number: '⑨', sentence: 'メールの送受信には、TCP/IP上の⑦（4）層にあるプロトコルである⑧（SMTP）送信・転送やPOP受信または|IMAP|受信を使う。' },
  情報セキュリティポリシー: { number: '⑩', sentence: '基本方針・対策基準・実施手順のうち、基本方針と対策基準をあわせて、|情報セキュリティポリシー|という。' },
  なりすまし: { number: '⑪', sentence: '不正に取得した他人のIDとパスワードでログインすることを|なりすまし|という。' },
  ブルートフォースアタック: { number: '⑫', sentence: 'パスワードを総当たりで試す方法は|ブルートフォースアタック|（総当たり攻撃）と呼ばれる。' },
  リバースブルートフォースアタック: { number: '⑬', sentence: 'パスワードを固定してIDを変えながら総当たりする方法は|リバースブルートフォースアタック|という。' },
  辞書攻撃: { number: '⑭', sentence: '辞書にある文字列を組み合わせたパスワードを用いてログインを試す攻撃は、特に|辞書攻撃|と呼ばれる。' },
  フィッシング: { number: '⑮', sentence: '正規のWebサイトになりすまして、IDやパスワードの入力を求めることは禁じられている。これは|フィッシング|行為である。' },
  ワーム: { number: '⑯', label: 'ワーム', sentence: 'ファイルを宿主とせず、独立したプログラムで、自己増殖してシステムに拡散するプログラム。' },
  ランサムウェア: { number: '⑰', label: 'ランサムウェア', sentence: '利用者のシステムのアクセスを制限し、解除するためには金銭を払うよう要求するプログラム。' },
  遠隔操作: { number: '⑱', label: 'トロイの木馬', sentence: 'ファイルやアプリなどに偽装して、コンピュータ内部へひそかに侵入していろいろな働きをするプログラム。|遠隔操作|などをされる場合もある。' },
  ファイアウォール: { number: '⑲', sentence: '不正アクセスの対策として、正規のアクセスのみを許可して不正なアクセスを拒否する機能をもつ|ファイアウォール|を設置する。' },
  ポート: { number: '⑳', sentence: '管理者としては、不要な|ポート|はすべて閉じる、アクセスログを取る、定期的に点検する、パスワードを厳重に管理するなどが必要となる。' },
  アクセス権: { number: '㉑', sentence: '特定のユーザやグループに対し、管理者がそれぞれに|アクセス権|を与える。' },
  アクセス制御: { number: '㉒', sentence: '管理者がそれぞれのユーザやグループに㉑（アクセス権）を与えることを|アクセス制御|という。' },
  パリティビット: { number: '㉓', sentence: '7ビットの送信データに追加し、「1」の個数を偶数個または奇数個にそろえる。この付加した1ビットを|パリティビット|という。' },
  パリティチェック: { number: '㉔', sentence: '㉓（パリティビット）を用いて誤りを検出する方法を|パリティチェック|という。' },
};
excerpts['ヘッダ'] = excerpts['ヘッダ情報'];
excerpts['ポート番号'] = excerpts['ポート'];
const rules = { ポート: '(?<![サレ])ポート(?![フォ])', パケット: '(?<![ァ-ヶ])パケット' };

export const markStudyText = createStudyHighlighter([], rules, { name: '05-03', excerpts });

function applicationLayer(number: string, sentence: string) {
  const item = { number, sentence };
  return createStudyHighlighter([], rules, {
    name: '05-03',
    excerpts: {
      ...excerpts,
      '第4層（アプリケーション層）': item,
      '第4層': item,
      '4層': item,
      'アプリケーション層': item,
    },
  });
}

const webStudyText = applicationLayer('①', 'WebブラウザでWebページを閲覧する場合、クライアントとWebサーバは、TCP/IP上の|4|層にあるHTTPSを使う。');
const mailStudyText = applicationLayer('⑦', 'メールの送受信には、TCP/IP上の|4|層にある⑧（SMTP）送信・転送やPOP受信、⑨（IMAP）受信を使う。');

export function studyTextFor(id: string) {
  if (id === 'web' || id === 'web-journey') return webStudyText;
  if (id === 'mail' || id === 'mail-journey') return mailStudyText;
  return markStudyText;
}
