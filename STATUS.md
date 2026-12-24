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

For an empty SQLite site run `make site`. It starts the browser installer
at `/wp-admin/install.php` with writes enabled. It uses `data/site.sqlite`
unless BP_SQLITE is set. Pick a title, username, email and password.
The site starts with one administrator, a default category and no posts.
By default it asks crawlers to skip indexing. This preference does not
restrict access. Restart with `make site`.

The executable can run from another directory with its own data and
content. Keep the bundled `assets/` beside the binary or one level above
it, as in a repository build.

For an existing site configure the environment first, then run

```sh
make deps
make build
bin/bloodpress serve
```

| Variable | Meaning and default |
|---|---|
| BP_SQLITE | Existing SQLite file. Empty selects MySQL protocol. |
| BP_DB_HOST, BP_DB_PORT | Database IP or hostname and port, 127.0.0.1 and 3306. Hostnames resolve at startup. |
| BP_DB_NAME, BP_DB_USER | Database name and username, both wp |
| BP_DB_PASSWORD | Database password from the environment |
| BP_TABLE_PREFIX | Table prefix, wp_ |
| BP_HOST, BP_PORT | IPv4 listener, 127.0.0.1 and 8080. A non-loopback writable site requires BP_SESSION_SECRET. |
| BP_TRUSTED_PROXY | One adjacent proxy IPv4 address, unset by default. Only that socket peer can supply X-Forwarded-For and X-Forwarded-Proto. |
| BP_MAX_REQUEST_BYTES | Body limit in bytes, 8519680. Uploads also have their own 8 MiB limit. |
| BP_REQUEST_TIMEOUT, BP_DRAIN_TIMEOUT | HTTP read/write and shutdown grace periods in seconds, both 30. These do not preempt a running PHP callback. |
| BP_LOGIN_ATTEMPTS, BP_LOGIN_WINDOW | Five failed or outstanding sign-ins per address per 300 seconds, shared by the workers in this process. |
| BP_ENVIRONMENT_TYPE | Extension environment. Defaults to local. The Ubuntu example uses staging. |
| BP_WEB_CRON | Set to 0 to keep requests and wp-cron.php from running scheduled jobs. CLI runs still work. |
| BP_PAGE_CACHE | Set to 1 to share public pages between signed-out visitors. Defaults to 0. Restart after changing it. |
| BP_PAGE_CACHE_TTL | Maximum page lifetime in seconds, 1 to 3600. Defaults to 60. |
| BP_PHP_CACHE | Reuse compiled PHP files across web requests. Defaults to 1. Set to 0 and restart to measure parsing on every request. |
| BP_WORKERS | HTTP workers for MariaDB. Defaults to `auto` for the available CPU count up to the runtime limit. Set to 1 to run inline. SQLite always runs inline. |
| BP_URL | Override canonical site and home URLs in memory for preview |
| BP_WRITE | Set to 1 for a writable copy. Existing sites default to read-only, which prevents login. |
| BP_DEMO_PASSWORD | Optional initial or reset password. Restarting preserves the stored hash. |
| BP_SESSION_SECRET | Private random value of 32+ bytes for persistent cookie signing. Defaults to a new key per process. |
| BP_APPLICATION_PASSWORDS | Set to 1 to enable client credentials on loopback HTTP. The demo enables them by default. HTTPS site URLs enable them automatically. |
| BP_MAIL_DIR | Local outbox, data/mail or data/demo-mail on the demo. An explicit empty value disables the outbox. |
| BP_SMTP_HOST, BP_SMTP_PORT, BP_MAIL_FROM | Opt into a trusted loopback or private IPv4 relay. Default port 25. Supply a single sender address. No SMTP authentication or TLS. |
| BP_ADMIN_PASSWORD | Optional initial password for the offline site creation command. By default it prints a random password once. |
| BP_HTTP_ORIGINS | Optional comma-separated HTTP or HTTPS origins allowed for server-side extension requests. Empty allows only this site. |
| BP_CONTENT | Extension and upload directory, wp-content for existing sites or data/demo-content in the demo |
| BP_SKIP_PLUGINS | Set to 1 to skip startup of installed plugins, including mu-plugins. |
| BP_SKIP_THEMES | Set to 1 to skip installed theme code and fall back to Folio. |

### Guest page cache

Use `BP_PAGE_CACHE=1 bin/bloodpress demo` to try it. Request the same URL
twice without cookies, for example with `curl -i http://127.0.0.1:8080/`.
Look for `X-Bloodpress-Cache`. A `MISS` stores the completed page, a `HIT`
serves it from memory and `BYPASS` skips the cache. With caching off the
header is absent. A hit runs neither PHP nor database queries.

