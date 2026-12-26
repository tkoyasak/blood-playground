# bmd-wasm

A Markdown formatter in Prettier's style, as a WebAssembly module with types for TypeScript. It is [bmd](https://github.com/tkoyasak/blood-playground/tree/main/pkg/bmd), written in [Blood](https://github.com/anomalyco/blood), which began as an unofficial port of the Markdown formatter in [lukeed/tidy](https://github.com/lukeed/tidy).

## Install it

It is an npm package that isn't on npmjs.com. pnpm can take it from the repository:

```sh
pnpm add "github:tkoyasak/blood-playground#main&path:/apps/bmd-wasm"
```

The lock file keeps the commit. Put a commit or the tag of a release in place of `main` to choose one.

npm can't take a folder of a repository, so it needs a package from the [releases](https://github.com/tkoyasak/blood-playground/releases), whose notes have the whole command:

```sh
npm install https://github.com/tkoyasak/blood-playground/releases/download/<release>/bmd-wasm.tgz
```

npm 12 refuses packages from an address unless the project allows it, with this line in its `.npmrc`. pnpm and older versions of npm don't need it.

```ini
allow-remote=root
```

## Use it

```ts
import init, { format } from "bmd-wasm";

await init();
format("* a\n* b\n"); // "- a\n- b\n"
format("a long paragraph", { wrap: "always", width: 60 });
```

`init` finds and loads the module, about 218 KB or 96 KB with gzip. Wait for it once, before the first `format`. An editor lists the options. They can also be a string, as on the command line: `"wrap=always width=60"`.

## Where it runs

It has been tried in Node.js 22 and 24, in Chrome, with Vite and webpack, and in Cloudflare Workers.

Workers get the module at build time, so hand it to `init`:

```ts
import init, { format } from "bmd-wasm";
import wasm from "bmd-wasm/bmd.wasm";

await init(wasm);
```

`init` also takes a `URL`, a `Response` or a promise of one, a `Blob`, and the bytes. `load` takes the same and returns a `format` of its own:

```ts
import { load } from "bmd-wasm";

const format = await load(fetch("https://example.com/bmd.wasm"));
```

## Build it

This needs [Blood](https://github.com/anomalyco/blood), `wasm-ld`, and Node.js 22 or newer. In `apps/bmd-wasm`:

```sh
npm install
npm run build    # writes bmd.wasm and LICENSE
npm test         # runs it, and checks the types
npm pack         # packs what a release holds
```

Both files are in git, for pnpm. After a push that changes them, GitHub Actions tests the package and commits the new ones, so there is no need to do it by hand.

[RELEASING.md](https://github.com/tkoyasak/blood-playground/blob/main/apps/bmd-wasm/RELEASING.md) says how to release a version.
