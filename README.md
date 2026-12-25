# blood-playground

[Blood](https://github.com/anomalyco/blood)で書いたものの置き場です。Blood 0.0.22で確認しています。

| 場所                               | 中身                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| [`pkg/tidy`](pkg/tidy)             | Markdownフォーマッター（[lukeed/tidy](https://github.com/lukeed/tidy)の非公式な移植） |
| [`apps/tidy-cli`](apps/tidy-cli)   | そのコマンド版                                                                        |
| [`apps/tidy-wasm`](apps/tidy-wasm) | そのWebAssembly版                                                                     |

## 開発

```sh
blood check
blood test
```

ライブラリは`pkg/`、それを使うプログラムは`apps/`に置きます。どちらも`package.blood`のあるフォルダを足せば、`workspace.blood`を変えなくても認識されます。
