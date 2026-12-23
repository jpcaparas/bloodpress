# Bloodpress status

## Run

With Blood 0.0.19, Clang 16+, Git and Make installed, `make demo` starts a
local SQLite journal at http://127.0.0.1:8080/. The initial seed includes
three posts, two pages, a comment and a draft. Restarting preserves changes.
`BP_DEMO_DB` selects another demo file. The default is `data/demo.sqlite`.

Sign in to [the desk](http://127.0.0.1:8080/wp-admin/) as `editor`.
A fresh demo prints its random password once. To replace it, stop the demo
and run `bin/bloodpress demo-password` with the same `BP_DEMO_DB` setting.
Restart with `make demo`. This invalidates existing editor sessions.

For an existing site configure the environment first, then run

```sh
make deps
make build
bin/bloodpress serve
```

| Variable | Meaning and default |
|---|---|
| BP_SQLITE | Existing SQLite file. Empty selects MySQL protocol. |
| BP_DB_HOST, BP_DB_PORT | Database IP address and port, 127.0.0.1 and 3306 |
| BP_DB_NAME, BP_DB_USER | Database name and username, both wp |
| BP_DB_PASSWORD | Database password from the environment |
| BP_TABLE_PREFIX | Table prefix, wp_ |
| BP_PORT | Loopback listener, 8080 |
| BP_URL | Override canonical site and home URLs in memory for preview |
| BP_WRITE | Set to 1 for a writable copy. Existing sites default to read-only, which prevents login. |
| BP_DEMO_PASSWORD | Optional initial or reset password. Restarting preserves the stored hash. |
| BP_SESSION_SECRET | Private random value of 32+ bytes for persistent cookie signing. Defaults to a new key per process. |
| BP_CONTENT | Extension and upload directory, wp-content for existing sites or data/demo-content in the demo |

To share WordPress signatures configure both `BP_<SCHEME>_KEY` and
`BP_<SCHEME>_SALT` per scheme (AUTH, SECURE_AUTH, LOGGED_IN, NONCE).
Keep secret values out of source control. Cross-installation cookie reuse
is still unverified.

## Working

- The same post queries run on SQLite and MariaDB. The latter uses native
  password authentication over local TCP. Keep it on a trusted host.
- Login by username or email works on writable SQLite and MariaDB copies.
  The desk shows live counts, recent edits, post and page lists, status filters
  and search. Logout revokes the stored session. REST cookie requests use
  `X-WP-Nonce`. Other login methods and account recovery are pending.
- REST posts, pages, navigation, comments, users, terms and search support public reads, field selection, filtering,
  paging, headers and common input errors. Basic embedding works. Posts and
  pages have authenticated create, edit, trash, restore and permanent deletion,
  revisions, autosaves and edit-context fields. Schema discovery, validation
  and authenticated responses still have gaps. The route registry
  advertises methods separately from which handlers are complete.
- The block editor saves drafts and publishes posts and pages through REST.
  It edits paragraphs, headings, quotes, simple lists, images by URL, code,
  dividers and HTML. Source view preserves unfamiliar blocks for manual
  editing. Simple formatting, ordering, version loading, status, excerpt and
  taxonomy selection are available. Scheduled publication still needs cron.
- Site settings, published posts and pages, simple search, dated permalinks,
  ID redirects, basic nested blocks and excerpts render through Folio.
- `make test` includes a SQLite restart and read-only test. `make parity`
  compares a running candidate with a separate reference on port 8081.
  `BP_REFERENCE` and `BP_CANDIDATE` override the origins. The
  [report](parity/PARITY.md) identifies differences and check scopes.
  Exit status 1 means at least one comparison failed.

## Next

Interpreted PHP plugins and themes, more admin screens, REST resources,
authenticated mutations, validation and schema parity. Public rewrites, block rendering,
feeds, XML-RPC, imports, multisite and site operations remain incomplete.
Use local development data. The toolchain's crypto and TLS are pre-alpha.
