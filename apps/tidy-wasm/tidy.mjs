// The types are in tidy.d.mts.

/** The options as the module takes them: `name=value`, between spaces. */
function words(options) {
  if (typeof options === "string") return options;
  // The preset sets every other option, so it goes first
  const { preset, ...rest } = options;
  return Object.entries({ preset, ...rest })
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => {
      const word = `${name}=${value}`;
      if (!/^[^\s=]+=[^\s=]+$/.test(word)) throw new Error(`tidy: bad options: ${word}`);
      return word;
    })
    .join(" ");
}

/** Load tidy.wasm from its bytes or a fetch, and return `format(text, options)`. */
export async function load(source) {
  source = await source;
  if (typeof source.arrayBuffer === "function") source = await source.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(source);
  const wasm = instance.exports;
  wasm.__wasm_call_ctors?.();
  const alloc = (size) => {
    const at = wasm.blood_alloc(size, 16) >>> 0;
    if (at === 0) throw new Error("tidy: out of memory");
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
        const size = wasm.tidy_format(from, input.length, opts, chosen.length, out, room) >>> 0;
        if (size === 0xffffffff) throw new Error(`tidy: bad options: ${choices}`);
        if (size <= room) return new TextDecoder("utf-8", { ignoreBOM: true }).decode(new Uint8Array(wasm.memory.buffer, out, size));
        room = size;
      }
    } finally {
      for (const [at, size] of held) wasm.blood_free(at, size);
    }
  };
}
