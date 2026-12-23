---
name: write-plugin
description: Write and activate a PHP plugin in the Bloodpress SQLite demo, test a WordPress filter and recover from startup errors.
---

# Write a plugin

Use a fresh clone, run `make demo` once and stop with Ctrl+C. The example
assumes the default content directory. Keep the same BP_DEMO_DB and BP_PORT
settings throughout. Use only code you trust. The interpreter runs in the
server process. The commands below create a new file, so choose a different
name if you already have a margin-note plugin.

```sh
mkdir -p data/demo-content/plugins
cat > data/demo-content/plugins/margin-note.php <<'PHP'
<?php
/**
 * Plugin Name: Margin Note
 * Version: 1.0
 */
defined('ABSPATH') || exit;

add_filter('the_title', function ($title, $id) {
    if (is_admin() || !in_the_loop()) {
        return $title;
    }
    return 'Entry ' . $id . ' · ' . $title;
}, 10, 2);
PHP
bin/bloodpress php-lint data/demo-content/plugins/margin-note.php
bin/bloodpress --demo plugin list
bin/bloodpress --demo plugin activate margin-note
bin/bloodpress --demo option get active_plugins
```

Run `bin/bloodpress demo` and visit the home page. Entry titles should
begin with “Entry”, a post ID and a separator. Check a single entry too.
The underlying title in the editor should be unchanged. The last argument
to `add_filter` opts in to receiving the ID. Return the filtered value even
when the callback leaves it alone.

Stop the server. Run `bin/bloodpress --demo plugin deactivate margin-note` to
remove the plugin from the active list. If the plugin fails on startup use
`BP_SKIP_PLUGINS=1 bin/bloodpress --demo plugin deactivate margin-note`.
This skips loading plugin code during recovery, including deactivation hooks.

Use `src/php/` for language support and `src/extensions/` for CMS calls.
A successful syntax check covers parsing only. For a runtime error check
the reported file and line, then add a focused Blood regression test.
