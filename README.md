# blood-playground

Things written in [Blood](https://github.com/anomalyco/blood), checked with Blood 0.0.22.

| Path                               | What it is                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`pkg/tidy`](pkg/tidy)             | A Markdown formatter that began as an unofficial port of [lukeed/tidy](https://github.com/lukeed/tidy) |
| [`apps/tidy-cli`](apps/tidy-cli)   | Its command line                                                                                       |
| [`apps/tidy-wasm`](apps/tidy-wasm) | Its WebAssembly build                                                                                  |

Pages that explain them with figures, in Japanese, are at <https://blood-playground.tkoyasak.workers.dev/>. The site is written in Blood too: see [`site`](site).

## Development

```sh
blood check
blood test
```

Libraries go in `pkg/` and the programs that use them in `apps/`. Any folder there with a `package.blood` joins the workspace, with no change to `workspace.blood`.

The site in `site/` is a workspace of its own, with its own commands. A push to `main` that changes it deploys it to Cloudflare Workers.