Eligible requests are plain GETs for public HTML and selected REST lists
and individual resources under `wp/v2`. Cookies, credentials, nonces, query
strings, conditional requests, private responses and responses setting
cookies bypass the cache. Leave it off if an extension varies guest output
by visitor address, device or language without sending a private cache
policy. PHP can define `DONOTCACHEPAGE` to opt out. The process keeps up to
2,048 entries, 64 MiB in total and 1 MiB per response. Expiry respects
the next scheduled publication or registered callback when web cron runs on
a writable site. Jobs with no handler stay in the queue without shortening
the cache lifetime.

Bloodpress database writes invalidate all pages. The web process and CLI
must share a writable marker location. SQLite uses `.pages` appended to the
database filename. MariaDB uses `.bloodpress-epoch` in the content directory
or the working directory if the content directory does not exist. After
changing files or writing directly to the database, run `bin/bloodpress cache
flush` with the same settings, or `bin/bloodpress --demo cache flush` on the
demo. A restart also empties memory.

### Site setup and checks

For a fresh MariaDB install configure an existing database with an unused
table prefix and set BP_WRITE to 1. Replace `serve` in the last command
with `install`. The browser uses BP_URL or the local listener URL.
Setup stops on a partial table set. MariaDB commits schema changes
separately, so inspect the database if installation is interrupted.

Use `bin/bloodpress doctor` to check a configured site, or
`bin/bloodpress --demo doctor` for the demo. On writable sites it probes
upload and outbox access and tries a zero-row database update. GET or HEAD
`/healthz` reads the site address from the database. It returns 503 when
the database or site is unavailable. SIGTERM and Ctrl+C start a graceful
shutdown. Extension and database failures use generic public responses.

Use a secret's `_FILE` companion instead of its value, for example
`BP_DB_PASSWORD_FILE`. This also works for the session secret, demo and
initial administrator passwords and signing keys and salts. Use one line
in each private file.

To share WordPress signatures configure both `BP_<SCHEME>_KEY` and
`BP_<SCHEME>_SALT` per scheme (AUTH, SECURE_AUTH, LOGGED_IN, NONCE).
Keep secret values out of source control. Cross-installation cookie reuse
is still unverified.

## Working

- A new site can also be created offline with `bin/bloodpress site create USER EMAIL "Site title"`.
  This needs BP_WRITE=1, BP_URL and an unused table prefix.
- The same post queries run on SQLite and MariaDB. The latter uses native
  password authentication over local TCP. Keep it on a trusted host.
  HTTP workers share a bounded pool of MariaDB connections. Each checkout
  resets session state. Failed and uncommitted connections close on return.
- Login by username or email works on writable SQLite and MariaDB copies.
  The desk shows live counts, recent edits, post and page lists, status filters
  and search. Logout revokes the stored session. REST cookie requests use
  `X-WP-Nonce`. External sign-in services are pending.
- A configured outbox enables password recovery and opt-in registration
  under Settings → General. By default Bloodpress saves local `.eml` files.
  Open the message to follow the link. Configuring a relay replaces the
  outbox, including for plugin mail. For local delivery keep
  the directory private, outside the web root, with mode 0700. Bloodpress
  can create it when its parent exists. Recovery links expire in 24 hours,
  and completing a reset signs the user out on all devices.
- The desk and REST manage users, profiles, roles, category hierarchies, tags
  and core settings. Account deletion can reassign authored content. Email
  changes take effect directly. The settings screens cover a subset of options.
- Application passwords work with REST Basic authentication and XML-RPC.
  Create and revoke them in a profile, request approval through
  `/wp-admin/authorize-application.php` or use the REST resource. Client
  redirects require HTTPS. Manual approval and revocation have been tested
  locally. Delivery to external clients and custom URL schemes are untested.
- REST posts, pages, navigation, comments, users, terms and search support public reads, field selection, filtering,
  paging, headers and common input errors. Basic embedding works. Posts and
  pages have authenticated create, edit, trash, restore and permanent deletion,
  revisions, autosaves and edit-context fields. The two discovery indexes
  match the reference for 135 route definitions. The runner compares 86
  individual `OPTIONS` responses, including nested properties and headers.
  A matching schema does not certify the handler. Validation, writes and
  authenticated responses still have gaps.
- Administrators can read and change an existing global style record and
  read its revisions. Theme defaults, variations and the site editor are
  separate work.
