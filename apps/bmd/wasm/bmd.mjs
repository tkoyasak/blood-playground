// The types are in bmd.d.mts.

/** The options as the module takes them: `name=value`, between spaces. */
function words(options) {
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
async function open(url) {
  const fs = url.protocol === "file:" && globalThis.process?.getBuiltinModule?.("node:fs/promises");
  return fs ? fs.readFile(url) : fetch(url);
}

/** Load bmd.wasm, by default the one next to this file, and return `format(text, options)`. */
export async function load(source = new URL("./bmd.wasm", import.meta.url)) {
  source = await source;
  if (source instanceof URL) source = await open(source);
  if (source.ok === false)
    throw new Error(`bmd: could not load the module: ${source.status} ${source.url}`);
  if (typeof source.arrayBuffer === "function") source = await source.arrayBuffer();
  // From bytes it comes with its module, and from a module alone
  const made = await WebAssembly.instantiate(source);
  const instance = made.instance ?? made;
  const wasm = instance.exports;
  wasm.__wasm_call_ctors?.();
  const alloc = (size) => {
    const at = wasm.blood_alloc(size, 16) >>> 0;
    if (at === 0) throw new Error("bmd: out of memory");
    return at;
  };
  return (text, options = "") => {
    const choices = words(options);
    const held = [];
    const put = (bytes) => {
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

let ready;
let formatter;

/** Load the module for `format`, once. A failed load can be tried again. */
export default function init(source) {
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

/** Format Markdown, once `init` is done. */
export function format(text, options) {
  if (!formatter) throw new Error("bmd: call init() and wait for it first");
  return formatter(text, options);
}
