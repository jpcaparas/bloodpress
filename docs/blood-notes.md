# Blood integration notes

Blood 0.0.19 supplies HTTP, SQLite, regex and XML packages. The lockfile
pins the matching upstream release. The distribution has PostgreSQL and
SQLite drivers. Bloodpress needs a MySQL protocol driver as well, implemented
locally over std.sys.Net. This is a new driver, with no upstream package
modifications to vendor.

The toolchain describes its crypto and TLS libraries as pre-alpha and
unaudited. Keep development instances local.

The driver follows MariaDB's [connection](https://mariadb.com/docs/server/reference/clientserver-protocol/1-connecting/connection)
and [packet](https://mariadb.com/docs/server/reference/clientserver-protocol/0-packet)
formats. It currently needs native password authentication over a trusted local
connection. It does not negotiate TLS, multiple result sets or multi-packet
values. Query parameters use UTF-8 hex literals, retaining the collation of
the compared table column. The templates use bare question marks as slots.
