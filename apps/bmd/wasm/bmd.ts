// `vp pack` makes bmd.mjs and bmd.d.mts from this. The options are those of pkg/bmd/markdown/options.blood.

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

/** What bmd.wasm exports. */
interface Exports {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc: (size: number, align: number) => number;
  blood_free: (at: number, size: number) => void;
  bmd_format: (
    text: number,
    size: number,
    options: number,
    optionsSize: number,
    out: number,
    room: number,
  ) => number;
}

/** The options as the module takes them: `name=value`, between spaces. */
function words(options: Options | string): string {
  if (typeof options === "string") return options;
  // The preset sets every other option, so it goes first
  const { preset, ...rest } = options;
  return Object.entries({ preset, ...rest })
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => {
      const word = `${name}=${value}`;
      if (!/^[^\s=]+=[^\s=]+$/.test(word)) throw new Error(`bmd: bad options: ${word}`);
      return word;
    })
    .join(" ");
}

/** Fetch a URL, or read a file: Node.js can't fetch those. */
async function open(url: URL): Promise<Response | Uint8Array<ArrayBuffer>> {
  const fs = url.protocol === "file:" && globalThis.process?.getBuiltinModule?.("node:fs/promises");
  return fs ? fs.readFile(url) : fetch(url);
}

/**
 * Load a module of its own, and return the function that formats with it, apart from `init` and `format`.
 *
 * @example
 * const format = await load(fetch("https://example.com/bmd.wasm"));
 */
export async function load(
  source: Source = new URL("./bmd.wasm", import.meta.url),
): Promise<Format> {
  let from = await (source as Source | PromiseLike<Source>);
  if (from instanceof URL) from = await open(from);
  const response = from as Partial<Response>;
  if (response.ok === false)
    throw new Error(`bmd: could not load the module: ${response.status} ${response.url}`);
  if (typeof response.arrayBuffer === "function") from = await response.arrayBuffer();
  // From bytes it comes with its module, and from a module alone
  const made: WebAssembly.Instance | WebAssembly.WebAssemblyInstantiatedSource =
    await WebAssembly.instantiate(from as BufferSource);
  const instance = "instance" in made ? made.instance : made;
  const wasm = instance.exports as unknown as Exports;
  wasm.__wasm_call_ctors?.();
  const alloc = (size: number) => {
    const at = wasm.blood_alloc(size, 16) >>> 0;
    if (at === 0) throw new Error("bmd: out of memory");
    return at;
  };
  return (text, options = "") => {
    const choices = words(options);
    const held: [at: number, size: number][] = [];
    const put = (bytes: Uint8Array) => {
      const size = Math.max(bytes.length, 1);
      const at = alloc(size);
      held.push([at, size]);
      new Uint8Array(wasm.memory.buffer).set(bytes, at);
      return at;
    };
    try {
      const encoder = new TextEncoder();
      const input = encoder.encode(text);
      const chosen = encoder.encode(choices);
      const from = put(input);
      const opts = put(chosen);
      let room = input.length * 2 + 1024;
      while (true) {
        const out = alloc(room);
        held.push([out, room]);
        const size = wasm.bmd_format(from, input.length, opts, chosen.length, out, room) >>> 0;
        if (size === 0xffffffff) throw new Error(`bmd: bad options: ${choices}`);
        if (size <= room)
          return new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            new Uint8Array(wasm.memory.buffer, out, size),
          );
        room = size;
      }
    } finally {
      for (const [at, size] of held) wasm.blood_free(at, size);
    }
  };
}

let ready: Promise<void> | undefined;
let formatter: Format | undefined;

/**
 * Load the module for `format`. Call it and wait for it once before the first `format`; further calls
 * give the same promise.
 *
 * Without `source` it finds the bmd.wasm next to this file, in browsers, Node.js, and bundlers that
 * know `new URL(..., import.meta.url)`. Cloudflare Workers need it: `import wasm from "@tkoyasak/bmd/wasm/bmd.wasm"`.
 */
export default function init(source?: Source): Promise<void> {
  // A failed load can be tried again
  ready ??= load(source).then(
    (format) => {
      formatter = format;
    },
    (error) => {
      ready = undefined;
      throw error;
    },
  );
  return ready;
}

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
export function format(text: string, options?: Options | string): string {
  if (!formatter) throw new Error("bmd: call init() and wait for it first");
  return formatter(text, options);
}
