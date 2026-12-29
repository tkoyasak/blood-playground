import { defineConfig } from "vite-plus";

export default defineConfig({
  // `vp check` checks types too. Those of the npm package need `vpr build` in apps/bmd first
  lint: { options: { typeAware: true, typeCheck: true } },
  // Run on what is about to be committed, by .vite-hooks/pre-commit
  staged: {
    ".github/{workflows,actions}/**/*.{yml,yaml}": "pinact run",
    "*": ["vp check --fix", "betterleaks filesystem --no-banner --redact"],
  },
});
