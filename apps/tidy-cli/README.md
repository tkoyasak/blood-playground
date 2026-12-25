# tidy-cli

The command line of [`pkg/tidy`](../../pkg/tidy). Run these at the root of the repository:

```sh
mkdir -p bin
blood build tidy_cli.main --release --lto full -o bin/tidy

bin/tidy < in.md > out.md
bin/tidy up README.md               # rewrite files in place
bin/tidy check README.md            # list files that aren't formatted, and exit with 1 if there are any
bin/tidy wrap=always width=60 < in.md
bin/tidy --help                     # list the options
```

It doesn't read `tidy.json` or walk folders yet.
