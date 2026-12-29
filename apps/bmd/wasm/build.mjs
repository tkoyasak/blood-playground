// Builds what the npm package in the folder above holds and git doesn't: bmd.wasm, made smaller, and LICENSE.
// It needs `blood` and `wasm-ld` in PATH.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname;
const npm = join(here, "..");
const root = join(npm, "../..");
const run = (command, ...args) =>
  execFileSync(command, args, { cwd: root, stdio: ["ignore", process.stderr, process.stderr] });

const work = mkdtempSync(join(tmpdir(), "bmd-wasm-"));
try {
  const built = join(work, "bmd.wasm");
  run(
    "blood",
    "build",
    "bmd_wasm.bmd_format",
    "--release",
    "--emit",
    "cdylib",
    "--target",
    "wasm32-unknown-unknown",
    "--opt",
    "z",
    "-o",
    built,
  );
  run(
    join(npm, "node_modules/.bin/wasm-opt"),
    "--all-features",
    "-Oz",
    "--strip-debug",
    "--strip-producers",
    built,
    "-o",
    join(here, "bmd.wasm"),
  );
} finally {
  rmSync(work, { recursive: true });
}
copyFileSync(join(root, "pkg/bmd/LICENSE"), join(npm, "LICENSE"));
console.error(`built bmd.wasm (${Math.round(statSync(join(here, "bmd.wasm")).size / 1024)} KB)`);
