// Checked by `vp check`, never run: what the types allow, and what they refuse. The link in ../dom has this
// checked again with the types of the DOM.
import { readFile } from "node:fs/promises";
import init, { format, load, type Format, type Options } from "@tkoyasak/bmd/wasm";

export const done: void = await init();
await init(new URL("https://example.com/bmd.wasm"));
await init(fetch("https://example.com/bmd.wasm"));
await init(readFile("bmd.wasm"));

const options: Options = { preset: "preserve", wrap: "always", width: 60 };
export const text: string = format("a", options);
format("a");
format("a", "wrap=always width=60");
const own: Format = await load(new Uint8Array());
export const other: string = own("a", { fence: "tilde" });

// @ts-expect-error: not a value of wrap
format("a", { wrap: "allways" });
// @ts-expect-error: not an option
format("a", { wrapp: "always" });
// @ts-expect-error: a number
format("a", { width: "60" });
// @ts-expect-error: Markdown is a string
format(1);
// @ts-expect-error: an address has to be a URL
void load("bmd.wasm");
