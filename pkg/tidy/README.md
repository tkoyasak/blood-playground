# tidy

Prettier風にMarkdownを整形するライブラリです。[lukeed/tidy](https://github.com/lukeed/tidy)のMarkdown部分（コミット`d46ebe6`）をBloodに移植した、非公式のものです。

```blood
let out = tidy.markdown.format(source, tidy.markdown.Options.prettier())
let kept = tidy.markdown.format(source, tidy.markdown.Options { wrap: .Always, ..tidy.markdown.Options.preserve() })
```

コードブロックやフロントマターを別のフォーマッターに渡すには、`tidy.markdown.Embed`の`layer`を書いて`format_with`を呼びます。例は`markdown/format_tests.blood`の`Loud`にあります。

## 構成

| 名前空間        | 中身           | 移植元                |
| --------------- | -------------- | --------------------- |
| `tidy.cmark`    | Markdownの解析 | pulldown-cmark 0.13.6 |
| `tidy.markdown` | 整形           | tidy                  |

文字幅の計算（`markdown/width.blood`）はunicode-width 0.2.3、リンクラベルの照合表（`cmark/fold.blood`）はBloodの`md`パッケージが元です。

## 対応していないもの

- Markdown以外の言語（コードブロックの中身も含む）
- 4 GiB以上のファイル

## ライセンス

移植元はすべてMITライセンスです。著作権表示は[LICENSE](LICENSE)にあります。
