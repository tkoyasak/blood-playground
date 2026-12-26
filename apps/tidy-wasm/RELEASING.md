# Release tidy-wasm

Pushing a tag makes GitHub Actions build and test that version, and put its npm package in a [GitHub release](https://github.com/tkoyasak/blood-playground/releases). The workflow is `.github/workflows/tidy-wasm.yml`. It uses no caches for this, and needs no secrets. The package isn't published to npmjs.com, and `"private": true` in `package.json` keeps that from happening by accident.

1. Set the new version in `package.json` and `package.blood`, and in the address in `README.md`. Run `npm install` to put it in `package-lock.json`. A test checks that they agree.
2. Push that to `main`, and wait for the tidy-wasm workflow to pass.
3. Push a tag with the version. [Publishing a release](https://github.com/tkoyasak/blood-playground/releases/new) with a new tag of that name on GitHub does the same, from a phone too, and keeps the notes written there.

   ```sh
   git tag tidy-wasm-v0.1.0
   git push origin tidy-wasm-v0.1.0
   ```

4. When the workflow is done, install the package from the address in the release.

Lock files hold the checksum of the package, so never replace the file of a version that is out. Fix it in the next version.
