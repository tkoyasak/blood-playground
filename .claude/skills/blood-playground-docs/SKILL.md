---
name: blood-playground-docs
description: Use when writing or changing documentation in this repository - adding an illustrated page to the GitHub Pages site under docs/, updating its index page, or editing a README or PERFORMANCE.md.
---

# Documentation in blood-playground

There are two kinds, in different languages and places.

| Kind                                                      | Language      | Place                        |
| --------------------------------------------------------- | ------------- | ---------------------------- |
| Pages that explain something with figures                 | Japanese only | `docs/<project>/<page>.html` |
| README, PERFORMANCE.md, other Markdown, and code comments | English only  | In the package they describe |

The site is <https://tkoyasak.github.io/blood-playground/>, served from `/docs` on `main`. **Anything pushed under `docs/` is public.** If the user has not asked for it to be published, ask before pushing.

## Add an illustrated page

1. **Collect the facts.** Take numbers and mechanisms from `PERFORMANCE.md`, the code, or a real measurement, never from memory. Measure what is missing.
2. **Read the model.** `docs/tidy/optimizations.html` sets the look and the structure. Reuse its fonts, colors, and text styles as they are, and add only the CSS that new figures need.
3. **Write the page** as one self-contained HTML file. Name it in lowercase English words joined by hyphens. Only the list of pages is called `index.html`.
4. **Link it both ways.** Put a link back to the list (`../`) at the top of the page, and add a `.page` link to `docs/index.html`. A new project gets its own `<section>` there.
5. **Link it from the package's README**, in English, saying that the page is in Japanese.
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

- Open the page at 390, 600, and 1280 pixels wide, in light and in dark mode.
- `document.documentElement.scrollWidth` equals the window's width, there are no script errors, and the controls work.
- Google Fonts may be out of reach where you work. Weights then look different from the real page, so look again once it is live.

## Markdown

- Format with `bin/tidy up <file>` and check with `bin/tidy check <file>`. `bin/` is not in the repository. Build it from the root with `blood build tidy_cli.main --release --lto full -o bin/tidy`.
- Record every optimization in the package's `PERFORMANCE.md`: what was done, why, the measurements, and what didn't help.
- When code or ideas come from another project, credit it in the README and add its notice to the package's `LICENSE`. Say whether code or only ideas were taken.
- If Blood code changed as well, run `blood check` and `blood test`.

## Publish

1. Commit with a short message in English, push to `main`, and check that `HEAD` and `origin/main` match.
2. The site updates in about a minute. Add `?t=<number>` to the address to get past the cache.
3. Open the live page. Look at the font weights and the layout, and follow the links to and from the list. Fix and push again if something is off.
4. Report the public address, and mention that a page opened earlier may show its old version for about ten minutes.
