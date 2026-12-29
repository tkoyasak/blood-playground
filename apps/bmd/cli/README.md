# bmd-cli

The command line of [`pkg/bmd`](../../../pkg/bmd). Run these at the root of the repository:

```sh
mkdir -p bin
blood build bmd_cli.main --release --lto full -o bin/bmd

bin/bmd < in.md > out.md
bin/bmd up README.md               # rewrite files in place
bin/bmd check README.md            # list files that aren't formatted, and exit with 1 if there are any
bin/bmd wrap=always width=60 < in.md
bin/bmd --help                     # list the options
```

It doesn't read a configuration file or walk folders yet.
