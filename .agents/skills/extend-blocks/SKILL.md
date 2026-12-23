---
name: extend-blocks
description: Implement a native block renderer and check preservation of nested content and markup in Bloodpress.
---

# Extend block rendering

Begin in `src/content.blood`. The parser owns block names, attributes,
children and every unwrapped string between comment delimiters. Keep
parsing independent of output. A static block should preserve saved HTML.
See the page-list branches in `src/blocks.blood` for a database-backed
example. Give a dynamic block its own renderer and decode only the attributes it
understands. Escape text, attributes and URLs for their output contexts.

Add Blood tests for nested markup, an empty or self-closing block,
unexpected attributes and malformed delimiters. Run `make test` and
`make dev`. Check the same content on the public site and in its REST
representation. Preserve unknown blocks so later extensions can handle them.
