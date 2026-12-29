# bmd-wasm

The WebAssembly build of [`pkg/bmd`](../../../pkg/bmd), and what the npm package [`@tkoyasak/bmd`](..) holds. How to use it is in [the README of the package](../README.md).

## Build it

This needs `wasm-ld`, and the tools that `mise install` brings: Blood, Node.js, pnpm, and Vite+. In `apps/bmd`:

```sh
vp install
vpr build     # writes bmd.mjs, bmd.d.mts, and bmd.wasm in wasm/, and LICENSE
vpr test      # runs it, and checks the types
vp pm pack    # builds it, and packs what a release holds
```

[RELEASING.md](../../../RELEASING.md) says how to release a version.
