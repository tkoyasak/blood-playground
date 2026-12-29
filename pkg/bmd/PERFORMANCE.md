# Performance

What was done to make this fast, in the order it was done, with what didn't help. None of it changes the output, except where the original panics (see [Input that used to take forever](#input-that-used-to-take-forever)).

## Results

The time to format 12.2 MB of Markdown from standard input to standard output, reading and process start included. The input is the documentation of several repositories, joined.

| Version                                    | Median | Fastest | Peak memory | Page faults |
| ------------------------------------------ | ------ | ------- | ----------- | ----------- |
| 1. First port                              | 219 ms | 210 ms  | 189 MB      | 14,435      |
| 2. Lookup table                            | 198 ms | 187 ms  | 186 MB      | 14,442      |
| 3. SIMD, packed events, shared text buffer | 158 ms | 151 ms  | 147 MB      | 9,893       |
| 4. Packed tree nodes                       | 128 ms | 124 ms  | 66 MB       | 4,513       |
| Rust, for reference                        | 178 ms | 167 ms  | 122 MB      | 8,074       |

Each is the result of 40 runs, taken in turn with the others, on a shared 2-core Intel Xeon at 2.1 GHz. The Blood builds use `--release --lto full`. The Rust one is tidy's Markdown module alone, with tidy's own release profile. The machine is noisy: the same build has differed by 10% or more from one session to the next, so compare numbers within a table only.

