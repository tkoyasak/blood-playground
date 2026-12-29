import { defineWranglerConfig } from "wrangler/experimental-config";

// Files in public/ (styles and scripts) are served as they are, before the Worker. Every other
// path goes to the Artery app.
export default defineWranglerConfig({
  assetsDirectory: "./public",
});
