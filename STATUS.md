# Bloodpress status

Blood 0.0.19 and Clang 16+ are required. Set BP_DB_PASSWORD outside
the checkout. The MySQL protocol client reads the configured site's name
from its options table. HTTP rendering and the parity runner are next.

```sh
make deps
make build
bin/bloodpress
```

The default database is wp on loopback port 3306 with user wp, prefix wp_
and writes disabled. Set BP_DB_HOST (IP address), BP_DB_PORT, BP_DB_USER,
BP_DB_NAME or BP_TABLE_PREFIX to override. Use a local development database.
