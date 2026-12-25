/** Load tidy.wasm from its bytes or a fetch, and return `format(source, options)`. */
export async function load(source) {
  source = await source;
  if (source instanceof Response) source = await source.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(source);
  const wasm = instance.exports;
  wasm.__wasm_call_ctors?.();
  const alloc = (size) => {
    const at = wasm.blood_alloc(size, 16) >>> 0;
    if (at === 0) throw new Error("tidy: out of memory");
    return at;
  };
  return (text, options = "") => {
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
      const words = encoder.encode(options);
      const from = put(input);
      const opts = put(words);
      let room = input.length * 2 + 1024;
      while (true) {
        const out = alloc(room);
        held.push([out, room]);
        const size = wasm.tidy_format(from, input.length, opts, words.length, out, room) >>> 0;
        if (size === 0xffffffff) throw new Error(`tidy: bad options: ${options}`);
        if (size <= room) return new TextDecoder("utf-8", { ignoreBOM: true }).decode(new Uint8Array(wasm.memory.buffer, out, size));
        room = size;
      }
    } finally {
      for (const [at, size] of held) wasm.blood_free(at, size);
    }
  };
}
