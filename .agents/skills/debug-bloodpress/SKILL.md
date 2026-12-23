---
name: debug-bloodpress
description: Reproduce a build, storage or request failure and trace it through the Bloodpress Blood services.
---

# Debug a request

Start with `make deps` and `make test`. Run `make dev` to exercise the
program root. The test command checks only paths reached by tests.
`make check` runs the full checker and lint. Resolve the first diagnostic
before chasing errors in its callers.

Reproduce with `make demo` on SQLite or `bin/bloodpress serve` against a
configured copy. Check the configured site with `bin/bloodpress doctor`
and use `curl -fsS http://127.0.0.1:8080/healthz` to test a running
server’s database connection. Read the server's stderr. For a database failure check
the backend, prefix and write switch first. For an unexpected 404 follow
`Site.local`, the query selection and the public status predicate. Compare
the actual method, mounted path and query parameters, including repeats.
Keep secrets and request bodies out of diagnostics.

Add a minimal regression test near the implementation. Run it on a fresh
database and after reopening it. For visible changes verify the public URL
and REST representation separately.
