// The types of bmd.mjs. The options are those of pkg/bmd/markdown/options.blood.

/** How to format. Each option starts from what `preset` picks. */
export interface Options {
  /**
   * What the other options start from: Prettier's choices, or keeping every marker as written and only
   * tidying the layout.
   * @default "prettier"
   */
  preset?: "prettier" | "preserve";
  /**
   * The width that `wrap: "always"` fills to, a whole number.
   * @default 80
   */
  width?: number;
  /**
   * How paragraphs break into lines, Prettier's `proseWrap`.
   * @default "preserve"
   */
  wrap?: "preserve" | "always" | "never";
  /**
   * The marker of bullet lists. Lists next to each other alternate with another marker.
   * @default "dash", or "keep" with `preset: "preserve"`
   */
  bullet?: "keep" | "dash" | "asterisk" | "plus";
  /**
   * The delimiter of emphasis. `_` falls back to `*` where it can't work.
   * @default "underscore", or "keep" with `preset: "preserve"`
   */
  emphasis?: "keep" | "underscore" | "asterisk";
  /**
   * The delimiter of strong emphasis. `__` falls back to `**` inside a word.
   * @default "asterisk", or "keep" with `preset: "preserve"`
   */
  strong?: "keep" | "asterisk" | "underscore";
  /**
   * The numbers of ordered lists. `"auto"` counts up, unless the second item repeats the first number.
   * @default "auto", or "keep" with `preset: "preserve"`
   */
  numbering?: "keep" | "auto";
  /**
   * Thematic breaks.
   * @default "dash", or "keep" with `preset: "preserve"`
   */
  rule?: "keep" | "dash" | "asterisk" | "underscore";
  /**
   * The fences of code blocks.
   * @default "backtick", or "keep" with `preset: "preserve"`
   */
  fence?: "keep" | "backtick" | "tilde";
  /**
   * The style of headings. `"atx"` turns underlined headings into `#` ones.
   * @default "keep"
   */
  heading?: "keep" | "atx";
  /**
   * The name of the ignore directive, as in `<!-- prettier-ignore -->`, without spaces or `=`.
   * @default "prettier-ignore", or "tidy-ignore" with `preset: "preserve"`
   */
  ignore?: string;
}

/**
 * Where bmd.wasm comes from: a `URL`, a `Response`, a `Blob`, its bytes, a `WebAssembly.Module`, or a
 * promise of one of them. This is no more precise than `object` because not every setup that runs this
 * has the types of all of those.
 */
export type Source = object;

/** What `format` is, and what `load` gives. */
export type Format = (text: string, options?: Options | string) => string;

/**
 * Load the module for `format`. Call it and wait for it once before the first `format`; further calls
 * give the same promise.
 *
 * Without `source` it finds the bmd.wasm next to this file, in browsers, Node.js, and bundlers that
 * know `new URL(..., import.meta.url)`. Cloudflare Workers need it: `import wasm from "@tkoyasak/bmd/wasm/bmd.wasm"`.
 */
export default function init(source?: Source): Promise<void>;

/**
 * Format Markdown, and return the result.
 *
 * `options` can also be a string, as on the command line: `"wrap=always width=60"`.
 *
 * @throws {Error} if `init` isn't done, an option or its value is unknown, or memory runs out.
 *
 * @example
 * await init();
 * format("* a\n* b\n", { wrap: "always", width: 60 });
 */
export function format(text: string, options?: Options | string): string;

/**
 * Load a module of its own, and return the function that formats with it, apart from `init` and `format`.
 *
 * @example
 * const format = await load(fetch("https://example.com/bmd.wasm"));
 */
export function load(source?: Source): Promise<Format>;
