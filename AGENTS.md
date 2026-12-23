# Working on Bloodpress

Bloodpress is an independent CMS written in Blood. Its compatibility target is
WordPress 7.2, including sites that already have content, themes and plugins.
Read [STATUS.md](STATUS.md) for implemented features and known gaps. The
[architecture notes](docs/architecture.md) include work still to come.

## Start locally

Use Blood 0.0.19, Clang 16 or newer, Git and Make. From the repository root
run `make demo`. The first run downloads the locked Blood packages, builds
the development binary and creates a local journal in `data/demo.sqlite`.
Open http://127.0.0.1:8080/ and stop with Ctrl+C. Later runs keep your edits.
Set `BP_PORT` for a different port or `BP_DEMO_DB` for a separate file.
Sign in at `/wp-admin/` as `editor` with the password printed on creation.
Stop the server before using `bin/bloodpress demo-password` to reset it.
Keep the same `BP_DEMO_DB` setting for that command. The demo’s password
recovery form writes a local message in `data/demo-mail`. Treat these files
as secrets. Set `BP_MAIL_DIR` to choose a private outbox for another site.

Run `make site` to install an empty SQLite site. Choose an administrator
and title in the browser. This uses `data/site.sqlite` or BP_SQLITE.
Restart with the same command. The demo password reset applies only to
the sample journal.

For an existing database, use `make deps` and `make build`, then
`bin/bloodpress serve` with the settings in [STATUS.md](STATUS.md).
Use an isolated copy for development. The default connection is read-only.
Keep secrets in the environment, uploads and database files outside source
control. The server looks for `assets/` beside the executable, then one
directory above it, then in the working directory. Relative site paths
use the working directory.

To try installed code, use the [plugin](.agents/skills/write-plugin/SKILL.md)
or [classic theme](.agents/skills/write-theme/SKILL.md) walkthrough.
Use `bin/bloodpress --help` for available commands. Prefix site commands
with `--demo` to use demo settings. Install only trusted extensions.
The Plugins and Themes screens list local files and change the active set.
Activation checks public startup before saving the list. If a plugin fails on
the desk, open Plugins and choose **Deactivate without hooks** when offered.
Extensions run in the same process as the CMS. If one stops the site
from loading, set `BP_SKIP_PLUGINS=1` or `BP_SKIP_THEMES=1` while recovering.

For server setup, reverse proxies, Docker and restore checks, follow the
[deploy-site skill](.agents/skills/deploy-site/SKILL.md) and
[Ubuntu guide](docs/deploy.md). Run `bin/bloodpress doctor` with the
same configuration as the server. The listener defaults to loopback.
Use `/healthz` to check the database. Keep the environment file and the
Compose secrets directory private.

## Where to work

- `src/main.blood` wires the HTTP application and commands. `site.blood`
  resolves site settings and the request mount. `serving.blood` runs the
  HTTP worker pool. Keep request state local to the worker handling it.
  HTTP requests borrow one MariaDB connection at a time through `Sessions.Pool`
  in `mysql.blood`. CLI commands use `Sessions.Direct`.
  `src/pages.blood` handles the optional signed-out cache, expiry and write
  notifications. Database writes in both adapters must invalidate pages.
  Flush with `bin/bloodpress cache flush` after external changes.
  `listener.blood`, `visitor.blood` and `auth/attempts.blood` handle bind
  settings, trusted forwarding and the shared failed sign-in limit.
- `src/storage.blood` defines the database service. Its implementations live in
  `mysql.blood` and `sqlite.blood`. `schema.blood` and `demo.blood` create
  fresh sites through `install.blood`. The setup form is in `src/admin/installer.blood`.
- `src/posts.blood` owns shared post queries. `content.blood` handles block
  markup and excerpts. `public.blood` and `assets/folio.css` implement Folio.
- `src/query/` resolves search, date, taxonomy and author archives.
  `src/feeds/` uses those queries to serve RSS and Atom, including comments.
  `src/sitemaps.blood` builds robots policies and XML sitemap pages.
  The standalone embed card lives in `src/embeds.blood`. The oEmbed
  provider and editor proxy live in `src/rest/oembed.blood`.
- `src/xml/` reads XML and serves a subset of XML-RPC. Only advertise
  implemented methods, and check permissions for each call in a multicall.
- `src/auth/` handles passwords, capabilities, cookies, sessions and account
  changes. Application passwords are separate credentials for API clients.
  Issue and revoke them on the user profile. Keep the development server local.
