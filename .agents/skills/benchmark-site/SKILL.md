---
name: benchmark-site
description: Measure local request throughput and latency with repeatable Bloodpress and reference workloads.
---

# Measure serving performance

Use a quiet machine, equivalent content and the same path, connection count
and run length. Use `make deps` and `make build`, then `bin/bloodpress serve`
for the release build. Record the commit, database backend, row counts, cache
state and whether the client can reuse connections. A development build
from `make demo` is appropriate for a smoke test.

Open the page and verify the expected status and body first. With wrk
installed, run `wrk -t1 -c4 -d3s http://127.0.0.1:8080/` for a quick check.
Repeat after warming both servers. Reject runs with transport failures or
unexpected statuses. Record latency, requests per second and response size.
Test archives, individual posts and JSON separately before generalizing.
Do not load-test remote or production sites.
