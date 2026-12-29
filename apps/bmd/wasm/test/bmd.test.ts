import { readFileSync } from "node:fs";
import init, { format, load, type Options } from "@tkoyasak/bmd/wasm";
import { expect, test } from "vite-plus/test";

const file = (path: string) => new URL(path, import.meta.url);
const wasm = readFileSync(file("../bmd.wasm"));
const sample = `Head
====

+ *a* __b__
+ c

3. x
3. y

***

~~~
q
~~~

<!-- mine -->

*  k

aa bb cc dd
`;

test("format needs init, which can be tried again and then loads once", async () => {
  expect(() => format("a")).toThrow(/call init\(\)/);
  await expect(init(new Response("", { status: 404 }))).rejects.toThrow(
    /could not load the module: 404/,
  );
  const ready = init();
  expect(init()).toBe(ready);
  expect(await ready).toBe(undefined);
  expect(format("* a\n* b 日本語\n")).toBe("- a\n- b 日本語\n");
  expect(format("")).toBe("");
});

test("the module can come from anywhere", async () => {
  const sources = {
    bytes: wasm,
    buffer: wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.length),
    blob: new Blob([wasm]),
    response: new Response(wasm),
    promise: Promise.resolve(new Response(wasm)),
    file: file("../bmd.wasm"),
    data: new URL(`data:application/wasm;base64,${wasm.toString("base64")}`),
    module: new WebAssembly.Module(wasm),
  };
  for (const [name, source] of Object.entries(sources))
    expect((await load(source))("* a\n"), name).toBe("- a\n");
});

test("options can be an object or a string", async () => {
  await init();
  expect(format("a b c d", { wrap: "always", width: 3 })).toBe("a b\nc d\n");
  expect(format("a b c d", "wrap=always width=3")).toBe("a b\nc d\n");
  expect(format("a b c d", "  wrap=always  width=3 ")).toBe("a b\nc d\n");
  expect(format(sample, { wrap: undefined })).toBe(format(sample));
  // The preset comes first, wherever it is written
  expect(format(sample, { bullet: "plus", preset: "preserve" })).toBe(
    format(sample, "preset=preserve bullet=plus"),
  );
  expect(format(sample, { ignore: "mine" })).not.toBe(format(sample));
  for (const bad of [
    { wrap: "zzz" },
    { nope: 1 },
    { ignore: "a b" },
    { ignore: "" },
    { width: 1.5 },
    "wrap=zzz",
    "wrap",
    "wrap=",
    "ignore=",
    "wrap=always=3",
    "wrap=always,width=3",
    "wrap=always\nwidth=3",
  ]) {
    expect(() => format("a", bad as Options | string), JSON.stringify(bad)).toThrow(
      /^bmd: bad options/,
    );
  }
});

test("a byte order mark stays", async () => {
  await init();
  expect(format("\ufeff# a")).toBe("\ufeff# a\n");
});

test("a result can be much larger than its source", async () => {
  await init();
  // Every row grows to the width of the last one, past the room for the first try
  const rows = 400;
  const wide = "y".repeat(200);
  const result = format(`|a|\n|-|\n${"|x|\n".repeat(rows)}|${wide}|\n`);
  const lines = result.trimEnd().split("\n");
  expect(lines.length).toBe(rows + 3);
  expect(lines[2]).toBe(`| x${" ".repeat(wide.length)}|`);
  expect(lines.at(-1)).toBe(`| ${wide} |`);
});

test("memory is given back, after errors too", async () => {
  const { instance } = await WebAssembly.instantiate(wasm);
  const memory = instance.exports.memory as WebAssembly.Memory;
  // `load` takes a module's instance as it comes, so give it this one to watch its memory
  const { instantiate } = WebAssembly;
  WebAssembly.instantiate = (async () => instance) as unknown as typeof instantiate;
  const own = await load(wasm).finally(() => (WebAssembly.instantiate = instantiate));
  const text = sample.repeat(100);
  const use = () => {
    own(text);
    expect(() => own(text, "nope=1")).toThrow(/^bmd: bad options/);
  };
  for (let i = 0; i < 5; i++) use();
  const size = memory.buffer.byteLength;
  for (let i = 0; i < 500; i++) use();
  expect(memory.buffer.byteLength).toBe(size);
});

test("the types list the options that the formatter knows", async () => {
  // The file that package.json gives to TypeScript. `vp check` would take bmd.ts if it weren't there
  const { exports } = JSON.parse(readFileSync(file("../../package.json"), "utf8"));
  const declarations = file(`../../${exports["./wasm"].types}`);
  const types: Record<string, string[]> = {};
  for (const [, name, values] of readFileSync(declarations, "utf8").matchAll(
    /^ {2}(\w+)\?: (.*);$/gm,
  )) {
    types[name] = [...values.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
  }
  const known: Record<string, string[]> = {};
  let name = "";
  const source = readFileSync(file("../../../../pkg/bmd/markdown/options.blood"), "utf8");
  for (const [, what, value] of source.matchAll(/\b(name|value) == "([^"]+)"/g)) {
    if (what === "name") known[(name = value)] = [];
    else known[name].push(value);
  }
  for (const values of Object.values(known)) values.sort();
  expect(Object.keys(known).length).toBeGreaterThanOrEqual(11);
  expect(types).toStrictEqual(known);
  await init();
  for (const [option, values] of Object.entries(types))
    for (const value of values) format(sample, { [option]: value });
});
