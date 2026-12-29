# Release @tkoyasak/bmd

A version is `0.`, the date in Japan, and which release of that day it is, such as `0.20261229.2` for the second. GitHub Actions builds and tests the package, publishes it to [npm](https://www.npmjs.com/package/@tkoyasak/bmd), and makes a [GitHub release](https://github.com/tkoyasak/blood-playground/releases) with the same file. Its title and its tag, which is at the commit, are the package and the version, such as `@tkoyasak/bmd@0.20261229.2`. The tag of the first one, `v0.20261229.1`, has no name in it. The workflow is `.github/workflows/bmd.yml`. It uses no caches for this, and needs no secrets.

1. Open [the workflow](https://github.com/tkoyasak/blood-playground/actions/workflows/bmd.yml) on GitHub, press "Run workflow", and leave the branch as `main`. This works on a phone too.
2. When it is done, its summary has the link to the release.

A failed test stops the release. On another branch the workflow only tests. If publishing or the GitHub release fails, use "Re-run failed jobs", which keeps the version.

The package holds only the WebAssembly build. The command line in `cli/` isn't published.

The version in `package.json` stays 0.0.0. A run by hand sets the real one before it packs the package: one more than the last version of the day on npm. An unpublished version counts too, because npm never takes the same version twice.

npm lets the workflow publish because the package trusts this repository and the file name `bmd.yml`. If the file is renamed, change the trusted publisher of the package on npmjs.com too.
