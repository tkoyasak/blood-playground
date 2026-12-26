# tidy

A library that formats Markdown in Prettier's style. It began as an unofficial port of the Markdown formatter in [lukeed/tidy](https://github.com/lukeed/tidy), at commit `d46ebe6`, and still gives the same output. How it gets there has since [gone its own way](#how-it-differs-from-the-original).

```blood
let out = tidy.markdown.format(source, tidy.markdown.Options.prettier())
let kept = tidy.markdown.format(source, tidy.markdown.Options { wrap: .Always, ..tidy.markdown.Options.preserve() })
```

To pass code blocks and front matter to other formatters, write a `layer` for `tidy.markdown.Embed` and call `format_with`. `Loud` in `markdown/format_tests.blood` is an example.

## Layout

| Namespace       | What it does    | Based on              |
| --------------- | --------------- | --------------------- |
| `tidy.cmark`    | Parses Markdown | pulldown-cmark 0.13.6 |
| `tidy.markdown` | Formats it      | tidy                  |

Text width (`markdown/width.blood`) comes from unicode-width 0.2.3, and the case folding of link labels (`cmark/fold.blood`) from Blood's `md` package. Several of the parser's optimizations follow ideas from [ox-content](https://github.com/ubugeeei-prod/ox-content).

## How it differs from the original

The structure is still that of tidy and pulldown-cmark: a block pass, an inline pass, and a writer that reads the events. These parts are different:

- **Speed.** Tree nodes and events are packed, made-up text shares one buffer, plain text is skipped with SIMD, and most code spans are settled while the line is read. It formats 12.2 MB in about 114 ms, against 187 ms for the original in the same session. Only this side was tuned, so that says little about the two languages.
- **Hostile input.** Repeated patterns that take the original quadratic time, such as thousands of `[a]: u` lines, take linear time. `markdown/scaling_tests.blood` keeps it that way.
- **Two panics.** The original panics on a very wide table with many short rows, and on an ignored range that ends inside a list. Both are formatted here. Everywhere else, the output is meant to be the same, and a difference is a bug.

[PERFORMANCE.md](PERFORMANCE.md) has the details, the measurements, and what didn't help. An [illustrated guide](https://tkoyasak.github.io/blood-playground/tidy/optimizations.html) (in Japanese) shows them in figures.

## Limits

- Only Markdown is formatted, not the code inside it.
- Files of 4 GiB or more are not supported.

## License

Everything this is based on is under the MIT License. The copyright notices are in [LICENSE](LICENSE).
