// The types of tidy.mjs. The options are those of pkg/tidy/markdown/options.blood.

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
 * Format Markdown, and return the result.
 *
 * `options` can also be a string, as on the command line: `"wrap=always width=60"`.
 *
 * @throws {Error} if an option or its value is unknown, or memory runs out.
 */
export type Format = (text: string, options?: Options | string) => string;

/** The bytes of tidy.wasm, or something that gives them, such as a `Response` or a `Blob`. */
export type Source = ArrayBuffer | ArrayBufferView | { arrayBuffer(): Promise<ArrayBuffer> };

/**
 * Load tidy.wasm, and return the function that formats.
 *
 * @example
 * const format = await load(fetch("tidy.wasm"));
 * format("* a\n* b\n", { wrap: "always", width: 60 });
 */
export function load(source: Source | PromiseLike<Source>): Promise<Format>;
