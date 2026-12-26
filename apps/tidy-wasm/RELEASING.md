# Release tidy-wasm

GitHub Actions builds, tests, and stages a version on npm when its tag is pushed. Nobody can install it until a maintainer approves it on npm with two-factor authentication. The workflow is `.github/workflows/tidy-wasm.yml`.

## Each release

1. Set the new version in `package.json` and `package.blood`, and run `npm install` to put it in `package-lock.json`. A test checks that the first two are the same.
2. Push that to `main`, and wait for the tidy-wasm workflow to pass.
3. Push a tag with the version. Publishing a release with that tag on GitHub does the same.

   ```sh
   git tag tidy-wasm-v0.1.0
   git push origin tidy-wasm-v0.1.0
   ```

4. When the workflow is done, open the package on [npmjs.com](https://www.npmjs.com/package/tidy-wasm), look at the version under Staged Packages, and approve it. If something is wrong, reject it there.

A version that is out can't be replaced. Fix it in the next one.

## The first release

npm can only trust a workflow for a package that exists, so the first release uses a token.

1. On npm, turn on two-factor authentication, and make a granular access token with "Read and write (stage only)", for all packages, that expires soon.
2. In the repository on GitHub, add it as an Actions secret named `NPM_TOKEN`.
3. Release as above. npm shows a placeholder, `0.0.0-stage`, until the version is approved.
4. In the package's settings on npm, add a trusted publisher for GitHub Actions: user `tkoyasak`, repository `blood-playground`, workflow `tidy-wasm.yml`, and no environment. Staging is all it needs to be allowed. It expires if no release uses it within two days, so add it right before the second release.
5. Delete the `NPM_TOKEN` secret, and the token on npm. The workflow then uses the trusted publisher, and npm records which commit and workflow each version came from.
