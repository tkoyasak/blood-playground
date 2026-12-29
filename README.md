# blood-playground

Things written in [Blood](https://github.com/anomalyco/blood), checked with Blood 0.0.25.

| Path                             | What it is                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`pkg/bmd`](pkg/bmd)             | A Markdown formatter that began as an unofficial port of [lukeed/tidy](https://github.com/lukeed/tidy) |
| [`apps/bmd/cli`](apps/bmd/cli)   | Its command line                                                                                       |
| [`apps/bmd/wasm`](apps/bmd/wasm) | Its WebAssembly build, in the npm package [`@tkoyasak/bmd`](apps/bmd)                                  |

Pages that explain them with figures, in Japanese, are at <https://blood.tkoyasak.workers.dev/>. The site is written in Blood too: see [`site`](site).

## Development

```sh
blood check
blood test
```

Libraries go in `pkg/` and the programs that use them in `apps/`. Any folder there, or in `apps/bmd/`, with a `package.blood` joins the workspace, with no change to `workspace.blood`.

The site in `site/` is a workspace of its own, with its own commands. A push to `main` that changes it deploys it to Cloudflare Workers.

[RELEASING.md](RELEASING.md) says how packages are released.
