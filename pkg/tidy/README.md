# tidy

A library that formats Markdown in Prettier's style. It is an unofficial port to Blood of the Markdown formatter in [lukeed/tidy](https://github.com/lukeed/tidy), at commit `d46ebe6`.

```blood
let out = tidy.markdown.format(source, tidy.markdown.Options.prettier())
let kept = tidy.markdown.format(source, tidy.markdown.Options { wrap: .Always, ..tidy.markdown.Options.preserve() })
```

To pass code blocks and front matter to other formatters, write a `layer` for `tidy.markdown.Embed` and call `format_with`. `Loud` in `markdown/format_tests.blood` is an example.

## Layout

| Namespace       | What it does    | Ported from           |
| --------------- | --------------- | --------------------- |
| `tidy.cmark`    | Parses Markdown | pulldown-cmark 0.13.6 |
| `tidy.markdown` | Formats it      | tidy                  |

Text width (`markdown/width.blood`) comes from unicode-width 0.2.3, and the case folding of link labels (`cmark/fold.blood`) from Blood's `md` package.

[PERFORMANCE.md](PERFORMANCE.md) records what was done to make it fast, and what didn't help.

## Limits

- Only Markdown is formatted, not the code inside it.
- Files of 4 GiB or more are not supported.

The output is the same as the original's, except for two kinds of input where the original panics. [PERFORMANCE.md](PERFORMANCE.md#input-that-used-to-take-forever) describes them.

## License

Everything this is ported from is under the MIT License. The copyright notices are in [LICENSE](LICENSE).
