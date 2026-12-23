# Request and extension boundaries

A site is an existing set of tables plus a content directory. Installation,
import and migration are explicit operations. Opening an existing site must
never initialize, update or rewrite its tables. The site URL can be overridden
in memory for a local preview. Do not change GUIDs during a preview.

## One request

1. The HTTP adapter or CLI supplies a request, a clock, configuration and a
   database session. Both MariaDB and SQLite implement the same Blood service.
   Scope transactions and generated IDs to that session. Resolve table prefixes
   before looking up site options. Bind data separately from identifiers.
2. A request owns its PHP globals, output buffers, hook lists, runtime objects,
   query state and user. Never reuse mutable plugin state across requests.
   Storage retains serialized bytes. The PHP codec interprets option and meta
   values at the API boundary, including ordered arrays and integer keys.
3. The extension loader reads the active plugin list and theme functions
   from the selected site's content directory. A Blood lexer and parser compile
   source into executable nodes. Functions and closures keep code references.
   Calls resolve against the user function table and a registry of builtins.
   PHP code never needs a separate PHP process. Native callbacks and interpreted
   callbacks use the same hook dispatch, ordered by priority then registration.
   Track nesting, callback identity and accepted arguments during dispatch.
4. The router maps rewrites and query vars to a query. Access rules belong in
   the query and mutation services so a REST representation, theme loop, feed,
   CLI command and admin screen can agree about the same objects. Template
   selection uses the query and active theme. A classic template runs through
   the interpreter, a block template through the block parser and renderers.
   Both can cross the hook boundary. Escape at the final output context.
5. The request ends by running shutdown hooks, finishing or rolling back
   pending work, closing the session and dropping all VM state.

This is the target design. The implementation inventory lives in STATUS.md.
A feature belongs in the parity report only after both servers have been
queried. Generated route inventories measure coverage separately from status,
body, headers, permission checks and write behavior.

## Trust and data

Keep credentials outside the checkout. Default to a loopback listener. Test
destructive operations on disposable sites and check persisted results through
a second reader. Limit input sizes, parser recursion and interpreter work.
A missing language feature should yield a diagnostic with source location.
Do not execute stored serialized objects during a normal option read. Treat
installed plugin and theme code as trusted site code. The interpreter is not
intended to provide a security boundary for hostile plugins.
