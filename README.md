# 理数情報ラボ2027

2027年度の高校情報Ⅰ向けWeb教材です。2026年度版を元に、教材の表示と操作を見直しました。

- 改訂済みの通常単元は02-01〜02-05、03-01〜03-03、05-01〜05-03です。
- 項目一覧は初期状態で閉じます。各節の末尾には重要語と意味を掲載し、体験中の下線からプリントの該当箇所を参照できます。
- 情報デザイン実習SP-01は、制作課題に合わせた実習形式です。
- 送信先は `https://github.com/KeiichiKure/YSFH-Infomatics-2027.git` です。作成元は2026年度版のコミット `9aedd1d` です。

## 手元で確認

```powershell
pnpm install --frozen-lockfile
pnpm dev:next
```

`http://localhost:3000/units/02-01/` を開きます。

## GitHubへの送信と公開

```powershell
git remote -v
git push -u origin main
```

GitHubの2027年度用リポジトリで、**Settings → Pages → Build and deployment → Source → GitHub Actions** を選択します。

公開のワークフローは `.github/workflows/deploy-pages.yml` にあります。`main`へのpushで実行され、リポジトリ名から次を自動計算します。

- 公開パス：`/YSFH-Infomatics-2027`
- 公開URL：`https://KeiichiKure.github.io/YSFH-Infomatics-2027`
- 改訂見本：`https://KeiichiKure.github.io/YSFH-Infomatics-2027/units/02-01/`

通常、独自のSecretsや有料サービスの設定は不要です。Actionsを制限している場合は、このリポジトリのワークフローが実行できる設定にします。

初回push時にPagesが未設定で公開に失敗した場合は、上記設定後にActionsの「GitHub Pagesへ公開」を **Re-run all jobs** で再実行するか、ワークフロー一覧の **Run workflow** から新しく実行してください。

公開用ファイル（`github-pages`）の保管期間は既定で1日です。日を置いて **Re-run failed jobs** で公開処理だけを再実行すると、生成済みファイルが期限切れで見つからないことがあります。その場合も、生成から公開まで全体を実行し直します。教材のソースや公開済みページが消えたという意味ではありません。

再実行の公式説明：<https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs>

Pagesの公式説明：<https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>

## 2027年度の授業利用前に確認する接続先

- ホームのテスト対策アプリは2026年度のアプリです。来年度用を別に作る場合はリンクを変更します。
- 02-04の共有投票は、2027年度専用の集計先へ接続します。接続先が確認できるまで教材は未設定と表示します。設定手順は [投票の運用手順](poll/README.md) を参照してください。
- 02-01の重要語の開閉や節移動には、Google側の設定は不要です。
- `robots.txt` の検索除外を維持し、改訂見本にもnoindexを設定しています。公開URLを知る人は閲覧できます。

## 制作時の共通方針

重要語・まとめ・節番号の表示方針はAGENTS.mdに記載しています。現在の教材と来年度版の作業フォルダーを取り違えないでください。
