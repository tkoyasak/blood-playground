# site

The pages that explain this repository's projects with figures, in Japanese, at <https://blood.tkoyasak.workers.dev/>. It is an [Artery](https://artery.blood.gives/) app: a Cloudflare Worker written in Blood.

```sh
vp install
vpx artery test    # the site's tests, natively
vpx artery dev     # http://localhost:5173, rebuilt when app/ changes
```

Blood, Node, pnpm, and Vite+ come from `mise.toml` at the root of the repository, with `mise install`. This is checked with Blood 0.0.26, Clang 18 with `wasm-ld`, and Node 24. Artery 0.4 names Blood 0.0.19, but Clang 18 refuses the wasm code that version writes. Blood has no build for Intel Macs. A push to `main` that changes `site/`, `mise.toml`, or the pnpm files at the root is tested, built, and deployed by `.github/workflows/site.yml`. Pushes to other branches start nothing. The workflow caches these tools, the code Blood compiled, and pnpm's downloads. To use another version of Blood, change it in `mise.toml`, which starts the first two afresh, and `site.BLOOD` in `app/site.blood`, which the pages show.

| Path                      | What it is                                                          |
| ------------------------- | ------------------------------------------------------------------- |
| `app/site.blood`          | The layout every page goes through, the routes, and the 404 page    |
| `app/home.blood`          | The list of pages, from the data in `site.projects`                 |
| `app/optimizations.blood` | The text of `/bmd/optimizations`                                    |
| `app/figures.blood`       | What its figures show, computed with the same tables as the program |
| `public/`                 | Styles and scripts, served as they are                              |

`artery` builds the Worker's code with Blood, and hands it to `cf`, Cloudflare's command line, which bundles, serves, and deploys it with Vite+ and the plugins in `vite.config.ts`. The Worker's own settings are in `cloudflare.config.ts`.

To add a page, write its template in `app/`, give it a route in `app/site.blood` at `/<project>/<page>`, and add it to `site.projects`. A test checks that every page in the list opens and links back.
