import { defineConfig } from "cf/config";

// An Artery app with no bindings, at https://blood-playground.tkoyasak.workers.dev/.
export default defineConfig({
	worker: {
		name: "blood-playground",
		compatibilityDate: "2026-12-22",
		// Written by `artery build`: the JS shim plus build/app.wasm.
		entrypoint: "./build/worker.js",
		observability: { enabled: true },
		workersDev: true,
	},
});
