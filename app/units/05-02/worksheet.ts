import { createStudyHighlighter } from '@/app/components/revision2027/StudyText';
import type { ImportantTerm } from '@/app/components/revision2027/ImportantTerms';
import type { WorksheetExcerpt } from '@/app/components/revision2027/WorksheetPopup';
import { sections, terms } from './model';

export const importantTerms: ImportantTerm[] = terms.map(([blank, term, definition, number]) => ({
  id: blank,
  term,
  definition,
  sectionId: sections[number - 1][0],
}));
importantTerms.push(
  { id: 'circuit-switching', term: '回線交換方式', definition: '通信する相手との回線を確保し、終わるまでその回線を占有する方式。', sectionId: 'routes' },
  { id: 'packet-switching', term: 'パケット交換方式', definition: 'データを小さなパケットに分け、異なる相手へのパケットが同じ回線を交代で使う方式。', sectionId: 'routes' },
);

const excerpts: Record<string, WorksheetExcerpt> = {
  IPv4: { number: '①', sentence: '現在広く利用されている|IPv4|という規格では、IPアドレスは②（32）ビットで表される。' },
  グローバルIPアドレス: { number: '③', sentence: 'インターネットに直接接続されているコンピュータには、|グローバルIPアドレス|というIPアドレスが個別に割り当てられている。' },
  IPv6: { number: '⑤', sentence: '急速にインターネットに接続するコンピュータ機器が増大したため、④（128）ビットの大きさをもつ|IPv6|という規格が作られ利用されるようになってきた。' },
  インターネットレジストリ: { number: '⑥', sentence: 'グローバルIPアドレスが重複しないように、|インターネットレジストリ|というIPアドレスの管理を委任されている組織により管理されている。' },
  プライベートIPアドレス: { number: '⑦', sentence: 'インターネットに直接接続されていないLANでは、IPアドレスを独自に割り当てることができる。このようなアドレスを|プライベートIPアドレス|という。' },
  サブネットマスク: { number: '⑧・⑮', sentence: 'LAN内にあるコンピュータがインターネットに接続するためには、プライベートIPアドレスのほかにネットワークの範囲を表す|サブネットマスク|や、ネットワークの出入口である⑨（デフォルトゲートウェイ）のIPアドレスが必要である。' },
  デフォルトゲートウェイ: { number: '⑨', sentence: 'LAN内にあるコンピュータがインターネットに接続するためには、プライベートIPアドレスのほかにネットワークの範囲を表す⑧（サブネットマスク）や、ネットワークの出入口である|デフォルトゲートウェイ|のIPアドレスが必要である。' },
  DHCP: { number: '⑩', sentence: 'IPアドレスなどは|DHCP|という機能を使うことによって、自動的に割り当てることもできる。' },
  NAPT: { number: '⑪', sentence: 'プライベートIPアドレスをもつコンピュータは、インターネットに接続するためにはグローバルIPアドレスが必要になる。そこで|NAPT|（IPマスカレード）を利用する。' },
  ポート番号: { number: '⑫', sentence: '⑪（NAPT）は、複数のプライベートIPアドレスを一つのグローバルIPアドレスに変換する技術で、|ポート番号|を利用して相互に変換され通信する。' },
  ホスト: { number: '⑬', sentence: 'ネットワーク内のコンピュータのことを|ホスト|という。' },
  プレフィックス表記: { number: '⑭', sentence: 'IPアドレスとネットワーク部のビット数を同時に表現する書き方を|プレフィックス|表記という。' },
  ドメイン名: { number: '㉑', sentence: 'WebページにアクセスするためのURLやメールアドレスでは、IPアドレスの代わりに|ドメイン名|を用いて、送信先のコンピュータを識別する仕組みになっている。' },
  FQDN: { number: '㉒', sentence: 'URLの場合は、ドメイン名または|FQDN|（完全修飾ドメイン名）と呼ばれる。' },
  名前解決: { number: '㉓', sentence: 'ドメイン名とIPアドレスを変換する必要がある。これを|名前解決|という。' },
  DNS: { number: '㉔', sentence: '㉓（名前解決）の仕組みを|DNS|といい、DNSサーバがその変換を行っている。' },
  回線交換方式: { label: '回線交換方式', sentence: '通話する二点間を直接接続して回線を確立してから通信をしていた。二点間の通信のために回線を占有するため、他人はその回線を利用することができない。' },
  パケット交換方式: { label: 'パケット交換方式', sentence: 'インターネットでは、データを小さな単位に分割する。これをパケットという。同じ回線に異なる送信先のパケットを混在させることができる。' },
};

excerpts['プレフィックス'] = excerpts['プレフィックス表記'];
excerpts['DNS（ドメインネームシステム）'] = excerpts.DNS;
excerpts['回線交換'] = excerpts['回線交換方式'];
excerpts['パケット交換'] = excerpts['パケット交換方式'];
export const markStudyText = createStudyHighlighter([], {
  ホスト: 'ホスト(?!名|部)',
}, { name: '05-02', excerpts });
