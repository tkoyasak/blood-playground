import { cloudflare } from "@cloudflare/vite-plugin";
import { artery } from "artery-workers/vite";
import { defineConfig } from "vite-plus";

// How `cf`, which `artery` runs, builds and serves the Worker. Files in public/ (styles and scripts) are
// served as they are, before the Worker. Every other path goes to the Artery app.
export default defineConfig({
  plugins: [artery(), cloudflare()],
});
