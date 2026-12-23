# Blood integration notes

Blood 0.0.19 supplies HTTP, SQLite, regex and XML packages. The lockfile
pins the matching upstream release. The distribution has PostgreSQL and
SQLite drivers. Bloodpress needs a MySQL protocol driver as well, implemented
locally over std.sys.Net. This is a new driver, with no upstream package
modifications to vendor.

The toolchain describes its crypto and TLS libraries as pre-alpha and
unaudited. Keep development instances local.
