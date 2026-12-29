import { defineConfig } from "cf/config";

// An Artery app with no bindings, at https://blood.tkoyasak.workers.dev/.
export default defineConfig({
  worker: {
    // Also the first part of the address. To change it, rename the Worker in the Cloudflare
    // dashboard too: the token that deploys it may not create a new one.
    name: "blood",
    compatibilityDate: "2026-12-22",
    // Written by `artery build`: the JS shim plus build/app.wasm.
    entrypoint: "./build/worker.js",
    observability: { enabled: true },
    workersDev: true,
  },
});
