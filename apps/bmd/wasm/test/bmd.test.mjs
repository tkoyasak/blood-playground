import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import init, { format, load } from "@tkoyasak/bmd/wasm";

const file = (path) => new URL(path, import.meta.url);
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
  assert.throws(() => format("a"), /call init\(\)/);
  await assert.rejects(init(new Response("", { status: 404 })), /could not load the module: 404/);
  const ready = init();
  assert.equal(init(), ready);
  assert.equal(await ready, undefined);
  assert.equal(format("* a\n* b 日本語\n"), "- a\n- b 日本語\n");
  assert.equal(format(""), "");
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
    assert.equal((await load(source))("* a\n"), "- a\n", name);
});

test("options can be an object or a string", async () => {
  await init();
  assert.equal(format("a b c d", { wrap: "always", width: 3 }), "a b\nc d\n");
  assert.equal(format("a b c d", "wrap=always width=3"), "a b\nc d\n");
  assert.equal(format("a b c d", "  wrap=always  width=3 "), "a b\nc d\n");
  assert.equal(format(sample, { wrap: undefined }), format(sample));
  // The preset comes first, wherever it is written
  assert.equal(
    format(sample, { bullet: "plus", preset: "preserve" }),
    format(sample, "preset=preserve bullet=plus"),
  );
  assert.notEqual(format(sample, { ignore: "mine" }), format(sample));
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
    assert.throws(() => format("a", bad), /^Error: bmd: bad options/, JSON.stringify(bad));
  }
});

test("a byte order mark stays", async () => {
  await init();
  assert.equal(format("\ufeff# a"), "\ufeff# a\n");
});

test("a result can be much larger than its source", async () => {
  await init();
  // Every row grows to the width of the last one, past the room for the first try
  const rows = 400;
  const wide = "y".repeat(200);
  const result = format(`|a|\n|-|\n${"|x|\n".repeat(rows)}|${wide}|\n`);
  const lines = result.trimEnd().split("\n");
  assert.equal(lines.length, rows + 3);
  assert.equal(lines[2], `| x${" ".repeat(wide.length)}|`);
  assert.equal(lines.at(-1), `| ${wide} |`);
});

test("memory is given back, after errors too", async () => {
  const { instance } = await WebAssembly.instantiate(wasm);
  const { memory } = instance.exports;
  // `load` takes a module's instance as it comes, so give it this one to watch its memory
  const { instantiate } = WebAssembly;
  WebAssembly.instantiate = async () => instance;
  const own = await load(wasm).finally(() => (WebAssembly.instantiate = instantiate));
  const text = sample.repeat(100);
  const use = () => {
    own(text);
    assert.throws(() => own(text, "nope=1"));
  };
  for (let i = 0; i < 5; i++) use();
  const size = memory.buffer.byteLength;
  for (let i = 0; i < 500; i++) use();
  assert.equal(memory.buffer.byteLength, size);
});

test("the types list the options that the formatter knows", async () => {
  const types = {};
  for (const [, name, values] of readFileSync(file("../bmd.d.mts"), "utf8").matchAll(
    /^ {2}(\w+)\?: (.*);$/gm,
  )) {
    types[name] = [...values.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
  }
  const known = {};
  let name;
  const source = readFileSync(file("../../../../pkg/bmd/markdown/options.blood"), "utf8");
  for (const [, what, value] of source.matchAll(/\b(name|value) == "([^"]+)"/g)) {
    if (what === "name") known[(name = value)] = [];
    else known[name].push(value);
  }
  for (const values of Object.values(known)) values.sort();
  assert.ok(Object.keys(known).length >= 11);
  assert.deepEqual(types, known);
  await init();
  for (const [option, values] of Object.entries(types))
    for (const value of values) format(sample, { [option]: value });
});
