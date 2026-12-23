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

## Password storage

The standard library supplies HMAC, SHA-384, BLAKE2b, MD5, entropy,
encoding and tag comparison. The Blood package set lacks bcrypt. A local
implementation in `src/auth` follows the [bcrypt design](https://www.usenix.org/legacy/events/usenix99/provos/provos_html/node5.html).
The seed words are the fractional digits of pi. Tests use independent
crypt(3) vectors. The password adapter handles the [WordPress 6.8 migration](https://make.wordpress.org/core/2025/02/17/wordpress-6-8-will-use-bcrypt-for-password-hashing/)
and reads legacy [portable hashes](https://www.openwall.com/phpass/).
New hashes use cost 10. Verification bounds bcrypt cost at 16 and portable
hash iterations at 2^22. Argon2 and third-party password schemes are pending.
Keep test credentials separate from live accounts.
