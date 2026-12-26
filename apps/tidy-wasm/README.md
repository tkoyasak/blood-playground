# tidy-wasm

A Markdown formatter in Prettier's style, as a WebAssembly module with types for TypeScript. It is [tidy](https://github.com/tkoyasak/blood-playground/tree/main/pkg/tidy), written in [Blood](https://github.com/anomalyco/blood), which began as an unofficial port of the Markdown formatter in [lukeed/tidy](https://github.com/lukeed/tidy).

It is an npm package that is on GitHub's [releases](https://github.com/tkoyasak/blood-playground/releases), not on npmjs.com:

```sh
npm install https://github.com/tkoyasak/blood-playground/releases/download/2026-12-26.1/tidy-wasm.tgz
```

`2026-12-26.1` is the first release of that day: take the newest from the list.

npm 12 refuses packages from an address unless the project allows it, with this line in its `.npmrc`. pnpm and older versions of npm don't need it.

```ini
allow-remote=root
```

```ts
import init, { format } from "tidy-wasm";

await init();
format("* a\n* b\n"); // "- a\n- b\n"
format("a long paragraph", { wrap: "always", width: 60 });
```

`init` finds and loads the module, about 218 KB or 96 KB with gzip. Wait for it once, before the first `format`. An editor lists the options. They can also be a string, as on the command line: `"wrap=always width=60"`.

## Where it runs

It has been tried in Node.js 22 and 24, in Chrome, with Vite and webpack, and in Cloudflare Workers.

Workers get the module at build time, so hand it to `init`:

```ts
import init, { format } from "tidy-wasm";
import wasm from "tidy-wasm/tidy.wasm";

await init(wasm);
```

`init` also takes a `URL`, a `Response` or a promise of one, a `Blob`, and the bytes. `load` takes the same and returns a `format` of its own:

```ts
import { load } from "tidy-wasm";

const format = await load(fetch("https://example.com/tidy.wasm"));
```

## Build it

This needs [Blood](https://github.com/anomalyco/blood), `wasm-ld`, and Node.js 22 or newer. In `apps/tidy-wasm`:

```sh
npm install
npm run build    # writes tidy.wasm and LICENSE
npm test         # runs it, and checks the types
npm pack         # builds it, and packs what a release holds
```

[RELEASING.md](https://github.com/tkoyasak/blood-playground/blob/main/apps/tidy-wasm/RELEASING.md) says how to release a version.
