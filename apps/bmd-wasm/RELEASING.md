# Release bmd-wasm

A release is named by the date in Japan and the commit it was built from, such as `2026-12-26.0506608`. GitHub Actions builds and tests the package, makes the tag, and puts `bmd-wasm.tgz` in a [GitHub release](https://github.com/tkoyasak/blood-playground/releases) with notes on how to install it. The workflow is `.github/workflows/bmd-wasm.yml`. It uses no caches for this, and needs no secrets.

1. Wait for the workflow of the last push to finish, as it may still commit a new `bmd.wasm`.
2. Open [the workflow](https://github.com/tkoyasak/blood-playground/actions/workflows/bmd-wasm.yml) on GitHub, press "Run workflow", and leave the branch as `main`. This works on a phone too.
3. When it is done, its summary has the link to the release.

A failed test stops the release. On another branch the workflow only tests. The same commit can't be released twice on one day.

The version in `package.json` stays 0.0.0. npm needs one to pack the package, but installs and updates it by the address, which has the commit in it.

The package isn't published to npmjs.com, and `"private": true` in `package.json` keeps that from happening by accident. Lock files hold the checksum of the package, so never replace the file of a release. Make a new one.