A later round took ideas from the parser of [ox-content](https://github.com/ubugeeei-prod/ox-content). It was measured in a session of its own, in the same way:

| Version                                   | Median | Fastest | Peak memory | Page faults |
| ----------------------------------------- | ------ | ------- | ----------- | ----------- |
| 4. Packed tree nodes                      | 135 ms | 132 ms  | 66 MB       | 4,513       |
| 5. Code spans settled early, plain starts | 114 ms | 110 ms  | 62 MB       | 4,209       |
| Rust, for reference                       | 187 ms | 179 ms  |             | 8,072       |

Inside the process, the fastest of 90 runs:

| Version | Blocks  | Whole parse | Whole format |
| ------- | ------- | ----------- | ------------ |
| 4       | 25.4 ms | 45.7 ms     | 105.4 ms     |
| 5       | 22.0 ms | 29.8 ms     | 85.0 ms      |

On the same text, ox-content parses in about 44 ms and pulldown-cmark in about 83 ms. That is a rough guide, not a contest: the three build different results, ox-content reads some Markdown differently, and this text is full of code spans, which step 5 is about.

This doesn't show that Blood is faster than Rust. Only the Blood side was tuned, and most of these changes would work in Rust too.

## What helped

### Smaller tree nodes

The largest gain. The parser builds a tree with a node for each block, piece of text and delimiter. A node held six 8-byte integers and a kind, 56 bytes in all. Most were offsets into the source and indexes of other nodes, whose upper halves are always zero for real documents.

`Slot` in `cmark/block.blood` stores the same fields in 24 bytes: five `u32`, a `u16` and the kind. More nodes fit in each cache line, and the system has fewer pages to provide. `Node` is still the form that code works with, and `Node.slot` and `Slot.wide` convert.

The cost is a limit of 4 GiB on the source. The conversions are checked, so a larger file stops the program rather than giving wrong output.

### One buffer for made-up text

Text that isn't in the source as it is, such as code spans and decoded entities, used to be a `Vec<u8>` each. `Texts` keeps it all in one buffer, with the offset where each piece ends, so there is no allocation per code span.

Text with no tab, no double space and no `{` is also written to the output straight from the source. Before, it was copied to a new buffer first. `settled` in `markdown/text.blood` decides this.

These two were measured together. They cut the time inside `format` from about 170 ms to 125 ms.

### Skipping ordinary text

`line` in `cmark/block.blood` looks for the few bytes that can mean something inside a line. It tested every byte with a chain of conditions. It first got a 256-entry lookup table, and then `std.bytes.find_stop_nibble`, which checks many bytes at once with SIMD. `INLINE_LOW` and `INLINE_HIGH` describe the set of bytes to that function.

The table, with room for the tree reserved up front, was most of step 2. SIMD took about 3% more off `format`.

### Smaller events

`Packed` in `cmark/inline.blood` stores an event in 16 bytes rather than 40, for the same reason as the nodes. It took about 3% off `format`.

### Settling code spans early

The largest gain of step 5. A code span used to become three nodes, one for each run of backticks and one for the text between. The inline pass then paired the runs, checked the text for line breaks byte by byte, and dropped two of the nodes.

Now `line` in `cmark/block.blood` looks for the closing run at once, with SIMD (`closing`), and makes one finished node. A paragraph whose only markup is code spans skips the inline pass. ox-content, too, reads a code span in one go.

This is only right if nothing earlier could take in the backtick. A `<` may start an HTML tag, a `]` may be followed by a link destination, and an unclosed run may close on a later line. `Parser.clear` turns false at the first of those in a block, and from there the inline pass decides as before.

### Plain starts of lines

`plain` in `cmark/scan.blood` tells from the first byte that a line can only be text, so the checks for lists, headings, fences, tables and so on are skipped. ox-content picks the block to try by its first byte, in the same way. It took about 1 ms off the parse, less than expected, as those checks fail fast anyway.

### Less work in the inline pass

The emphasis pass runs only if the first pass saw a delimiter for it. Nodes are turned into events without going through 8-byte integers. Together with not checking spans for line breaks, this took about 6 ms off the parse.

### Input that used to take forever

ox-content has tests that hostile input takes linear time. Repeating random short patterns here found many that took quadratic time: twice the text, four times as long. `markdown/scaling_tests.blood` now keeps them linear with a step budget, which counts work rather than time. Times for 256 KB:

| Input, repeated                        | Before    | After       |
| -------------------------------------- | --------- | ----------- |
| `[a]: u` on each line                  | over 40 s | under 0.1 s |
| `[a]:` with no destination             | 30 s      | under 0.1 s |
| `[a]: u "` with an open title          | 18 s      | under 0.1 s |
| `[[a]]`                                | 11 s      | under 0.1 s |
| `\`                                    | 7.7 s     | under 0.1 s |
| `<!-- prettier-ignore-start -->` alone | 1.7 s     | under 0.1 s |

Nested lists on one line (`1. 1. 1.`), unclosed tags that wrap, and `[[](u)` had the same problem. The first six are as slow in the original tidy, which this port copied faithfully. The fix is the same nearly everywhere: remember that a search failed, or where it got to, so the next one doesn't repeat it.

Deeply nested footnotes and quotes still grow faster than their source, because the output does: each level is indented further.

Two inputs that make the original panic also stopped this port, and no longer do:

- A table with hundreds of columns and hundreds of short rows. pulldown-cmark fills short rows with empty cells up to a limit, and then leaves a row open. No cells are filled in here, as the formatter pads the rows itself.
- An ignored range that ends inside a list with more items after it. The whole list is now left as it is written.

### WebAssembly size

Few entities stand for two characters, but each had a 4-byte slot for the second one, nearly always zero. Those few are now in a list of their own, and the first characters fit in two bytes. With the smaller nodes, the module went from 259 KB to 255 KB.

Blood 0.0.23 then made it 218 KB, from 253 KB with 0.0.22, with no change to the code. The speed of the command line stayed the same (medians of 103 ms and 105 ms in one session).

Blood 0.0.25 changed little: the module is 219 KB, and the command line is as fast as with 0.0.23. The medians of 40 runs each, taken in turn in one session, were 128 ms and 130 ms. That was on a 4-core Xeon at 2.1 GHz, with other text of the same size, so they can't be compared with the times above.

Building the module with `--lto full`, as the command line already was, made it 209 KB, from 219 KB (94 KB from 96 KB with gzip), and faster too. Formatting 3.9 MB of Markdown in Node.js 24 took 76 ms rather than 90 ms, the medians of 40 runs each, taken in turn in one session with Blood 0.0.25. That is the time inside `format` of the npm package, on the same kind of 4-core Xeon. The output was the same on 560 real files under five sets of options, and on about 535,000 random inputs. `--lto thin` gave the same size as no LTO.

Blood 0.0.26 made it 207 KB, from 209 KB (93 KB from 94 KB with gzip), with no change to the code. The speed stayed the same: the medians of 40 runs each, taken in turn in one session, were 81 ms with both versions for 4.0 MB inside `format` in Node.js 24, and 179 ms with 0.0.25 and 182 ms with 0.0.26 for the whole command line on 12.0 MB. The fastest runs were 165 ms and 164 ms. That was on a 4-core Xeon again, but in another session and with other text, so the times can't be compared with those above. The output was the same on 757 real files under five sets of options, and on about 648,000 random inputs.

The module is still built for size, with `--opt z`. `--opt 3`, with `-O3` for `wasm-opt`, was faster but much larger: 29 ms and 313 KB, against 38 ms and 219 KB, both without `--lto full`. Those are medians of 15 runs on 1.7 MB, in another session.

`wasm-opt` is told which WebAssembly features it may use. With all of them the module was 81 bytes smaller, but engines without WasmGC, such as Node.js 20, refused it.

## What didn't help

Kept, as it does no harm:

- Copying text between runs of spaces in pieces rather than byte by byte, in `collapse`.
- Turning the input and output into `str` without a copy, with `into_str`.

Taken out again:

- Reserving the output buffer up front.
- Checking for tabs and double spaces with SIMD, in `settled`. Most pieces of text are too short to gain from it.
- Reserving the tree and the text buffer by the density that real files have.
- Checking that text is ASCII with SIMD, in `width`, and padding table cells 32 bytes at a time.

## What is left

- **Profile-guided optimization** made step 4 about 7% faster (119 ms against 128 ms in the first table's conditions). It isn't part of the normal build, because the profile has to be collected again as the code changes.
- **Many files at once** could be formatted in parallel. `format` shares nothing between calls.
- **Within one file**, no function stands out in a profile any more.

## How it was checked

After each round, the output was compared with the Rust version's on 272 real files and tens of thousands of random ones, under several sets of options, with no difference where the Rust version gives an output. For step 5, the parser's events were compared with pulldown-cmark's too, apart from the empty cells mentioned above. Those files aren't in this repository. `markdown/format_tests.blood` holds bmd's own tests, with the output that the Rust version gives.

To profile, build with symbols and use a tool such as Callgrind:

```sh
blood build bmd_cli.main --release --symbols -o bin/bmd-symbols
valgrind --tool=callgrind bin/bmd-symbols < in.md > /dev/null
```
