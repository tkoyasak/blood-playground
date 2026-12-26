# tidy-wasm

[`pkg/tidy`](../../pkg/tidy) as a WebAssembly module. Building it needs `wasm-ld`. Run this at the root of the repository:

```sh
blood build tidy_wasm.tidy_format --release --emit cdylib --target wasm32-unknown-unknown --opt z \
  -o apps/tidy-wasm/tidy.wasm
```

Call it through `tidy.mjs`:

```js
import { load } from "./tidy.mjs";

const format = await load(fetch("tidy.wasm"));
format("* a\n* b\n", { wrap: "always", width: 60 });
```

It has types for TypeScript, in `tidy.d.mts`, so an editor lists the options and a wrong one is an error. The options can also be a string, as on the command line: `"wrap=always width=60"`.

Binaryen's `wasm-opt` makes it smaller, about 218 KB, or 96 KB with gzip:

```sh
wasm-opt --all-features -Oz --strip-debug --strip-producers tidy.wasm -o tidy.min.wasm
```

It has been tested in Node.js, not yet in a browser.
