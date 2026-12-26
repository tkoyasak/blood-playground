# site

The pages that explain this repository's projects with figures, in Japanese. It is an [Artery](https://artery.blood.gives/) app: a Cloudflare Worker written in Blood.

```sh
npm install
npx artery test    # the site's tests, natively
npx artery dev     # http://localhost:8787, rebuilt when app/ changes
```

This needs Blood 0.0.19 (what Artery 0.3 is made for), Clang 16 or newer with `wasm-ld`, and Node 24. Blood has no build for Intel Macs. A push that changes `site/` is tested and built by `.github/workflows/site.yml`, and deployed when it is on `main`.

| Path                             | What it is                                                               |
| -------------------------------- | ------------------------------------------------------------------------ |
| `app/site.blood`                 | The layout every page goes through, the routes, and the 404 page         |
| `app/home.blood`                 | The list of pages, from the data in `site.projects`                      |
| `app/optimizations.blood`        | The text of `/tidy/optimizations`                                        |
| `app/figures.blood`              | What its figures show, computed with the same tables as the program      |
| `public/`                        | Styles and scripts, served as they are                                   |

To add a page, write its template in `app/`, give it a route in `app/site.blood` at `/<project>/<page>`, and add it to `site.projects`. A test checks that every page in the list opens and links back.
