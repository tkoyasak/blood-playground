# tidy-cli

[`pkg/tidy`](../../pkg/tidy)のコマンド版です。リポジトリの一番上で実行します。

```sh
mkdir -p bin
blood build tidy_cli.main --release --lto full -o bin/tidy

bin/tidy < in.md > out.md
bin/tidy up README.md               # 書き換える
bin/tidy check README.md            # 整形が必要なファイルを表示（あれば終了コード1）
bin/tidy wrap=always width=60 < in.md
bin/tidy --help                     # オプション一覧
```

`tidy.json`の読み込みと、フォルダの再帰処理にはまだ対応していません。
