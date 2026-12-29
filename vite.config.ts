import { defineConfig } from "vite-plus";

export default defineConfig({
  // Run on what is about to be committed, by .vite-hooks/pre-commit
  staged: {
    ".github/{workflows,actions}/**/*.{yml,yaml}": "pinact run",
    "*": "betterleaks filesystem --no-banner --redact",
  },
});
