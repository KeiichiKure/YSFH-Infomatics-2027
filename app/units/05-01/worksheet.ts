import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import type { ImportantTerm } from '@/app/components/revision2027/ImportantTerms';
import type { WorksheetExcerpt } from '@/app/components/revision2027/WorksheetPopup';
import { terms } from './networkModel';

export const sections = [
  ['network', 'ネットワークをつなぐ'],
  ['servers', 'サーバに依頼する'],
  ['protocol', '通信のルール'],
] as const;

export const importantTerms: ImportantTerm[] = terms.map((term, index) => ({
  id: term.blank ?? String(index),
  term: term.name,
  definition: term.detail,
  sectionId: sections[term.section - 1][0],
}));

const integration = 'コンピュータはハブ（有線）やアクセスポイント（無線）でLANに接続し、LANどうしはルータを用いて接続する。';
const transfer = 'TCP/IPのプロトコルによる通信では、送信側では、4層から1層に向かって、データが受け渡される。';
const excerpts: Record<string, WorksheetExcerpt> = {
  LAN: { number: '①', label: 'LAN', sentence: '会社や工場、学校など同一の建物や敷地内などの比較的狭い範囲の中で構築されるネットワークのこと。' },
  ISP: { number: '②', sentence: 'インターネットに接続するためにはインターネットサービスプロバイダ（|ISP|）と呼ばれるインターネット接続事業者と契約する。' },
  ファイルサーバ: { number: '③', label: 'ファイルサーバ', sentence: 'ネットワーク内でファイルを共有する機能を提供する。' },
  プロキシサーバ: { number: '④', label: 'プロキシサーバ', sentence: 'クライアントの代わりにWebサーバに接続する機能を提供する。' },
  Webサーバ: { number: '⑤', label: 'Webサーバ', sentence: '閲覧要求に応じて、Webページを公開する機能を提供する。' },
  ストリーミングサーバ: { number: '⑥', label: 'ストリーミングサーバ', sentence: '動画や音楽を配信する機能を提供する。' },
  認証サーバ: { number: '⑦', label: '認証サーバ', sentence: '正規の利用者かどうかを判別する機能を提供する。' },
  スイッチングハブ: { number: '⑧', label: 'スイッチングハブ', sentence: integration.replace('ハブ（有線）', '|ハブ（有線）|') },
  アクセスポイント: { number: '⑨', label: 'アクセスポイント', sentence: integration.replace('アクセスポイント', '|アクセスポイント|') },
  ルータ: { number: '⑩', label: 'ルータ', sentence: integration.replace('ルータ', '|ルータ|') },
  通信プロトコル: { number: '⑪', label: 'プロトコル', sentence: '情報を伝達し処理するための手順や形式が定められていて、コンピュータどうしがデータをやりとりする際の通信に関する取り決めのことを|通信プロトコル|という。' },
  OSI参照モデル: { number: '⑫', sentence: '⑪（通信プロトコル）を体系的にまとめた国際標準プロトコルに|OSI参照モデル|がある。' },
  'TCP/IP': { number: '⑬', label: 'TCP/IP', sentence: '実際のインターネットで使われている通信プロトコルで、4つの階層に分けられて効率的に制御されている。' },
  TCP: { number: '⑭', label: 'トランスポート層', sentence: '3層の具体的なプロトコルは|TCP|・UDP。' },
  UDP: { number: '⑮', label: 'トランスポート層', sentence: '3層の具体的なプロトコルはTCP・|UDP|。' },
  IP: { number: '⑯', label: 'インターネット層', sentence: '2層の具体的なプロトコルは|IP|。' },
  イーサネット: { number: '⑰', label: 'ネットワークインタフェース層', sentence: '1層の具体的なプロトコルに|イーサネット|とIEEE 802.11がある。' },
  ヘッダ情報: { number: '⑱', sentence: transfer + 'このとき、各層で処理が行われたことを示すデータのことを|ヘッダ情報|という。' },
  IPアドレス: { number: '⑲', sentence: 'インターネット層では、送信先・送信元それぞれの|IPアドレス|が付加される。' },
  MACアドレス: { number: '⑳', sentence: 'ネットワークインタフェース層では、送信先・送信元それぞれの|MACアドレス|が付加される。' },
  トレーラ: { number: '㉑', sentence: 'ネットワークインタフェース層では、エラーをチェックする|トレーラ|がつくこともある。' },
};
excerpts['ヘッダ'] = excerpts['ヘッダ情報'];
excerpts['プロトコル'] = excerpts['通信プロトコル'];
export const markStudyText = createStudyHighlighter([], {}, { name: '05-01', excerpts });
