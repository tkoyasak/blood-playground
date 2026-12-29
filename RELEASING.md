# Releases

Packages are released from GitHub Actions, to npm and to this repository's [releases](https://github.com/tkoyasak/blood-playground/releases).

| Package                                                        | Source                 | Workflow                                                                            |
| -------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| [`@tkoyasak/bmd`](https://www.npmjs.com/package/@tkoyasak/bmd) | [`apps/bmd`](apps/bmd) | [`bmd.yml`](https://github.com/tkoyasak/blood-playground/actions/workflows/bmd.yml) |

`@tkoyasak/bmd` holds only the WebAssembly build. The command line in `apps/bmd/cli` isn't published.

## Release a package

1. Open its workflow from the table, press "Run workflow", and leave the branch as `main`. This works on a phone too.
2. When it is done, its summary has the link to the release. npm can take a few minutes more to show the version.

It builds and tests the package without caches, publishes it to npm, and then makes the GitHub release with the same file. A push to `main` only builds and tests, and so does a run on another branch.

## Names

A version is `0.<date>.<number>`: the date in Japan, and which release of that day it is. The second one of December 30, 2026 is `0.20261230.2`. The workflow takes the last version of the day from npm and adds one. Unpublished versions count too, because npm never takes the same version twice. The version in `package.json` stays 0.0.0.

The tag and the title of a GitHub release are both `<package>@<version>`, such as `@tkoyasak/bmd@0.20261230.2`. The first release of bmd is older than this rule, and has the tag `v0.20261229.1`.

## When something goes wrong

- **A test fails.** Nothing is released. Fix it on `main` and run the workflow again.
- **Publishing or the GitHub release fails.** Use "Re-run failed jobs", which keeps the version. "Re-run all jobs" works the version out again.
- **A release is bad.** Neither npm nor GitHub lets a published version change. Release a fixed one, and warn about the bad one with `vp pm deprecate "<package>@<version>" "<reason>"`.

## How npm trusts the workflow

There is no npm token. The package has this repository and the file name of the workflow as its [trusted publisher](https://docs.npmjs.com/trusted-publishers), and npm records which commit and run a version came from. If the workflow file is renamed, or the repository is, change the trusted publisher in the package's settings on npmjs.com too.

These settings aren't in the repository:

- **npm, in the package's settings:** the trusted publisher, with `npm publish` allowed, and "Require two-factor authentication and disallow bypass 2fa tokens".
- **GitHub, in the repository's settings:** "Enable release immutability", which locks the tag and the files of a release once it is out. The files have to be there before that, and `gh release create` with the files as arguments takes care of it.

## Add a package

Start from `bmd.yml`, and change the names, the paths, and the steps that build it. Each package needs a workflow file of its own.

npm can't trust a workflow before the package exists, so the first release takes a detour. [#4](https://github.com/tkoyasak/blood-playground/pull/4) and [#5](https://github.com/tkoyasak/blood-playground/pull/5) did it for bmd:

1. On npmjs.com, make a granular access token with "Read and write (stage only)" and a short life. Save it as the repository secret `NPM_TOKEN`.
2. Have the workflow run `npm stage publish` with that token instead of `npm publish`, and run it. This makes the package, with the public placeholder version `0.0.0-stage`. The real version waits for approval.
3. In the package's settings, add the trusted publisher and allow `npm publish`. It expires unless something is published with it within two days.
4. Put `npm publish` back in the workflow, and run it. This is the first real release.
5. Reject the version that is still waiting, and delete the token and the secret.

**Don't reject it before step 4 is done.** Others have reported that this deletes the package and its trusted publisher, and blocks the name for 24 hours.
