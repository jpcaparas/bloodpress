# Bloodpress status

Use Blood 0.0.19 and Clang 16+. Set BP_DB_PASSWORD in your environment.
From the repository root, with Blood on PATH

```sh
make deps
make build
bin/bloodpress serve
```

Default database settings are wp on loopback port 3306, user wp, prefix
wp_, writes disabled. Override with BP_DB_HOST (IP address), BP_DB_PORT,
BP_DB_USER, BP_DB_NAME and BP_TABLE_PREFIX. Use a local development database.
The listener is on 127.0.0.1, port 8080 or BP_PORT. Set BP_URL to a full
local site URL for preview links. By default canonical URLs come from the
site options. Run `make test` for Blood tests.

## Working

MariaDB native-password connection, live site options, published posts and
pages, simple search, dated permalinks, ID redirects, basic nested block
and excerpt rendering, and the original Folio theme. Checked locally with
the supplied site, including its subdirectory and unpublished page.

## Next

SQLite, REST, more rewrites and content filters, then
the extension interpreter, auth and editing. No end-to-end parity claim.

Run `make parity` with the candidate on port 8080 and a separate reference
on port 8081. BP_REFERENCE and BP_CANDIDATE override the two origins. The
[report](parity/PARITY.md) records which parts of each response were checked.
Exit status 1 means at least one comparison failed.
