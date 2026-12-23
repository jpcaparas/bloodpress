---
name: check-parity
description: Compare a Bloodpress instance with a reference site and extend the paired HTTP checks in parity/.
---

# Compare behavior

Use isolated local sites with equivalent content and canonical URLs. Use
the server on port 8081 as the reference and the candidate on 8080, or
set BP_REFERENCE and BP_CANDIDATE. The suite includes anonymous POSTs
that expect rejection. Use disposable copies when adding write tests.

Run `make parity`. Open `parity/PARITY.md` even on failure. Inspect the
scope of a row before drawing conclusions. A title match does not compare
theme markup. REST checks the decoded body and selected response headers.
Use BP_REPORT for a scratch report when comparing different data.

Add cases to `parity/cases.blood`. Include malformed and unauthorized
variants. Choose the narrowest meaningful check and describe its limits.
Change comparison logic in `parity/runner.blood` with a test that would
detect an actual mismatch. Run `blood test parity/` after dependencies
are available and rerun the pairs. Never hand-edit pass counts or branch
on test values in the server.
