# Plugin checks

On a separate SQLite copy with the other nine plugins active, Query Monitor
activated from the CLI. The home page, login, REST posts and signed dashboard
all returned 200. This checks combined startup. Individual workflows below
were tested separately.

Each row uses a fresh SQLite journal and one unmodified plugin. The CLI
runs the activation hook and a separate PHP machine starts the candidate
configuration in web mode. A second invocation loads the saved site and checks
that `init` ran. An activation failure skips the startup check. A plugin
can choose to do less on the CLI than on the web. A workflow needs its
own check against the running site.

| Plugin | Version | Activate | Next CLI request | Workflow tested or next gap |
| --- | --- | --- | --- | --- |
| Advanced Custom Fields | 6.8.13.1 | Pass | Pass | Registered local text, number and true/false fields. Saved all three and verified get_field, get_fields and the_field in a second process. With a site-defined REST-visible group, signed writes, individual and collection reads, field selection, zero and false values passed. Anonymous mutation denied. Opened all six menu destinations. Changed and restored both an auto-saving switch and a text setting, verifying each after reload. Created two field groups through the browser, renamed a group, then saved both fields in the post editor. Quotes, ampersands and backslashes survived reload. A separate process confirmed that `get_fields()` returned each value under its own name. |
| Akismet | 5.7.2 | Pass | Pass | PHP rendered its registered widget with the configured title and saved count. A local HTTP filter answered the plugin's comment checks on SQLite and MariaDB. Verified spam, review, history and the spam counter. In the browser, submitted both kinds, approved them on the desk, saw both on the public post and observed a correction to the test service. The setup screen rendered an apostrophe correctly. Live account activation and remote classification are untested. |
| Contact Form 7 | 6.2.6 | Pass | Pass | Activation created the first form and upload directory. Its shortcode rendered on a published page. The schema exposed field rules. Missing and malformed fields returned separate errors without writing mail. Browser submission and direct multipart submission both saved messages. Checked the recipient, reply address, subject, body and private file mode. The dashboard, form list, new form and integrations pages opened. The list showed the default form, its author and date. |
| Duplicate Post | 4.7 | Pass | Pass | Signed Clone created a new draft with matching title, content, excerpt, two categories, tag, and custom metadata. Source unchanged. Missing nonce returned 403 without a copy. Rewrite and republish untested. |
| Hello Dolly | 1.7.2 | Pass | Pass | Six signed-in views of the overview and post list each showed a single styled, visible notice. Text varied. No notice on the public home page. |
| Query Monitor | 4.2.0 | Pass | Pass | Guest views and REST reads succeeded. Opened the database panel on the signed dashboard and home page with SQLite and MariaDB. Verified elapsed time, query counts and reads from each site’s posts table. Guest responses omitted the panel data. SQL samples show placeholders for bound values. Caller attribution and other panels are incomplete. |
| Redirection | 5.10.1 | Pass | Pass | Unauthenticated setup denied. Signed REST setup installed four tables and two groups. A saved rule returned 301 at the public URL with its configured destination. The hit count rose to one. Completed the browser wizard, added a separate rule using the plugin’s form, visited it as a guest, checked the 301 destination and saw one hit after reloading the table. |
| Regenerate Thumbnails | 3.1.6 | Pass | Pass | REST and All Attachments restored a deleted thumbnail byte for byte. Medium size unchanged. Anonymous regeneration denied. Featured image lookup returned the uploaded image and total. The bulk controls appeared in the desk. |
| Yoast SEO | 29.1 | Pass | Pass | Browser activation persisted. Startup registers rewrite rules. Eleven local menu destinations opened, including the dashboard, settings controls and the redirect from Tools. Two promotional links redirect off site. The home page included a description, canonical link and Open Graph metadata. On a fresh demo with production mode enabled the first-time configuration wizard completed SEO optimization. Verified 12 records, including categories, posts, pages, an author and the home page, and checked that both link passes completed. A signed REST edit updated the public document title and Open Graph title while retaining the canonical link. The post editor opens and loads the PHP panel. Its JavaScript still needs date, block registration, RichText and template APIs. Search engine submissions and paid services are untested. |
| WP Super Cache | 3.1.7 | Pass | Pass | Created the cache directory, configuration and drop-in and wrote a site directive. Browser activation and native desk pages passed. On a separate demo, all seven settings tabs opened. Enabling caching persisted. Guest requests reused the generated HTML. A signed request bypassed that cache and left the guest copy unchanged. Delete Cache replaced the stored timestamp on the next guest request. |

