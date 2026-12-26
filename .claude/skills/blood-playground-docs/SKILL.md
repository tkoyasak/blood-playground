---
name: blood-playground-docs
description: Use when writing or changing documentation in this repository - adding an illustrated page to the site in site/, updating its list of pages, or editing a README or PERFORMANCE.md.
---

# Documentation in blood-playground

There are two kinds, in different languages and places.

| Kind                                                      | Language      | Place                        |
| --------------------------------------------------------- | ------------- | ---------------------------- |
| Pages that explain something with figures                 | Japanese only | `site/app/<page>.blood`      |
| README, PERFORMANCE.md, other Markdown, and code comments | English only  | In the package they describe |

The site is <https://blood-playground.tkoyasak.workers.dev/>, an Artery app (a Cloudflare Worker written in Blood) in `site/`. **Anything under `site/` that reaches `main` is deployed and public.** Read `site/README.md` first, and <https://artery.blood.gives/guide> for templates and routes. If the user has not asked for it to be published, ask before pushing.

## Add an illustrated page

1. **Collect the facts.** Take numbers and mechanisms from `PERFORMANCE.md`, the code, or a real measurement, never from memory. Measure what is missing.
2. **Read the model.** `site/app/optimizations.blood` (text), `site/app/figures.blood` (figures), and `site/public/tidy/` (style and script) set the look and the structure. Shared rules are in `site/public/site.css`. Add only the CSS that new figures need.
3. **Write the page.** Its text goes in templates in `site/app/<page>.blood`, one per band of the page. Its style and script go in `site/public/<project>/<page>.css` and `.js`. Name it in lowercase English words, joined by underscores in the `.blood` file and by hyphens in the address.
4. **Fill figures in on the server.** Compute their values in Blood, and render every state a reader can pick. The script only changes which one shows. Templates refuse a value in `style`, so use `site.strip` or a function like it.
5. **Link it.** Give it a route at `/<project>/<page>` in `site/app/site.blood`, add it to `site.projects` in `site/app/home.blood`, and put a link back to `/` at its top. A test checks this. Link it from the package's README too, in English, saying that the page is in Japanese.
6. **Check and publish** as described below.

## Writing

- One section explains one idea: what was wrong, what was done, a figure, and the effect.
- A figure shows the mechanism itself, not boxes with names in them. Before and after, side by side, usually works best.
- Make a figure interactive only where trying it helps, such as picking a character to see its calculation. It must already show something useful before anyone touches it.
- Compute the values in a figure with a script, from the same tables and formulas as the program, where possible.
- Explain a technical term briefly where it first appears.
- Include what didn't help, and what is left to do.

## Numbers

- Say what was measured (the whole process or only the work inside it), how many times, and whether it is a median.
- The same program gives different times in different sessions. Keep such results apart, and say that they can't be compared directly.
- Effects measured one by one may not add up to the total. Say so when they don't.
- When comparing with the Rust original, say if only the Blood side was tuned, so that nobody reads it as a verdict on the languages.

## Look

- White, black, one red, and one gray. **Gray is before, red is now**, and neither means anything else.
- Thick rules between sections, and large numerals on the left.
- It must read well in both light and dark mode.
- The fonts are Archivo and Noto Sans JP. **Load every weight that is used** (`112,400;112,700;112,800` for Archivo). With only the bold one, Latin letters and digits in the body text turn bold too.
- Let long code wrap, or it overflows on a phone.

## Checks

- In `site/`, `npx artery test` and `npx artery build` pass. These need Node 24. `npx artery dev` serves the site at <http://localhost:8787>.
- Open the page at 390, 600, and 1280 pixels wide, in light and in dark mode.
- `document.documentElement.scrollWidth` equals the window's width, there are no script errors, and the controls work.
- Google Fonts may be out of reach where you work. Weights then look different from the real page, so look again once it is live.

## Markdown

- Format with `bin/tidy up <file>` and check with `bin/tidy check <file>`. `bin/` is not in the repository. Build it from the root with `blood build tidy_cli.main --release --lto full -o bin/tidy`.
- Record every optimization in the package's `PERFORMANCE.md`: what was done, why, the measurements, and what didn't help.
- When code or ideas come from another project, credit it in the README and add its notice to the package's `LICENSE`. Say whether code or only ideas were taken.
- If Blood code changed as well, run `blood check` and `blood test`.

## Publish

1. Commit with a short message in English. Push to a branch first to have GitHub Actions test and build the site without deploying it.
2. Push to `main`. The Site workflow deploys it, with the Cloudflare secrets of the Production environment. Wait for that run to pass.
3. Open the live page. Look at the font weights and the layout, and follow the links to and from the list. Fix and push again if something is off.
4. Report the public address, and mention that a page opened earlier may show its old version for about five minutes.
