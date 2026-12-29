import { defineConfig } from "vite-plus";

export default defineConfig({
  // What the npm package holds besides bmd.wasm: wasm/bmd.mjs and wasm/bmd.d.mts
  pack: {
    entry: "wasm/bmd.ts",
    outDir: "wasm",
    clean: false,
    platform: "neutral",
    target: "es2022",
    outExtensions: () => ({ js: ".mjs", dts: ".d.mts" }),
    dts: true,
  },
  test: {
    // Node loads the module itself, as it does for those who install the package
    server: { deps: { external: [/\/wasm\/bmd\.mjs$/] } },
  },
});
