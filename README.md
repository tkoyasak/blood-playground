# blood-playground

Things written in [Blood](https://github.com/anomalyco/blood), checked with Blood 0.0.25.

| Path                             | What it is                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`pkg/bmd`](pkg/bmd)             | A Markdown formatter that began as an unofficial port of [lukeed/tidy](https://github.com/lukeed/tidy) |
| [`apps/bmd/cli`](apps/bmd/cli)   | Its command line                                                                                       |
| [`apps/bmd/wasm`](apps/bmd/wasm) | Its WebAssembly build, in the npm package [`@tkoyasak/bmd`](apps/bmd)                                  |

Pages that explain them with figures, in Japanese, are at <https://blood.tkoyasak.workers.dev/>. The site is written in Blood too: see [`site`](site).

## Development

[mise](https://mise.jdx.dev/) installs Blood, Node.js, pnpm, [Vite+](https://viteplus.dev/), and the tools of the pre-commit hook in the versions `mise.toml` names. The WebAssembly builds also need Clang with `wasm-ld`, from your system.

```sh
mise trust
mise install
mise exec -- vp install
```

With [mise activated in your shell](https://mise.jdx.dev/getting-started.html), the tools are in `PATH` inside this folder. Then:

```sh
blood check
blood test
```

Libraries go in `pkg/` and the programs that use them in `apps/`. Any folder there, or in `apps/bmd/`, with a `package.blood` joins the workspace, with no change to `workspace.blood`.

The folders with a `package.json`, `apps/bmd` and `site`, are a pnpm workspace with one `pnpm-lock.yaml` at the root. Any folder in `apps/` with a `package.json` joins it. The versions of dependencies are in the catalog of `pnpm-workspace.yaml`, exact, and a `package.json` refers to them as `catalog:`.

Vite+ runs pnpm and the scripts: `vp install` installs packages, `vpr <script>` runs a script of `package.json`, and `vpx <command>` runs a command that a package brings.

`vp install` also sets up the pre-commit hook. On the files about to be committed, `vp staged` runs what `vite.config.ts` lists:

- [pinact](https://github.com/suzuki-shunsuke/pinact) pins the actions in workflows to commit hashes. It asks the GitHub API for the hash of an action that isn't pinned yet, and `GITHUB_TOKEN` raises the rate limit.
- `vp check --fix` formats and lints JavaScript, TypeScript, CSS, JSON, YAML, and Markdown. Blood files are left alone.
- [betterleaks](https://github.com/betterleaks/betterleaks) stops the commit if it finds a secret.

The site in `site/` is a Blood workspace of its own, with its own commands. A push to `main` that changes it, `mise.toml`, or the pnpm files deploys it to Cloudflare Workers.

[RELEASING.md](RELEASING.md) says how packages are released.
