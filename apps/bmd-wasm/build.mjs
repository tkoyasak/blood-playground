// Builds the files of the npm package that come from pkg/bmd: bmd.wasm, made smaller, and LICENSE. They are
// in git, so that pnpm can install the package from the repository. GitHub Actions commits them after a change.
// It needs `blood` and `wasm-ld` in PATH.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
const root = join(here, "../..");
const run = (command, ...args) => execFileSync(command, args, { cwd: root, stdio: ["ignore", process.stderr, process.stderr] });

const work = mkdtempSync(join(tmpdir(), "bmd-wasm-"));
try {
  const built = join(work, "bmd.wasm");
  run("blood", "build", "bmd_wasm.bmd_format", "--release", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "--opt", "z", "-o", built);
  run(join(here, "node_modules/.bin/wasm-opt"), "--all-features", "-Oz", "--strip-debug", "--strip-producers", built, "-o", join(here, "bmd.wasm"));
} finally {
  rmSync(work, { recursive: true });
}
copyFileSync(join(root, "pkg/bmd/LICENSE"), join(here, "LICENSE"));
console.error(`built bmd.wasm (${Math.round(statSync(join(here, "bmd.wasm")).size / 1024)} KB)`);
