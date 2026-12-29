# bmd-wasm

The WebAssembly build of [`pkg/bmd`](../../../pkg/bmd), and what the npm package [`@tkoyasak/bmd`](..) holds. How to use it is in [the README of the package](../README.md).

## Build it

This needs `wasm-ld`, and the tools that `mise install` brings: Blood, Node.js, and pnpm. In `apps/bmd`:

```sh
pnpm install
pnpm run build    # writes wasm/bmd.wasm and LICENSE
pnpm test         # runs it, and checks the types
npm pack         # builds it, and packs what a release holds
```

[RELEASING.md](../../../RELEASING.md) says how to release a version.
