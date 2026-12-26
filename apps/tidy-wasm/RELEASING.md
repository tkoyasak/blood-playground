# Release tidy-wasm

A release is named by its date. A tag such as `2026-12-26` makes GitHub Actions build and test the package, and put it in a [GitHub release](https://github.com/tkoyasak/blood-playground/releases) of that name as `tidy-wasm.tgz`. The workflow is `.github/workflows/tidy-wasm.yml`. It uses no caches for this, and needs no secrets.

1. Wait for the tidy-wasm workflow to pass on `main`.
2. [Publish a release](https://github.com/tkoyasak/blood-playground/releases/new) on GitHub with a new tag, the date. The notes written there are kept. Pushing the tag alone does the same, and writes notes that say how to install the package:

   ```sh
   git tag 2026-12-26
   git push origin 2026-12-26
   ```

3. When the workflow is done, install the package from the address in `README.md`, with the new date.

There is no version to change by hand. The workflow takes it from the tag: `2026-12-26` is version 2026.12.26. For a second release on the same day, tag `2026-12-26.2`, which is version 2026.12.26-2. In the repository, `package.json` says 0.0.0.

The package isn't published to npmjs.com, and `"private": true` in `package.json` keeps that from happening by accident. Lock files hold the checksum of the package, so never replace the file of a release. Make a new one.