- `POST /wp-json/batch/v1` accepts up to 25 POST, PATCH, PUT or DELETE
  requests. Routes must opt in. Each item keeps the outer identity and
  checks its own permissions. `require-all-validate` stops before dispatch
  on a route or input error. A later permission or storage error can still
  leave earlier writes in place. Checks include creating, publishing,
  editing and deleting a post as an administrator, plus PHP endpoints.
- Public posts and pages advertise JSON and XML oEmbed data and a
  responsive embed document. The public provider serves local content.
  Editors can discover remote JSON providers when both the site and the
  provider are listed in `BP_HTTP_ORIGINS`. No remote origin is enabled
  by default. Provider-specific adapters and a persistent proxy cache
  are pending. The comparison projects metadata because each iframe
  carries a new message ID. Chromium checked a cross-origin card on
  loopback, including resize and navigation to the original post.
- Visitors can submit comments on open posts. The Comments desk supports
  search, status filters, approval, editing, replies, spam, trash and permanent
  deletion. REST includes permission checks and edit-context fields. Comment
  paging inside PHP themes, notifications and spam filtering are incomplete.
- The Plugins and Themes desk screens search local directories and
  switch active extensions. REST lists both catalogs and changes plugin
  status. Downloading, updating and removing packages are pending.
- Media supports raw and multipart uploads, search, file details, edits,
  generated image sizes and permanent deletion. The editor can upload or
  select an image for a block or featured image. Folio displays both.
  The upload limit is 8 MiB. PNG, JPEG, GIF and WebP get decoded in Blood.
  Metadata extraction, video processing and the full image editor are
  incomplete. Rotations, crops and flips create a copy. Permanent deletion
  unlinks locally managed files and keeps imported files on disk.
- The block editor saves drafts and publishes posts and pages through REST.
  It edits paragraphs, headings, quotes, simple lists, images, code,
  dividers and HTML. Source view preserves unfamiliar blocks for manual
  editing. Simple formatting, ordering, version loading, status, excerpt and
  taxonomy selection are available.
- On writable sites, scheduled posts publish when a public page request or
  `/wp-cron.php` runs due jobs. The scheduler stores single and recurring
  plugin actions in the serialized cron option. Check the queue with
  `bin/bloodpress --demo cron event list` or run it with
  `bin/bloodpress --demo cron event run --due-now`. Omit `--demo` for
  another site. There is no background worker. A pass takes up to 256
  tasks, leaves unregistered hooks pending and runs callbacks synchronously.
  A callback failure after a claim can lose a single event.
- The editor respects PHP editor selection filters. Classic mode shares the
  draft, publishing, history and media tools. It supports visual editing of
  simple markup and keeps complex entries in HTML view. The Writing screen
  and other settings groups render extension fields and use signed forms.
- Site settings, published posts and pages, simple search, dated permalinks,
  category, tag, author and date archives, ID redirects, basic nested
  blocks and excerpts render through Folio.
- Feed readers can follow `/feed/`, `/comments/feed/`, individual threads,
  searches and archives with pretty links. Plain links use `?feed=rss2`
  or `?feed=comments-rss2`. RSS 2, Atom, RDF and RSS 0.92 use live data,
  moderation, excerpt settings and HTTP validators. The PHP hooks cover
  feed links, headers and items. Enclosures and all custom feed formats
  are still incomplete.
- `/robots.txt` and `/wp-sitemap.xml` use site visibility and the configured
  URL. Sitemaps include posts, pages, authors and tags and categories with
  entries. Plain sites can request `?robots=1` and `?sitemap=index`.
- The XML-RPC endpoint handles discovery, demo calls, bounded multicalls,
  site and user reads, including authenticated profiles. Use
  `system.listMethods` to inspect the current subset. Binary uploads,
  post and comment operations are pending.
- `make test` includes a SQLite restart and read-only test. `make parity`
  compares a running candidate with a separate reference on port 8081.
  `BP_REFERENCE` and `BP_CANDIDATE` override the origins. The
  [report](parity/PARITY.md) identifies differences and check scopes.
  Exit status 1 means at least one comparison failed. The checked-in run
  passed 530 of 530 requests against a WordPress copy at the origin root.
  Both servers read the same database. Forward unknown paths to the front
  controller, including `.txt`, `.xml` and `/wp-json/oembed/1.0/`. A second
  run against the original subdirectory install passed 521 of 530. Its
  development server returned static 404s on eight dotted paths, and
  `?robots=1` redirected. Both SQLite and MariaDB served the two main
  feeds, robots policy and sitemap index with HTTP 200.

## Local performance checks