All 2,683 PHP files across these versions passed the syntax check. A static
inventory counted direct calls to built-in functions available in a local
PHP 8.3 installation. It found 369 distinct names across 15,545 calls.
At the multibyte text checkpoint, 275 names had native dispatch in
Bloodpress, covering 15,337 call sites. This count does not test arguments, return
values or side effects. It excludes methods and indirect calls.

## Ten plugins on one SQLite site

The combined browser run activated all ten unmodified plugins on a single
fresh demo. The journal, dashboard and post list returned 200. The script
found two Query Monitor panel elements, eight SEO-related tags and JSON-LD.
The sitemap returned 200. Duplicate Post added one row, Hello Dolly displayed
a line and an ACF field retained its value after reload. WP Super Cache
returned the same cached output on repeat guest reads. Bloodpress's own
page cache was off. These checks do not establish that Akismet classified
spam or that thumbnail regeneration produced an image. The script uses
neither a service credential nor a missing thumbnail fixture.

The final development build completed the combined browser run with all
ten scripted steps reporting success, including activation. The signed
journal, dashboard, published form page and feed all returned 200.
We allowed longer browser timeouts on that build and made two adjustments
in a local copy of `jobs.js`.

- Contact Form 7 version 6.2.6 lists a checkbox, title, author and date.
  Its form editor exposes the shortcode. Read `#wpcf7-shortcode` on the
  edit screen. Searching the list HTML alone stopped the script before it
  created a page. With the editor value, a guest submitted the form and
  one local outbox message contained the submitted question. On the signed
  list the Edit label displayed typographic quotation marks. The Duplicate
  link parsed into separate post, action and nonce arguments.
- Redirection's setup controls appear in stages. The fixed sleeps sometimes
  left it on the welcome screen. Waiting for controls let the wizard finish
  and a new redirect returned 301 with the configured location.

The first signed visit to the newly published page exposed a missing
`has_blocks` call in Query Monitor. The repeat visit after exposing the
block parser to PHP returned 200 and showed one form. The feed also
returned 200. The accuracy of individual Query Monitor panels still
needs separate verification.

## Browser activation

The first browser run used a fresh demo for each plugin. Six reached an
active Plugins row with working dashboard and post list. Akismet broke
desk startup. Contact Form 7 and Yoast requested core include files.
WP Super Cache requested the HTTP client. Some Advanced Custom Fields
menu links went to the wrong address. These are separate checks from
CLI startup.

After the include, menu and widget changes, Akismet and Contact Form 7
also reached an active row through the browser. All four Contact Form 7 menu links rendered
content, including an accurate form count. The form editor loaded its browser dependencies without a script error.
Akismet's setup panel opened. Field Groups, Post Types and Taxonomies
now open distinct registered collections. The options preview loads. Tools displays the export and import forms.
The settings app rendered and saved changes.

The latest parallel browser run found all ten plugins active. Every journal,
desk overview, Plugins and Posts request returned 200. The Redirection
description mentions 404 errors, which the text check flagged. Its screen
opened and the plugin installed its tables. The browser stopped following
Yoast’s Upgrade link at a certificate warning on the external site. A
separate run checked each of the eleven local destinations and the two
outbound 302 responses. The remote pages are outside this result.

The original browser adapters implement parts of the DOM, element, data,
composition, translation and collection APIs. They are incomplete. Open
the [form checks](../parity/browser/dom.html), [component checks](../parity/browser/element.html),
[store checks](../parity/browser/component-api.html) and [utility checks](../parity/browser/collections.html)
as local files in a browser. Each page prints a pass message on completion.
The HTTP parity runner does not execute JavaScript.

Desk recovery was exercised with Akismet's startup error and a local
test plugin that failed in admin initialization, the footer or the
deactivation callback. Each case left native screens usable. The signed
recovery control removed the test plugin. An unsigned submission returned
403. A recovery notice counts as a failure of that extension workflow.

## Repeating the startup check

Use a fresh demo file and a private content directory for each plugin.
Place the plugin folder under `plugins/` inside that directory. Keep
`BP_CONTENT` and `BP_DEMO_DB` set for the demo and all CLI commands.
Stop the site before CLI writes. Inspect `bin/bloodpress --demo plugin list`,
then run `bin/bloodpress --demo plugin activate SLUG` with the installed
slug. For the second invocation, run `bin/bloodpress --demo eval-file check.php`
with the following local file.

```php
<?php
echo did_action('init'), "\n";
```

Expect a single `1`. Start the same demo again for the browser checks.
Keep external API accounts, live mail and production data out of this test.
Use `BP_SKIP_PLUGINS=1` to regain access after a startup failure.
