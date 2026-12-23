---
name: start-site
description: Start or reopen the Bloodpress SQLite example without a WordPress install.
---

# Start a site

Run `make demo` at the checkout root with Git, Make, Blood 0.0.19 and
Clang 16+ available. The first run fetches the pinned packages and builds
the binary. Open http://127.0.0.1:8080/ once the server prints the URL.
If that port is occupied, `BP_PORT=8090 make demo` uses port 8090.

For a local Docker alternative, follow the [quick start](../../../README.md).
Use `bin/bloodpress --demo doctor` to check a stopped native installation.
Open a journal entry and a page, then search for a word from the entry.
Follow the Bloodpress footer link to the desk. Sign in as `editor` using
the password printed on first start. Start a new post, add a heading and a
paragraph, then save a draft. Open the drafts filter to find it again.
Publish it, use the view link to check the result and sign out.

Ctrl+C stops the server. The next launch reuses `data/demo.sqlite`. Set
BP_DEMO_DB to a different, unused file to start another journal without
discarding edits. The demo selects SQLite independently of the normal
serve command's MySQL settings. Use it only on the local machine.

To reset a lost password, stop the demo and run `bin/bloodpress demo-password`
with the same BP_DEMO_DB setting. This revokes the editor's sessions. Use
the new password after restarting with `make demo`. BP_DEMO_PASSWORD sets
your own password at creation or reset. Avoid sharing terminal logs.

## Start without sample posts

Use `make site` for a separate SQLite site at `data/site.sqlite`. This
command starts the writable browser installer. Set BP_SQLITE before
running it to choose another file. Visit the printed URL and choose a
title, administrator username, email and password. Sign in and publish
your first entry. Stop the server and run `make site` again to reopen
the same site. This account uses the password you chose. The demo
password reset is only for the example journal.

Setup checks the current table prefix. If only some of the site tables
exist, stop and check the target database before doing anything else.
Use a new file to start over and keep the existing one intact.