Optimized builds on one four-core host, with the Bloodpress page cache
off. The ten-plugin site used the same SQLite journal for both builds,
web cron off, and a single persistent HTTP connection. WP Super Cache
was installed with its page serving disabled. We discarded the first
request for each URL. These are short-run medians in milliseconds, with
three repeats at `bf6843c` and five at `b3bca46`. Other build work overlapped
the second sample, so use these numbers as a guide.

| Ten plugins | Before PHP changes | Compiled files and indexed reads |
| --- | ---: | ---: |
| Home | 1,271 | 247 |
| Login | 1,172 | 191 |
| REST posts | 1,887 | 520 |
| Signed dashboard | 2,314 | 636 |

A separate 1,001-post MariaDB copy used the same URLs and no active
plugins. From `33ad553` to `b3bca46`, home medians went from 34.0 to 24.3 ms
on BlankSlate (35 repeats) and from 4.7 to 3.7 ms on Folio without PHP
(50 repeats). The latter difference is small enough to be sensitive to
machine load.

On the pooled-connection build `33ad553` with Folio and eight concurrent
requests, four workers served 698 REST post lists per second versus
181 with one worker. Home served 1,013 versus 230. Each wrk sample used
one client thread, a three-second warmup and a four-second measurement.
No socket errors or unexpected statuses were reported.

## PHP and extensions

The Blood interpreter executes PHP directly. It handles mixed templates,
functions, closures, classes, SPL autoloading, hooks, options, theme setup
and the main loop. Plugins can register settings and enqueue block assets.
Extensions can register shortcodes with attribute filters, post types,
taxonomies and statuses. Storage and query support for these types is partial.
The desk fires screen, enqueue, head, notice and footer actions. Unmodified
Hello Dolly 1.7.2 displayed a changing notice with its own styling.
Post and page lists apply row action filters. Duplicate Post 4.7 used
its signed Clone link to copy a published entry to a new draft on SQLite,
including terms and metadata. Omitting the nonce rejected the request.
PHP inserts and updates share the post store and dispatch save hooks.
Plugin AJAX callbacks have separate signed-in and public actions. The
Regenerate Thumbnails 3.1.6 REST callback and bulk screen rebuilt a
deleted PNG size. PHP image editor methods and bulk options are partial.
Custom field registration, the request-local object cache and secondary
`WP_Query` loops share the site's post and metadata stores. Advanced Custom
Fields 6.8.13.1 saved local group values on SQLite and updated them through
the native REST posts endpoint. Additional REST fields support read and
update callbacks on core resources. The browser saved two groups through
the collection editor, then stored both fields on a post. The main editor
uses a signed form for plugin panels. Query filters can narrow secondary
post selects, including lookups by the key of a particular field.
PHP handles error callbacks, shutdown actions and output filtering.
Reflection can locate PHP functions, closures, classes and inherited methods,
inspect user-defined parameters and invoke callbacks. Native function
parameter metadata and return types are incomplete.
The memory counters report Linux process RSS and the high-water mark.
The PHP environment is per request and does not inherit server secrets.
Workers borrow compiled instructions from a shared pool of up to four idle
programs. A busy worker can compile its own copy. Each first include in a
request checks the normalized path, size, modification and change timestamps
and inode. A changed file is recompiled and the old program retired.
Globals, statics, objects, hooks and the include-once list start fresh.
Autoloaded database options are read per request.
All ten extensions in the plugin checks activated and started on SQLite
from the CLI and the Plugins screen. All forty public home, overview,
Plugins and Posts checks returned 200. Yoast’s eleven local menu
destinations opened. Its production-mode setup wizard finished SEO and link
indexing on SQLite. Editing a post refreshed its public metadata. The post
editor opens with Yoast active, but its analysis and block controls still
need JavaScript APIs.
Two links returned outbound redirects. The browser
rejected a certificate on the vendor site. See the
[workflow checks](docs/plugin-compatibility.md) for the scope of each result.
The browser implements subsets of the DOM, component, state and translation
interfaces. ACF Settings saved and restored a switch and a text field. The PHP rewrite service supports custom
rules, tags, endpoints and query filters. Native permalink handling and
generated rules do not yet cover every WordPress rewrite.
Akismet's setup page and widget rendered correctly. Public comment forms and
REST writes dispatch moderation filters, store comment metadata and notify
plugins of status changes. Akismet classified two comments using local HTTP
responses on both databases. The real external service is untested. The widget
factory supports numbered sidebar settings and PHP rendering callbacks.
The desk supports registered collection links, meta boxes, dashboard
widgets and suggested privacy policy content. PHP can include supported
libraries under `wp-admin/includes` and `wp-includes` through native services.
In Contact Form 7, a browser check changed the default form's title and
success message. Both survived a reload with all ten plugins active.
The check also duplicated the form and deleted the copy. The original
shortcode still displayed the renamed form. Visitors saw field errors for
invalid input and the saved message after a successful submission. These
checks used the private local outbox. A separate SMTP test delivered messages
to a local test relay. Contact form spam checking remains untested.
The form list showed the saved form and its row actions. The dashboard
used locally saved metadata, with links for uncached remote news.
Extension HTTP calls support request and response filters, redirects,
response headers, cookies, bounded bodies and local file downloads. Each
external origin needs explicit permission. Local requests run in a fresh
interpreter without waiting on the listener. Nonblocking calls still wait.
Query Monitor opened its database panel on signed desk and home views on
both backends. Enabling `SAVEQUERIES` records statement timings and SQL
templates for the current request. Bound values stay out of these records. PHP JSON supports flags and serialization callbacks.
Multibyte strings support Unicode, ASCII, Latin-1 and Windows-1252.
Redirection 5.10.1 installed its tables on SQLite through its REST API.
A visitor following a rule added through the desk received the expected
301. The setup wizard completed and its table showed the saved rule and
one hit after reload.
WP Super Cache activated and started on a fresh SQLite demo. Its seven
settings tabs opened. Guest requests reused an HTML page from the plugin’s
cache. A signed-in request bypassed it. Compression helpers support gzip,
zlib and raw DEFLATE. Compressed HTTP output remains unverified.
The runtime also handles PHP value export, readable array output, references returned from functions and methods,
anonymous classes, trait methods, object cloning,
simple generators, PCRE matching, input filters, array callbacks, byte
strings, URL and form parsing, file streams and local writes under the
content directory on writable sites. `WP_CLI` is undefined.
The PHP path `ABSPATH . 'wp-config.php'` refers to a separate
`.bloodpress-config` document under `BP_CONTENT`. Plugins can update
literal settings in this document, including `WP_CACHE` to load
`advanced-cache.php` before normal plugins. The operator’s configuration
file and database credentials stay outside that document. Setting
`BP_SKIP_PLUGINS=1` also bypasses the drop-in.
The [plugin checks](docs/plugin-compatibility.md) separate syntax coverage,
activation, subsequent startup and tests of plugin features.
Use `bin/bloodpress php-lint FILE` to parse, `bin/bloodpress php-run FILE`
for a standalone script or `bin/bloodpress --demo eval-file FILE` to run
a trusted script after site startup. `bin/bloodpress --demo plugin list`
and `bin/bloodpress --demo theme list` show installed files. Omit `--demo`
for a configured site. Stop the development server before CLI writes to SQLite.

