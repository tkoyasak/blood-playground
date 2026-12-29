# @tkoyasak/bmd

A Markdown formatter in [Prettier](https://prettier.io/)'s style, as a WebAssembly module of about 207 KB (93 KB with gzip). It has no dependencies, comes with types for TypeScript, and runs in Node.js 24 or newer, browsers, and Cloudflare Workers.

```sh
npm install @tkoyasak/bmd
```

```js
import init, { format } from "@tkoyasak/bmd/wasm";

await init(); // once, before the first format

const text = `
* __Milk__
* *Fresh* bread

| Item | Price |
|--|--:|
| Milk | 200 |
| 食パン | 1000 |
`;

console.log(format(text));
```

```md
- **Milk**
- _Fresh_ bread

| Item   | Price |
| ------ | ----: |
| Milk   |   200 |
| 食パン |  1000 |
```

Import it from `@tkoyasak/bmd/wasm`. `@tkoyasak/bmd` alone has nothing to import. TypeScript finds the types with `moduleResolution` set to `bundler`, `node16`, or `nodenext`.

## Options

Pass them as an object, or as a string:

```js
format(text, { wrap: "always", width: 60 });
format(text, "wrap=always width=60");
```

| Option      | Values                                   | Default           | What it sets                                                        |
| ----------- | ---------------------------------------- | ----------------- | ------------------------------------------------------------------- |
| `preset`    | `prettier`, `preserve`                   | `prettier`        | What the other options start from                                   |
| `wrap`      | `preserve`, `always`, `never`            | `preserve`        | How paragraphs break into lines, like Prettier's `proseWrap`        |
| `width`     | a whole number                           | `80`              | The width that `wrap: "always"` fills to                            |
| `bullet`    | `keep`, `dash`, `asterisk`, `plus`       | `dash`            | The marker of bullet lists                                          |
| `emphasis`  | `keep`, `underscore`, `asterisk`         | `underscore`      | The marker of emphasis                                              |
| `strong`    | `keep`, `asterisk`, `underscore`         | `asterisk`        | The marker of strong emphasis                                       |
| `numbering` | `keep`, `auto`                           | `auto`            | The numbers of ordered lists                                        |
| `rule`      | `keep`, `dash`, `asterisk`, `underscore` | `dash`            | Thematic breaks                                                     |
| `fence`     | `keep`, `backtick`, `tilde`              | `backtick`        | The fences of code blocks                                           |
| `heading`   | `keep`, `atx`                            | `keep`            | With `atx`, underlined headings become `#` ones                     |
| `ignore`    | a name                                   | `prettier-ignore` | The name of the comment that [leaves text alone](#leave-text-alone) |

`preset: "preserve"` keeps every marker as it was written, and only tidies the layout. The defaults of `bullet`, `emphasis`, `strong`, `numbering`, `rule`, and `fence` are then `keep`, and that of `ignore` is `tidy-ignore`.

An unknown option or value throws an `Error`.

## Leave text alone

A comment keeps the next block as it is, and a pair of them keeps everything in between:

```md
<!-- prettier-ignore -->
| a | b |
|--|--|
| 1 | 2 |

<!-- prettier-ignore-start -->
*  one
*  two
<!-- prettier-ignore-end -->
```

Code blocks and front matter are always kept as they are. Only the Markdown around them is formatted.

## Load the module

`init()` finds `bmd.wasm` by itself in Node.js, in browsers, and with Vite and webpack.

Cloudflare Workers get the module at build time, so hand it to `init`:

```js
import init, { format } from "@tkoyasak/bmd/wasm";
import wasm from "@tkoyasak/bmd/wasm/bmd.wasm";

await init(wasm);
```

`init` also takes a `URL`, a `Response` or a promise of one, a `Blob`, or the bytes. `load` takes the same, and gives a `format` function of its own instead of setting up the shared one:

```js
import { load } from "@tkoyasak/bmd/wasm";

const format = await load(fetch("https://example.com/bmd.wasm"));
```

It has been tried in Node.js 24, in Chrome, with Vite and webpack, and in Cloudflare Workers.

## Versions

A version is the date of the release in Japan and which release of that day it is: `0.20261229.1` is the first one of December 29, 2026. A range such as `^0.20261229.1` stays on that day, so update with:

```sh
npm install @tkoyasak/bmd@latest
```

## About

This is the WebAssembly build of [bmd](https://github.com/tkoyasak/blood-playground/tree/main/pkg/bmd), which is written in [Blood](https://github.com/anomalyco/blood). It began as an unofficial port of the Markdown formatter in [lukeed/tidy](https://github.com/lukeed/tidy), and its parser is based on [pulldown-cmark](https://github.com/pulldown-cmark/pulldown-cmark). It isn't affiliated with Prettier.

[How it was made fast](https://blood.tkoyasak.workers.dev/bmd/optimizations) is explained with figures, in Japanese. Report bugs in the [issues](https://github.com/tkoyasak/blood-playground/issues).

## License

MIT. The notices of the projects it is based on are in the `LICENSE` file of the package.
