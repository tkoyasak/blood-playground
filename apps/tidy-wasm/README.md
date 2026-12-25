# tidy-wasm

[`pkg/tidy`](../../pkg/tidy)のWebAssembly版です。リポジトリの一番上で実行します。`wasm-ld`が必要です。

```sh
blood build tidy_wasm.tidy_format --release --emit cdylib --target wasm32-unknown-unknown --opt z \
  -o apps/tidy-wasm/tidy.wasm
```

`tidy.mjs`から呼びます。

```js
import { load } from "./tidy.mjs";

const format = await load(fetch("tidy.wasm"));
format("* a\n* b\n", "wrap=always width=60");
```

配るときは、Binaryenの`wasm-opt`でさらに小さくできます（約255KB、gzipで約107KB）。

```sh
wasm-opt --all-features -Oz --strip-debug --strip-producers tidy.wasm -o tidy.min.wasm
```