[Write a plugin](.agents/skills/write-plugin/SKILL.md) and
[write a theme](.agents/skills/write-theme/SKILL.md) are runnable examples.
The interpreter has executed unmodified Classic Widgets 0.3 and Disable
Emojis 1.9.3 together. Filter checks covered the widget editor preference,
editor plugins and resource hints. BlankSlate 2026 rendered a home page,
single post, page, search and 404 on SQLite and MariaDB with both plugins
enabled. The browser check included a comment submitted through the theme.
Classic Editor 1.7.0 ran unmodified on SQLite. The browser check changed
the default editor both ways, published an entry with an uploaded image,
reopened it and opened a block document without losing its source.
These checks cover specific paths. PHP syntax, standard functions, CMS
callbacks, bundled script dependencies and template selection are partial.
[Plugin REST routes](.agents/skills/add-rest-route/SKILL.md) support named
captures, method groups, permission callbacks, basic validation, custom
responses, errors and namespace discovery.
Activation runs a clean public startup through `wp_loaded` before saving
the plugin list. This catches failures during initialization. It cannot undo
all side effects of activation hooks or exercise page-specific callbacks.
If PHP stops while opening a native desk screen, Bloodpress discards
partial output, logs the error and opens the screen with extension hooks
paused for that request. The notice identifies the extension when its file
is known. Administrators can deactivate a broken plugin without running
its hooks. Plugin pages, AJAX and public requests can still fail. Recovery
does not roll back earlier writes. Use trusted local code only.

## Next

Broaden the PHP and CMS APIs, admin screens, REST resources, authenticated
mutations, validation and schema coverage. Public rewrites, block rendering,
feeds, XML-RPC, imports, multisite and site operations remain incomplete.
Use local development data. The toolchain's crypto and TLS are pre-alpha.
