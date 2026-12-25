# Performance

What was done to make the port fast, in the order it was done, with what didn't help. None of it changes the output.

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

### WebAssembly size

Few entities stand for two characters, but each had a 4-byte slot for the second one, nearly always zero. Those few are now in a list of their own, and the first characters fit in two bytes. With the smaller nodes, the module went from 259 KB to 255 KB.

## What didn't help

Kept, as it does no harm:

- Copying text between runs of spaces in pieces rather than byte by byte, in `collapse`.
- Copying a code span whole when it holds no line break or backslash.
- Turning the input and output into `str` without a copy, with `into_str`.

Taken out again:

- Reserving the output buffer up front.
- Checking for tabs and double spaces with SIMD, in `settled`. Most pieces of text are too short to gain from it.

## What is left

- **Profile-guided optimization** made it about 7% faster (119 ms against 128 ms in the table's conditions). It isn't part of the normal build, because the profile has to be collected again as the code changes.
- **Many files at once** could be formatted in parallel. `format` shares nothing between calls.
- **Within one file**, no function stands out in a profile any more.

## How it was checked

After each round, the output was compared with the Rust version's on 272 real files and tens of thousands of random ones, under several sets of options, with no difference. Those files aren't in this repository. `markdown/format_tests.blood` holds tidy's own tests, with the output that the Rust version gives.

To profile, build with symbols and use a tool such as Callgrind:

```sh
blood build tidy_cli.main --release --symbols -o bin/tidy-symbols
valgrind --tool=callgrind bin/tidy-symbols < in.md > /dev/null
```
