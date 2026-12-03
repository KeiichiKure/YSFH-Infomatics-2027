import type { WorksheetExcerpt } from '@/app/components/revision2027/WorksheetPopup';

export const worksheetExcerpts: Readonly<Record<string, WorksheetExcerpt>> = {
  "プレゼンテーション": {
    number: "①",
    label: "直接・同期",
    sentence: "会話、|プレゼンテーション|",
  },
  "Web会議": {
    label: "間接・同期",
    sentence: "電話、テレビ会議・|Web会議|…",
  },
  "メッセージアプリ": {
    number: "②",
    label: "間接・非同期",
    sentence: "手紙、電子メール、SNS、|メッセージアプリ|",
  },
  "個別型": {
    number: "③",
    label: "送信者が１人・受信者が１人",
    sentence: "|個別型|",
  },
  "マスコミ型": {
    number: "④",
    label: "送信者が１人・受信者が多数",
    sentence: "|マスコミ型|",
  },
  "逆マスコミ型": {
    number: "⑤",
    label: "送信者が多数・受信者が１人",
    sentence: "|逆マスコミ型|",
  },
  "会議型": {
    number: "⑥",
    label: "送信者が多数・受信者が多数",
    sentence: "|会議型|",
  },
  "横浜": {
    number: "⑦",
    label: "1870年　電信サービス",
    sentence: "東京・|横浜|に架設された電信線で開始される。",
  },
  "京都": {
    number: "⑧",
    label: "1871年　郵便事業",
    sentence: "東京・大阪・|京都|間で郵便の取扱いが開始される。",
  },
  "ラジオ放送": {
    number: "⑩",
    label: "1925年　|ラジオ放送|",
    sentence: "NHKにより開始。第一声は「アー、アー、聞こえますか」",
  },
  "テレビ放送": {
    number: "⑪",
    label: "1953年　|テレビ放送|",
    sentence: "NHKにより開始。当時はすべて生放送であった。",
  },
  "ブロードバンド": {
    number: "⑫",
    label: "2000年　|ブロードバンド|",
    sentence: "インターネットの通信速度が向上、通信料定額制が可能となる。",
  },
  "伝播性": {
    number: "⑬",
    label: "手紙 → 電子メール・Webページ",
    sentence: "|伝播性|・即時性が高まった。",
  },
  "双方向性": {
    number: "⑭",
    label: "ラジオ・テレビ → SNS、メッセージアプリ",
    sentence: "|双方向性|コミュニケーションが普及した。",
  },
  "利便性": {
    number: "⑮",
    label: "有線 → 無線・ポータビリティ",
    sentence: "|利便性|が飛躍的に高まった。",
  },
  "ポータビリティ": {
    label: "有線 → 無線・|ポータビリティ|",
    sentence: "利便性が飛躍的に高まった。",
  },
  "ビッグデータ": {
    number: "⑯",
    sentence: "情報量の増加によって、さまざまなデータが|ビッグデータ|という形で蓄積され、人工知能などの技術革新によって、社会や経済への活用が期待されている。",
  },
  "ユーザ名＠ドメイン名": {
    number: "⑰",
    label: "メールアドレス",
    sentence: "|ユーザ名＠ドメイン名|の形式である。",
  },
  "FROM": {
    number: "⑱",
    label: "|FROM|",
    sentence: "送信者のメールアドレス",
  },
  "TO": {
    number: "⑲",
    label: "|TO|",
    sentence: "主たる相手となる受信者のメールアドレス。",
  },
  "CC": {
    number: "⑳",
    label: "|CC|",
    sentence: "Carbon Copy。「返信は不要だが、あなたにもこの件を知っていてほしい」という場合。",
  },
  "BCC": {
    number: "㉑",
    label: "|BCC|",
    sentence: "Blind Carbon Copy。「ほかの人には内緒で」という意味合いがあり、ここに記入されたアドレスは、TOやCCの人には知られない。お互いのBCCのアドレスも知られない。",
  },
  "即時性": {
    label: "手紙 → 電子メール・Webページ",
    sentence: "伝播性・|即時性|が高まった。",
  },
  "アナログ": {
    label: "|アナログ情報| → デジタル情報",
    sentence: "文字・音声・静止画・動画を統合して扱える。",
  },
  "デジタル": {
    label: "アナログ情報 → |デジタル情報|",
    sentence: "文字・音声・静止画・動画を統合して扱える。",
  },
  "件名": {
    label: "|件名|",
    sentence: "本文の内容がわかるように簡潔に必ず書く。",
  },
  "署名": {
    label: "本文",
    sentence: "受信者が読みやすいように適切に改行する。末尾には|署名|と添付ファイルがある場合は、そのことを本文に記載しておく。",
  },
};

export const yokohamaTelephoneExcerpt: WorksheetExcerpt = {
  number: '⑨',
  label: '1890年　電話サービス',
  sentence: '東京と|横浜|で電話交換サービスが開始される。',
};
