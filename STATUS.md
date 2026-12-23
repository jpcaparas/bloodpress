# Bloodpress status

Bootstrapping on Blood 0.0.19 and Clang 16+. The extension and request
boundaries are documented. Dependencies are locked. Next up are the first
database-backed HTTP request and side-by-side parity checks. No compatibility
claims yet.

The intended local workflow with Blood on PATH is

```sh
make deps
make build
bin/bloodpress serve
```

Runtime configuration and the server are in progress.
