# fwdcheck-cli

TCP port forward checker. It connects to a local forward, measures round-trip time, and reports the result.

```sh
node --experimental-strip-types src/cli.ts localhost:5432 --timeout 2
```

```text
localhost:5432 ok rtt=1.42ms
```

Export a CSV row with `--csv results.csv`, or use `--json` for a machine-readable result.

Run tests with `node --experimental-strip-types --test tests/*.test.ts`.
