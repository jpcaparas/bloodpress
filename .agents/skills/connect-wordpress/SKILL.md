---
name: connect-wordpress
description: Open an existing WordPress database with Bloodpress, preserving table prefixes, links, content and serialized data.
---

# Connect an existing site

Start with a backed-up copy. Check the database name and the prefix on the
posts, options and users tables. For MariaDB, supply BP_DB_HOST as an IP
address or private hostname, BP_DB_PORT, BP_DB_USER, BP_DB_PASSWORD_FILE,
BP_DB_NAME and BP_TABLE_PREFIX
via the environment. The current driver expects native password authentication
and local TCP. For a compatible SQLite file set BP_SQLITE instead. Keep BP_WRITE
unset for inspection. Set BP_SKIP_PLUGINS=1 and BP_SKIP_THEMES=1 for a
first preview. Disable web scheduling with BP_WEB_CRON=0 and keep the
timer stopped when rehearsing writes.

Run `make deps`, `make dev`, `bin/bloodpress doctor` and `bin/bloodpress serve` from the repository
root. Check the site name, a published permalink, a page and a draft. When
the database points to another server, set BP_URL to a full preview URL
before launching. The override changes link generation in memory. Embedded
URLs in stored content and GUIDs remain as saved. Do not search and replace
inside PHP-serialized values.

To test login on a disposable writable copy, set BP_WRITE to 1 and use a
local BP_URL. Visit the desk and sign out. Sessions change user metadata.
With a new process the default signing keys change. See STATUS.md for
settings to retain them. Avoid sharing a signing key across unrelated sites.

Compare both installations before considering a migration. Check
`STATUS.md` for support for the site's content directory, plugins, theme,
auth and writes. Keep the original site available for rollback.
