import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import init, { format, load } from "tidy-wasm";

const file = (path) => new URL(path, import.meta.url);
const wasm = readFileSync(file("../tidy.wasm"));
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
    file: file("../tidy.wasm"),
    data: new URL(`data:application/wasm;base64,${wasm.toString("base64")}`),
    module: new WebAssembly.Module(wasm),
  };
  for (const [name, source] of Object.entries(sources)) assert.equal((await load(source))("* a\n"), "- a\n", name);
});

test("options can be an object or a string", async () => {
  await init();
  assert.equal(format("a b c d", { wrap: "always", width: 3 }), "a b\nc d\n");
  assert.equal(format("a b c d", "wrap=always width=3"), "a b\nc d\n");
  assert.equal(format(sample, { wrap: undefined }), format(sample));
  // The preset comes first, wherever it is written
  assert.equal(format(sample, { bullet: "plus", preset: "preserve" }), format(sample, "preset=preserve bullet=plus"));
  assert.notEqual(format(sample, { ignore: "mine" }), format(sample));
  for (const bad of [{ wrap: "zzz" }, { nope: 1 }, { ignore: "a b" }, { ignore: "" }, { width: 1.5 }, "wrap=zzz"]) {
    assert.throws(() => format("a", bad), /^Error: tidy: bad options/, JSON.stringify(bad));
  }
});

test("the types list the options that the formatter knows", async () => {
  const types = {};
  for (const [, name, values] of readFileSync(file("../tidy.d.mts"), "utf8").matchAll(/^ {2}(\w+)\?: (.*);$/gm)) {
    types[name] = [...values.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort();
  }
  const known = {};
  let name;
  const source = readFileSync(file("../../../pkg/tidy/markdown/options.blood"), "utf8");
  for (const [, what, value] of source.matchAll(/\b(name|value) == "([^"]+)"/g)) {
    if (what === "name") known[(name = value)] = [];
    else known[name].push(value);
  }
  for (const values of Object.values(known)) values.sort();
  assert.ok(Object.keys(known).length >= 11);
  assert.deepEqual(types, known);
  await init();
  for (const [option, values] of Object.entries(types)) for (const value of values) format(sample, { [option]: value });
});

test("the versions are the same", () => {
  const { version } = JSON.parse(readFileSync(file("../package.json"), "utf8"));
  assert.equal(JSON.parse(readFileSync(file("../package-lock.json"), "utf8")).version, version);
  assert.ok(readFileSync(file("../package.blood"), "utf8").includes(`version: "${version}"`));
  assert.ok(readFileSync(file("../README.md"), "utf8").includes(`/tidy-wasm-v${version}/tidy-wasm-${version}.tgz`));
});
