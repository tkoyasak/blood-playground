import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    // Node loads the module itself, as it does for those who install the package
    server: { deps: { external: [/\/wasm\/bmd\.mjs$/] } },
  },
});
