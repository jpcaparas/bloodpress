# Run a Bloodpress site on Ubuntu 24.04

**Use this for an experiment you can take offline.** [Blood is early
pre-alpha](https://github.com/anomalyco/blood/releases/tag/v0.0.19). Its
cryptography and TLS are unaudited, and Bloodpress uses that cryptography
for passwords, sessions and other account checks. A reverse proxy handles
HTTPS. It cannot fix those risks inside the application. Keep MariaDB on
the same host or a private network. Its connection from Bloodpress is
unencrypted.

Keep a production blog on its existing platform for now. Do not use
Bloodpress for payments, confidential records, regulated data, untrusted
publishers or any site where downtime or account compromise would cause
harm. Themes and plugins run inside the server process. Install only code
you trust. Read [current limitations](../STATUS.md) and the
[deployment test notes](deployment-checks.md).

Start with [server setup](#what-you-need), [a WordPress copy](#bring-over-a-wordpress-copy)
or [the local Docker stack](#alternative--run-the-app-and-mariadb-in-docker-compose).
For an existing installation go to [mail](#deliver-password-resets),
[health checks](#logs-and-health-checks), [backup and restore](#back-up-and-rehearse-a-restore)
or [upgrades](#upgrade-and-roll-back).

## What you need

Start with an empty Ubuntu 24.04 server, a regular account with sudo, SSH
access and a domain you control. Use a recent x86-64 or ARM64 CPU supported
by [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19).
Leave several GB of RAM and free disk for compilation. Build on a similar
machine if the server is small. Keep the same terminal open through setup.
Run the commands as your regular account unless they include `sudo`.

1. Point an A record such as `blog.example.org` at the server. Use an AAAA
   record only if IPv6 works all the way to the proxy. For a migration, use
   a staging name and keep the original site and DNS intact.
2. Open TCP ports 80 and 443 at your hosting provider. Allow SSH from your
   own address. Keep 8080, 8091 and 3306 closed to the internet.
3. Replace the example name and email below. Use a bare DNS name made of
   letters, digits, dots and hyphens. Use your real mail address.

```sh
DOMAIN=blog.example.org
EMAIL=editor@example.org
```

## Prepare Ubuntu

Install the compiler, tools, database and firewall. Start MariaDB and check
that the local administrator can connect. The last command should print a
version number.

```sh
sudo apt-get update
sudo apt-get install -y ca-certificates clang curl git libc6-dev make openssl mariadb-server mariadb-client rsync ufw
sudo systemctl enable --now mariadb
sudo mariadb -Nse 'SELECT VERSION()'
```

### Keep your SSH access

The next commands assume SSH uses port 22. Change that number first if your
host uses a different port. Keep this SSH connection open and check that you
can open a second one before you log out. [Ubuntu’s firewall guide](https://ubuntu.com/server/docs/firewalls/)
explains the rules.

```sh
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

You should see an active firewall allowing those ports. Use `sudo ss -ltn`
to check that MariaDB listens only on loopback. If it listens on a public
address, set `bind-address = 127.0.0.1` under `[mysqld]` in
`/etc/mysql/mariadb.conf.d/50-server.cnf` and restart MariaDB before continuing.

## Build the app

Install the pinned compiler as your own user. [The installer](https://github.com/anomalyco/blood/blob/v0.0.19/tools/install/install.sh)
downloads the toolchain and checks its archive. Expect `blood 0.0.19`.

```sh
curl -fsSLo install-blood.sh https://raw.githubusercontent.com/anomalyco/blood/v0.0.19/tools/install/install.sh &&
  sh install-blood.sh --version 0.0.19
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

Clone the repository and build a release. The first build can take several
minutes. Expect a verified dependency count and `bin/bloodpress`.

```sh
git clone https://github.com/jpcaparas/bloodpress.git
cd bloodpress
make deps
make build
```

### Create a service account

This account has no interactive login. It owns the content, local mail
and working folder. Only root changes the executable, units and settings.
Use the commands once. Run the rest of this guide from the project folder.

```sh
sudo useradd --system --user-group --home-dir /var/lib/bloodpress --no-create-home --shell /usr/sbin/nologin bloodpress
sudo install -d -m 0755 /opt/bloodpress/releases
sudo install -d -m 0700 /etc/bloodpress /var/backups/bloodpress
sudo install -d -o bloodpress -g bloodpress -m 0700 /var/lib/bloodpress /var/lib/bloodpress/content /var/lib/bloodpress/mail
sudo install -m 0755 deploy/bpctl deploy/bp-backup deploy/bp-restore /usr/local/sbin/
sudo install -m 0644 deploy/bloodpress.service deploy/bloodpress-cron.service deploy/bloodpress-cron.timer /etc/systemd/system/
```

### Install a release

Keep each build in a directory named after its commit. Run this block once
per new commit. Stop if the directory already exists. The `current` link
selects the build the service will run next.

```sh
(
  set -e
  RELEASE="/opt/bloodpress/releases/$(git rev-parse --short=12 HEAD)"
  sudo mkdir -m 0755 "$RELEASE"
  sudo install -d -m 0755 "$RELEASE/bin"
  sudo install -m 0755 bin/bloodpress "$RELEASE/bin/"
  sudo cp -R assets "$RELEASE/"
  sudo chmod -R u=rwX,go=rX "$RELEASE/assets"
  sudo ln -sT "$RELEASE" /opt/bloodpress/next
  sudo mv -Tf /opt/bloodpress/next /opt/bloodpress/current
)
sudo systemd-analyze verify /etc/systemd/system/bloodpress*.service /etc/systemd/system/bloodpress-cron.timer
```

The last command should finish without errors. The installed
[service](../deploy/bloodpress.service) has no capabilities, a private
temporary directory and read-only access to the system outside its state
directory. See [Ubuntu’s systemd execution settings](https://manpages.ubuntu.com/manpages/noble/man5/systemd.exec.5.html).
The `bpctl` helper runs the installed executable from that directory as
the service user. It reads settings as literal text.

## Set up MariaDB and the environment file

These steps are for a **new local database**. The app uses the
`mysql_native_password` protocol over TCP. The database account below is
limited to one schema and loopback. Never reuse a production database user.

Check that `DOMAIN` still holds the DNS name you chose. This block runs
once. It creates unique secrets, a database and a root-only configuration
using [the example](../deploy/.env.example). The last line should say
`600 root /etc/bloodpress/site.env`. Keep the file out of Git, chat,
public backups and server logs.

```sh
(
  set -eu
  case "$DOMAIN" in ''|*[!a-zA-Z0-9.-]*) echo "Check DOMAIN"; exit 1;; esac
  DB_PASSWORD=$(openssl rand -hex 24)
  SESSION_SECRET=$(openssl rand -hex 48)
  sudo mariadb <<SQL
CREATE DATABASE bloodpress CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bloodpress'@'127.0.0.1' IDENTIFIED BY '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON bloodpress.* TO 'bloodpress'@'127.0.0.1';
SQL
  sudo install -m 0600 deploy/.env.example /etc/bloodpress/site.env
  sudo sed -i -f - /etc/bloodpress/site.env <<SED
s|^BP_DB_PASSWORD=.*|BP_DB_PASSWORD=$DB_PASSWORD|
s|^BP_SESSION_SECRET=.*|BP_SESSION_SECRET=$SESSION_SECRET|
s|^BP_URL=.*|BP_URL=https://$DOMAIN|
SED
)
sudo stat -c '%a %U %n' /etc/bloodpress/site.env
```

To edit later, use `sudoedit /etc/bloodpress/site.env`. Use simple
`BP_NAME=value` lines without shell expansion, quotes or inline comments.
You can use `BP_DB_PASSWORD_FILE` and `BP_SESSION_SECRET_FILE` instead of
inline values. Name a file the service account can read, with one secret per
file. Keep its directory private. Leave the corresponding inline value empty.
The same convention works for signing keys, salts and initial passwords.
Back up those files separately.

### Choose a starting point

**For a new blog**, set up the administrator privately before starting the
web service. Change `editor` and the title if you prefer.

```sh
sudo bpctl site create editor "$EMAIL" "My notebook"
sudo bpctl doctor
```

Save the one-time password in a password manager. If you prefer to supply
it, configure `BP_ADMIN_PASSWORD_FILE` before creating the site, then
remove the setting and file. A repeated installation refuses to replace
the existing tables. Search engine indexing starts off. Review it in the
desk when ready. This preference does not restrict access.

**For a WordPress site**, skip the creation command. Follow
[the copy procedure](#bring-over-a-wordpress-copy) below and then return here.

### Understand the checks

Expect `Checks passed.`. A failure exits with a nonzero status. Check the
first fix before starting the service. `doctor` checks settings and
signing keys, browser files, upload and mail permissions, the site address,
database access and the expected tables. On writable sites it probes file
creation and requests an update that matches no rows. It does not bind
the port, verify a public certificate or test delivery to an inbox.

## Start the site and scheduled posts

**For a read-only WordPress preview**, skip the writable-site command
block below. Run `sudo systemctl daemon-reload` and
`sudo systemctl start bloodpress`. Check `curl -fsS http://127.0.0.1:8080/healthz`.
Leave the timer off.

The [timer](../deploy/bloodpress-cron.timer) starts a
[one-shot command](../deploy/bloodpress-cron.service) each minute. It can
publish future posts even when nobody visits. These units share a private
working directory and configuration. They assume MariaDB, which handles
the service and timer using different connections. Keep a single process
on a writable SQLite file. The example file sets `BP_WEB_CRON=0` so requests
cannot run jobs as well. It also tells plugins this is a staging environment
through `BP_ENVIRONMENT_TYPE`. Check how your plugins handle staging before
changing that setting.

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now bloodpress.service bloodpress-cron.timer
sudo systemctl status --no-pager bloodpress.service bloodpress-cron.timer
curl -fsS http://127.0.0.1:8080/healthz
sudo bpctl cron event list
```

Look for an active service, a waiting timer, `ok` and a schedule, possibly
empty. To check it end to end, schedule a post for a few minutes ahead in
the desk. Confirm it appears in the list and then on the blog after the
scheduled time. `sudo bpctl cron event run --due-now` runs due work
immediately. See [systemd timers](https://manpages.ubuntu.com/manpages/noble/man5/systemd.timer.5.html)
for scheduling details.

## Put HTTPS in front of the site

Pick **one** proxy. These files assume an otherwise empty server. Save
existing configurations first on a shared machine. The proxy owns ports 80
and 443. Bloodpress listens at `127.0.0.1:8080`, and `BP_URL` must match the
public HTTPS address.

### Option A — Caddy

Caddy can [obtain and renew certificates automatically](https://caddyserver.com/docs/automatic-https).
Install it after DNS is ready and point it at the local app using the
[supplied Caddyfile](../deploy/Caddyfile).

```sh
sudo apt-get install -y caddy
sed "s/blog.example.org/$DOMAIN/g" deploy/Caddyfile | sudo tee /etc/caddy/Caddyfile >/dev/null
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
sudo systemctl enable --now caddy
sudo systemctl reload caddy
```

Look for `Valid configuration`. A first certificate can take a little time.
If it fails, check the DNS records and inbound ports, then read
`sudo journalctl -u caddy -n 60 --no-pager`. Skip the nginx section.

### Option B — nginx and Certbot

Install nginx and Certbot. First serve only the validation directory.
The [temporary configuration](../deploy/nginx-acme.conf) keeps the blog
off plain HTTP. If the domain has an AAAA record, enable the commented
IPv6 listeners in **both** nginx examples before installing them.

```sh
sudo apt-get install -y nginx certbot
if [ -L /etc/nginx/sites-enabled/default ]; then sudo unlink /etc/nginx/sites-enabled/default; fi
sed "s/blog.example.org/$DOMAIN/g" deploy/nginx-acme.conf | sudo tee /etc/nginx/conf.d/bloodpress.conf >/dev/null
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
sudo certbot certonly --webroot -w /var/www/html -d "$DOMAIN" -m "$EMAIL" --agree-tos
```

Expect a successful test and a certificate under `/etc/letsencrypt/live/`.
Check the certificate directory Certbot reports. If the name has a suffix,
adjust both paths in [nginx.conf](../deploy/nginx.conf) before continuing.

```sh
sed "s/blog.example.org/$DOMAIN/g" deploy/nginx.conf | sudo tee /etc/nginx/conf.d/bloodpress.conf >/dev/null
sudo install -d /etc/letsencrypt/renewal-hooks/deploy
sudo install -m 0755 deploy/reload-nginx /etc/letsencrypt/renewal-hooks/deploy/reload-nginx
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl enable --now certbot.timer
sudo certbot renew --dry-run
```

Expect a successful renewal test. The
[deploy hook](../deploy/reload-nginx) checks nginx and reloads it after a
successful renewal. See the [Certbot webroot and renewal guide](https://eff-certbot.readthedocs.io/en/stable/using.html).

### Check both sides of the proxy

```sh
curl -fsS "https://$DOMAIN/healthz"
curl -fsSI "https://$DOMAIN/"
sudo ss -ltn
```

Expect `ok` and an HTTP 200 response. Check that 8080 and 3306 still listen
only on loopback. Open the public homepage and `/wp-admin/` in a browser.
Sign in and open a post. Links should use HTTPS. In the browser’s storage
inspector, check that login cookies have the
[Secure attribute](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
Never share cookie values or a screenshot of the value column.

### Visitor addresses, limits and private responses

Keep `BP_TRUSTED_PROXY=127.0.0.1` only for the single local proxy shown
here. Leave the setting empty when connecting directly. All local processes
can reach loopback, so use a dedicated machine. Bloodpress checks the TCP
peer, uses the rightmost address in a single
[X-Forwarded-For header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For)
and accepts the forwarded HTTPS scheme only from that peer. It ignores the
forwarded host. [Caddy’s proxy defaults](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)
and the explicit [nginx header settings](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header)
supply those values. These examples assume no additional CDN or proxy.
Sessions and comments may store visitor addresses. Set a retention policy
and explain it to your readers.

The default listener is loopback. A writable listener outside loopback
refuses to start without a session secret of at least 32 bytes. Generate
random values. Never reuse the examples, passwords or another site’s keys.
Restarting with a changed secret invalidates sessions that use it.

- `BP_MAX_REQUEST_BYTES` defaults to 8,519,680 bytes including upload
  framing. Individual uploads are limited to 8 MiB. Match any change at
  the proxy.
- `BP_REQUEST_TIMEOUT` defaults to 30 seconds for HTTP reads and writes.
  The read progress allowance is at most 10 seconds. This limits network
  handling. Long database and extension work can continue after a timeout.
- `BP_DRAIN_TIMEOUT` defaults to 30 seconds. SIGTERM stops accepting work
  and gives in-flight responses time to finish. Keep the unit’s
  `TimeoutStopSec` longer than this grace period.
- `BP_LOGIN_ATTEMPTS` and `BP_LOGIN_WINDOW` allow five failed or outstanding
  sign-ins per visitor address per 300 seconds by default. Browser login
  and REST return 429 with `Retry-After` when full. XML-RPC returns a fault.
  The limit is shared within the process and resets on restart. For a
  public experiment also limit traffic at the proxy. See the
  [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).

Public pages get content-type and referrer protections. Desk and login
pages also limit framing. A strict script policy across arbitrary themes can
stop their scripts. Test each theme before adding more
[response headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).
The app keeps unhandled PHP and database details in the service log.
Trusted extensions can still output anything. Treat logs as private.

## Deliver password resets

Out of the box the site saves messages under `/var/lib/bloodpress/mail`
in mode 0600, inside a mode 0700 directory. Nothing sends them onward.
A password link is valid for up to 24 hours. Open only your own mail and
remove the file after using the link.

To deliver real messages, arrange a relay on this host or an isolated
trusted network. Let that relay handle provider authentication, TLS,
queuing and retries. Permit only your application host to submit mail.
Bloodpress sends [plain SMTP](https://www.rfc-editor.org/rfc/rfc5321.html)
to loopback or a private IPv4 address. It does not log in, negotiate
STARTTLS or talk directly to a public mail provider. In the environment file
uncomment the following settings and substitute your relay’s details.

```dotenv
BP_SMTP_HOST=127.0.0.1
BP_SMTP_PORT=25
BP_MAIL_FROM=publisher@example.org
```

```sh
sudo bpctl doctor
sudo systemctl restart bloodpress
```

Request a password reset for your own test account. Expect a message in
your inbox with the correct HTTPS domain. Follow it, set a new password
and sign in. Check the relay logs if it does not arrive. A failed handoff
rolls back the recovery key. An accepted message can still fail later at
the relay. SMTP also replaces local delivery for plugin mail. Remove
`BP_SMTP_HOST` and restart to return to the outbox. Leave `BP_MAIL_DIR`
empty as well to disable mail.

## Logs and health checks

```sh
sudo journalctl -u bloodpress -u bloodpress-cron.service -n 60 --no-pager
sudo systemctl list-timers bloodpress-cron.timer
curl -fsS http://127.0.0.1:8080/healthz
curl -fsS "https://$DOMAIN/healthz"
```

The timer should show a next run. Both checks should return `ok`. The app
reads a site option from the database on every health request and returns
503 with `unavailable` if it cannot. Check the homepage and login separately
to test extensions. Use the following sequence when something fails.

1. If the local check fails, read the service log, run `sudo bpctl doctor`
   and check `sudo systemctl status --no-pager mariadb`. Look for a busy
   port, an unreadable file, the wrong table prefix or missing tables.
2. If only HTTPS fails, check DNS, both firewalls, the certificate and
   the proxy log. For nginx, inspect `/var/log/nginx/error.log` locally.
3. For a broken plugin open **Plugins** and use **Deactivate without hooks**
   when offered. If necessary add `BP_SKIP_PLUGINS=1` or `BP_SKIP_THEMES=1`
   to the environment file and restart Bloodpress. Remove the setting after
   fixing the cause. These switches leave the saved active list intact.
4. If the desk redirects to the old domain, check `BP_URL`, the proxy and
   saved links. Clear old site cookies after changing domains. Never post a
   log containing passwords, email addresses, cookies or reset links.

## Back up and rehearse a restore

The following helpers assume the local database, filesystem and user from
this guide. They cover one WordPress-style schema, tables, triggers,
content, the environment file and the release path. They exclude the mail
outbox, other servers, routines, database events, external secret files,
proxy configuration and certificates. Include external files in your own
protected backup plan. Save a copy of the exact release or Git commit.

### Make a consistent backup

Pick a maintenance window and keep people off the site. Stop the timer and
let any active task finish before stopping the service. Stop any other
writers too. The [backup helper](../deploy/bp-backup) uses
[mariadb-dump](https://mariadb.com/docs/server/clients-and-utilities/backup-restore-and-import-clients/mariadb-dump)
and archives the matching content directory.

```sh
sudo systemctl stop bloodpress-cron.timer
sudo systemctl status --no-pager bloodpress-cron.service
```

When the job is inactive, continue. An inactive service can return a
nonzero status.

```sh
sudo systemctl stop bloodpress
BACKUP=$(sudo bp-backup)
echo "$BACKUP"
sudo systemctl start bloodpress bloodpress-cron.timer
curl -fsS http://127.0.0.1:8080/healthz
```

Expect a unique folder under `/var/backups/bloodpress`, followed by `ok`.
If backup creation fails, restart the services, correct the error and try
again. A partial folder is unusable. Record the folder name. Treat it as
secret. Keep encrypted copies off the server, restrict access, monitor free
space and schedule regular restore tests. The checksums detect accidental
damage. Use only archives from a trusted source.

### Test away from the running site

Use the same shell, or set `BACKUP` to the trusted folder you brought back.
On a replacement host first install the matching release, service user,
database account and environment file. Keep the original backup intact.

```sh
RESTORE=bprestore$(date -u +%Y%m%d%H%M%S)
PREVIEW=$(sudo bp-restore "$BACKUP" "$RESTORE")
sudo bpctl --env-file "$PREVIEW" site
sudo bpctl --env-file "$PREVIEW" serve
```

The [restore helper](../deploy/bp-restore) checks the archive, creates a new
database and a separate content folder, then writes a private preview
configuration. It retains this host’s credentials and reads the table prefix
from the backup. It rejects existing restore names. Look for four matching
checksums, `Checks passed.`, the correct site title and a listener on 8091.

From another SSH terminal on the same server run the following commands.

```sh
curl -fsS http://127.0.0.1:8091/healthz
curl -fsS http://127.0.0.1:8091/wp-json/wp/v2/posts
```

Compare titles, dates, a known permalink and the bytes of a known upload
with your backup. The preview uses Folio, skips plugins and has writes off.
Check any custom code separately. Press Ctrl+C in the first terminal.
Retain the database and content until you know whether you need them.

### Use restored data only if needed

First confirm the expected table prefix, domain, database user and secrets.
These commands assume the same prefix and public URL as before. If they
differ, review the saved `site.env` privately and adjust the configuration
before starting. Keep a separate backup of the current state. Pause the
timer, wait for the current job and stop the app as in the backup step.

```sh
sudo install -m 0600 /etc/bloodpress/site.env /etc/bloodpress/before-restore.env
sudo sed -i -e "s|^BP_DB_NAME=.*|BP_DB_NAME=$RESTORE|" \
  -e "s|^BP_CONTENT=.*|BP_CONTENT=/var/lib/bloodpress/$RESTORE|" /etc/bloodpress/site.env
sudo bpctl doctor
```

If the check passes, run `sudo systemctl start bloodpress bloodpress-cron.timer`.
Verify the HTTPS checks, login, a post, uploads and the schedule before
reopening the site. To undo this selection, pause the services again and run

```sh
sudo install -m 0600 /etc/bloodpress/before-restore.env /etc/bloodpress/site.env
sudo bpctl doctor
sudo systemctl start bloodpress bloodpress-cron.timer
```

This switches data sets. Reconcile new posts, comments and uploads before a
switch if either side received writes. Keep the backup and the old copy.

## Upgrade and roll back

1. Rehearse against a copy first. Make a backup and record its path.
   Review the release notes, including database changes and required
   compiler versions. The deployment never auto-updates.
2. From the project folder, with a clean checkout, fetch the intended
   revision. For a fast-forward update on the tracked main branch run

```sh
git pull --ff-only
make deps
make check
make test
make build
PREVIOUS=$(readlink -f /opt/bloodpress/current)
echo "$PREVIOUS"
```

3. Keep that previous path. Pause the timer, wait for the active job and
   stop the service. Compare the new environment example and units with
   your installed versions. Preserve your secrets. Repeat
   [Install a release](#install-a-release), including its verification step.
   Reinstall changed helpers and units and run `sudo systemctl daemon-reload`.
4. Run `sudo bpctl doctor`. If it passes, start the service and timer,
   then check both health URLs, a post, an upload and sign-in.

If the old binary can use the current data, pause the timer and stop the app
again. Use the saved path to select your previous build.

```sh
sudo ln -sT "$PREVIOUS" /opt/bloodpress/next
sudo mv -Tf /opt/bloodpress/next /opt/bloodpress/current
sudo bpctl doctor
sudo systemctl start bloodpress bloodpress-cron.timer
```

Restore compatible units and settings as well if they changed. If the
database or content changed incompatibly, rehearse and use the pre-upgrade
backup before starting the old version.

## Bring over a WordPress copy

These instructions use an existing single-site WordPress installation on
MariaDB with one domain and a standard uploads directory. Check
[WordPress’s backup guide](https://developer.wordpress.org/advanced-administration/security/backup/)
and [migration notes](https://developer.wordpress.org/advanced-administration/upgrade/migrating/).
If your site uses multisite, separate WordPress and home addresses,
custom user tables, off-site files or required plugins that Bloodpress
cannot run, keep the experiment separate. Do not cut over.

### Prepare the copy

1. Back up the original database, configuration, plugins, themes and uploads.
   Keep the original web server and DNS unchanged. Obtain a trusted, plain
   SQL export of the site tables, without `CREATE DATABASE` or `USE` statements.
   Keep the original character sets, table prefix, GUIDs and serialized values.
2. Transfer a copy of the export and the uploads folder over a private
   connection to your home directory on the **new** machine. The paths below
   are `$HOME/site.sql` and `$HOME/uploads/`. Restrict access. Place no exports
   or login secrets under the content directory.
3. Follow the Ubuntu setup through database creation, using the staging
   domain. Skip `site create`. Keep the test site private. Read-only mode
   still exposes published posts, comments and media. Restrict access at
   your hosting provider or proxy.
4. Set `PREFIX` to the part before `posts` in the exported posts table.
   For `wp_posts` use `wp_`. For `journal_posts` use `journal_`.

```sh
PREFIX=wp_
(
  set -eu
  case "$PREFIX" in ''|*[!a-zA-Z0-9_]*) echo "Check PREFIX"; exit 1;; esac
  DB_PASSWORD=$(sudo sed -n 's/^BP_DB_PASSWORD=//p' /etc/bloodpress/site.env)
  export MYSQL_PWD="$DB_PASSWORD"
  tables=$(mariadb -h 127.0.0.1 -u bloodpress bloodpress -Nse 'SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()')
  if [ "$tables" != 0 ]; then echo "Stop. The destination already has tables."; exit 1; fi
  mariadb --binary-mode --local-infile=0 -h 127.0.0.1 -u bloodpress bloodpress < "$HOME/site.sql"
  sudo rsync -a --safe-links --chown=bloodpress:bloodpress "$HOME/uploads/" /var/lib/bloodpress/content/uploads/
  sudo sed -i -e "s/^BP_TABLE_PREFIX=.*/BP_TABLE_PREFIX=$PREFIX/" -e 's/^BP_WRITE=.*/BP_WRITE=0/' /etc/bloodpress/site.env
  printf '%s\n' BP_SKIP_PLUGINS=1 BP_SKIP_THEMES=1 | sudo tee -a /etc/bloodpress/site.env >/dev/null
  sudo bpctl doctor
)
sudo bpctl site
```

The import uses the app account limited to the new database. Expect the
original title, `Checks passed.` and a note about read-only mode. If the
import stops, inspect the error and restore into a fresh empty database.
Never clear tables on the original server.

### Rehearse and decide

Return to [Start the site](#start-the-site-and-scheduled-posts). Keep the
cron timer **off** on a read-only copy. Start only
`sudo systemctl start bloodpress`. Compare the home page, permalink
patterns, archives, uploads and API. `BP_URL` changes generated links in
memory. Links inside saved content can still open the original site.
Verify the URL in your browser before submitting anything. Avoid global
text replacements in SQL or serialized data.

For a private write rehearsal, take a backup of the copy, set `BP_WRITE=1`
and restart. Use a local outbox. Test an existing administrator, a draft,
revisions, publishing, comments, images and password recovery. Copy only
trusted themes and plugins into `themes` and `plugins` under `BP_CONTENT`.
Enable them one group at a time by removing the corresponding `BP_SKIP_`
line, restarting and checking both the blog and desk. Saved active
extensions can start immediately. Compare the real workflows in
[the plugin compatibility notes](plugin-compatibility.md). Keep the timer off, retain `BP_WEB_CRON=0` and leave external deliveries off
on staging so it cannot duplicate production work.

Before any cutover, close writes on the original, pause scheduled work,
take a final backup and make a fresh copy including late uploads. Set the
final `BP_URL`, retest and switch the proxy or DNS. Never run both systems’
writers or schedulers on one database at the same time. Keep the original
ready for a return.

### Switch back to WordPress on the same database

This path assumes the database started life in WordPress. A new Bloodpress
site does not supply a WordPress installation or all its options.

1. Halt incoming writes. Stop the Bloodpress timer, let any active task
   finish, stop the app and back up the current database and content.
   Keep the last known-good WordPress backup separate.
2. First rehearse on a clone. Use a trusted WordPress installation matching
   the original version, with its PHP runtime, plugins and theme. Keep
   WordPress cron and outgoing mail paused. Point its database settings at
   the **current** MariaDB database with the unchanged table prefix. Give
   it access to the current uploads, including files added in Bloodpress.
   Do not import an older SQL dump over that database.
3. Check `home`, `siteurl`, `stylesheet`, `template`, `active_plugins`, user
   roles and permalink rules. Restore a compatible WordPress theme if the
   saved theme has changed. Use WordPress-aware migration tools if URLs
   must change. Keep WordPress’s own keys and salts. Expect a fresh sign-in.
4. Check recent posts, media, comments, metadata, forms and the job queue.
   Compare with the rehearsal. Stop if WordPress proposes an unexpected
   upgrade or required features fail. Reconcile any new work against the
   backup before trying an older snapshot.
5. Switch traffic to the tested WordPress service. Re-enable only its
   scheduled work and outbound mail. Disable the Bloodpress service and
   timer so they stay off after reboot.

```sh
sudo systemctl disable --now bloodpress-cron.timer bloodpress.service
```

## Alternative — run the app and MariaDB in Docker Compose

This is an isolated local stack. It binds only `127.0.0.1:8080` on the
host. Stop other servers using that port first. Use a current
[Docker Compose installation](https://docs.docker.com/compose/install/)
and OpenSSL. Run the following from a fresh checkout.

```sh
deploy/compose-env
docker compose -f deploy/compose.yaml build app
docker compose -f deploy/compose.yaml up -d --wait database
docker compose -f deploy/compose.yaml run --rm app site create editor editor@example.test "My notebook"
docker compose -f deploy/compose.yaml up -d --wait app
docker compose -f deploy/compose.yaml exec -T app bloodpress doctor
curl -fsS http://127.0.0.1:8080/healthz
```

Replace the email first. Save the generated administrator password. Expect
`Checks passed.` and `ok`. Open [your container site](http://127.0.0.1:8080/).
The image runs as UID 10001 and checks `/healthz`. The app’s root filesystem
is read-only. Two named volumes keep the site content and database.
MariaDB has no published port.

The setup tool keeps three random values in `deploy/.secrets`, a mode
0700 directory. The files are read-only for containers with different
user IDs. Keep the directory private. [Compose mounts](https://docs.docker.com/compose/how-tos/use-secrets/)
expose only the required files under `/run/secrets`. The app cannot read
the database root password. A doctor note about group permissions is
expected for these restricted mounts. Reuse the directory on restart.
Losing it does not reset an existing MariaDB volume’s passwords.

```sh
docker compose -f deploy/compose.yaml down
docker compose -f deploy/compose.yaml up -d --wait
```

These commands stop the stack and bring back the same site. Never add
`--volumes` when you need the data. The host’s systemd units and backup
helpers above are for the native installation. For this stack, back up the
database using [MariaDB’s dump tool](https://mariadb.com/docs/server/clients-and-utilities/backup-restore-and-import-clients/mariadb-dump),
the content volume and secrets together. To run due jobs from the host use
`docker compose -f deploy/compose.yaml exec -T app bloodpress cron event run --due-now`.

For HTTPS use the native guide or a dedicated proxy with a known adjacent
address. Inside a container `127.0.0.1` means that container. Set `BP_URL`
and `BP_TRUSTED_PROXY` in the Compose environment before recreating the app.
Never trust a shared gateway that also handles untrusted direct connections.
After a database container address change, recreate the app so it resolves
the new address. Keep this stack local if the forwarding path is uncertain.
