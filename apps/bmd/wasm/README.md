# bmd-wasm

The WebAssembly build of [`pkg/bmd`](../../../pkg/bmd), and what the npm package [`@tkoyasak/bmd`](..) holds. How to use it is in [the README of the package](../README.md).

## Build it

This needs [Blood](https://github.com/anomalyco/blood), `wasm-ld`, and Node.js 22 or newer. In `apps/bmd`:

```sh
npm install
npm run build    # writes wasm/bmd.wasm and LICENSE
npm test         # runs it, and checks the types
npm pack         # builds it, and packs what a release holds
```

[RELEASING.md](../../../RELEASING.md) says how to release a version.