- `src/php/` owns the PHP lexer, parser, evaluator, callable dispatch, hooks,
  output buffers and serialization. `src/extensions/` connects that interpreter
  to the CMS. Settings fields and signed submissions live in `settings_form.blood`.
  The registration tables live in `registry.blood`, shortcode handling in
  `shortcodes.blood` and desk hooks and menus in `admin.blood` and
  `admin_menu.blood`. Dashboard widgets and plugin tables use
  `meta_boxes.blood` and `list_table.blood`. The editor for registered collections
  lives in `src/admin/collection_editor.blood`. Post hooks and cache invalidation
  live in `post_write.blood` and `post_delete.blood`. Update `src/php/introspection.blood` when adding a native function.
  Keep interpreter state scoped to a single request or CLI invocation.
  Only compiled instructions and source metadata travel between workers
  through the program pool in `src/php/compiled.blood`.
- `src/extensions/http.blood` handles extension HTTP requests. Same-site
  requests run locally. To allow remote calls set `BP_HTTP_ORIGINS` to a
  comma-separated list of trusted origins, including scheme and port.
  Keep it empty for offline tests and use the `pre_http_request` filter
  to supply responses. Standalone PHP tests use the offline transport.
- `src/doctor.blood` checks the site. `mail.blood` prepares private mail,
  and `smtp.blood` sends it to a configured relay. Keep tests offline.
- `src/cron.blood` stores scheduled actions, including future publication.
  `src/cron_runner.blood` claims due jobs in a transaction before calling
  extensions. Use `cron event list` to inspect pending work on a site.
  Set `BP_WEB_CRON=0` when the system timer handles publication.
- `src/content/` contains transactional post, revision and comment writes.
  Public forms, the desk and REST share the same persisted records.
- `src/media/` parses uploads, checks types, creates image sizes and maps
  files to attachment records. A writable site stores new files in
  `uploads` below `BP_CONTENT`. Use an isolated directory for write tests.
- `src/rest/` holds route definitions, input validation and resource handlers.
  Check permissions on every action. The registry alone only advertises a route.
  Keep the arguments and properties in `src/rest/schema/` consistent with
  discovery, `OPTIONS` and the handler. Compare all three separately.
  See the [route guide](.agents/skills/add-rest-route/SKILL.md) for a plugin
  endpoint and the native dispatch checklist. `batch.blood` validates all
  items before dispatch. Opt in with `allow_batch` only on routes that can
  safely run more than once in a request and validate each item separately.
- `src/admin/` serves the desk using `assets/desk.css` and `assets/desk.js`.
  Small forms use the authenticated REST helper in `desk.js`.
  The editor keeps its block codec in `assets/block-codec.js` and its controls
  in `assets/editor.js`. Signed PHP edit forms use `src/admin/panels.blood`
  and `src/admin/collection_editor.blood`. The image dialog lives in
  `assets/media-picker.js`.
  Extension scripts use the original adapters in `assets/extension-dom.js`,
  `assets/element.js`, `assets/component-api.js` and `assets/extension-api.js`.
  Open the local test pages in `parity/browser/` to check those in a browser.
  PHP filters can select `assets/classic-editor.js` for a visual and HTML
  editor. The logo, marks and tab icon live under `assets/brand/`.
- `parity/` is an independent Blood package. Keep its HTTP client, cases and
  comparison logic out of the server package. `parity/PARITY.md` is run output.
- `package.blood`, `workspace.blood` and `package.lock` describe dependencies.
  Document library fixes in `docs/blood-notes.md`.

## Test and compare

Run `make test` for the Blood suite. Use `make dev` while iterating and
`make check` plus `make build` before shipping. Tests exercise only the
definitions they reach. Start the built program and check the affected paths.

For `make parity` run two independent local servers with equivalent data.
The default reference listens on 8081 and the candidate on 8080. Configure
`BP_REFERENCE` and `BP_CANDIDATE` for other origins. Read the comparison scope
for each row. A transport match says nothing about a response body. Record
failures, extend coverage alongside features, and never add fixture-specific
branches to the CMS. Keep the report reproducible from its runner.

## Conventions

Write server code in Blood and original browser code in JavaScript or Blood.
Use the Blood packages and explicit services for host effects. Bind user data,
validate dynamic identifiers, escape for the output context and check both
database backends. Respect the site's table prefix, serialized values and
stored GUIDs. Preserve user data on restart. Keep changes small and test them
against a clean checkout. Keep this guide, the repository skills and STATUS.md
in sync with user-visible changes.

Use public documentation and observed behavior for compatibility. Keep the
implementation, design and user-facing copy independent. Never import another
CMS's source, admin styles or artwork. Development builds have incomplete
authentication, APIs and extension support. Keep them on loopback.
