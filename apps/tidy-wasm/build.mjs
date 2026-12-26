// Builds what the npm package holds and git doesn't: tidy.wasm, made smaller, and LICENSE.
// It needs `blood` and `wasm-ld` in PATH.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
const root = join(here, "../..");
const run = (command, ...args) => execFileSync(command, args, { cwd: root, stdio: ["ignore", process.stderr, process.stderr] });

const work = mkdtempSync(join(tmpdir(), "tidy-wasm-"));
try {
  const built = join(work, "tidy.wasm");
  run("blood", "build", "tidy_wasm.tidy_format", "--release", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "--opt", "z", "-o", built);
  run(join(here, "node_modules/.bin/wasm-opt"), "--all-features", "-Oz", "--strip-debug", "--strip-producers", built, "-o", join(here, "tidy.wasm"));
} finally {
  rmSync(work, { recursive: true });
}
copyFileSync(join(root, "pkg/tidy/LICENSE"), join(here, "LICENSE"));
console.error(`built tidy.wasm (${Math.round(statSync(join(here, "tidy.wasm")).size / 1024)} KB)`);
