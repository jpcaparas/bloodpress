# Deployment checks

Use this with the [Ubuntu guide](deploy.md). These checks cover a development
build and release builds on x86-64 Linux. A separate security audit is still needed.

## Tested locally

- Installed Blood 0.0.19 in an empty home, fetched seven pinned packages
  and built from clean clones. The native builds used Ubuntu 24.04 and
  Clang 18. A fast-forward update, dependency fetch, checker, lint, tests
  and release build completed. The first clone ran all 174 tests. Adding
  the web cron regression brought the development suite to 175.
- Ran the demo and blank installer, signed in through Chromium, published a
  post, changed ports, reset the demo password and restarted. Verified the
  blank site’s private recovery mail and password form.
- Used an isolated Ubuntu 24.04 container with MariaDB 10.11 to create the
  service account, release directories, site and mode 0600 configuration.
  Checked the unit files with `systemd-analyze verify` and confirmed the
  minute schedule. Ran the service and the timer’s command directly as
  the service user. A future post returned 404 before its due time. The
  command published it without a web request. A second run did no work.
  With web scheduling off, the CLI still ran queued jobs.
- Validated both nginx configurations and Caddy. Checked the ACME webroot
  with a local file. Served HTTPS with a local certificate for nginx and
  Caddy’s internal issuer for Caddy, with certificate checks enabled.
  Confirmed redirects, sign-in, cookies, post and image writes. Tested
  trusted and direct clients separately, including a forwarded IPv6
  visitor address in a session and comment.
- Exercised a busy port, missing database, database health, failed sign-in
  limits, request body and read limits, public startup refusal and SIGTERM
  with a response in flight. Verified that unhandled plugin and database
  errors left details out of visitor responses.
- A local SMTP test relay rejected the first reset message. The database
  change rolled back. The next reset, sign-in and confirmation worked.
  Plugin mail covered Unicode and lines starting with a dot.
- Made and checked an archive, restored to a separate schema and content
  folder, served the restored post and compared an uploaded PNG byte for
  byte. A second restore to the same name was refused. Selected the restored
  data, then the original copy, and switched the release link in both
  directions.
- Imported a separate WordPress export and uploads using a non-default
  prefix. In a WordPress 7.2 installation reserved for a round trip,
  Bloodpress accepted the existing sign-in, published a post, saved a tag
  and excerpt and uploaded media. WordPress read the same records and file.
  A title change from WordPress appeared in Bloodpress REST. This covers
  one single-site configuration and does not establish general compatibility.
- Built the Docker image, verified the non-root UID and health check and
  tested the named-volume demo. Ran the Compose commands, including MariaDB
  11.4, site creation, doctor, cron and a stop and restart with content
  retained. A separate read-only preview imported the twelve core tables,
  served a copied image and reopened without reimporting. Host files kept
  their private permissions.

## Check these on your system

- The GitHub repository requested authentication. The clone and upgrade
  checks used the same Git history from a local remote. Verify public
  repository access and that GitHub private vulnerability reporting is on.
- The test network required a temporary CA bundle for Git and HTTPS during
  a cold Docker build. The optional `build_ca` BuildKit secret supplied
  the host’s trusted CA bundle during the two download steps. No local CA
  was added to the runtime image. The ordinary build commands also ran
  with the populated build cache.
- A Linux environment cannot exercise Apple’s command line tools or a
  macOS or ARM64 build. Check native installation, Docker networking,
  volume permissions and stop signals on those systems.
- The container had no running systemd manager. Unit verification, enablement
  links, the service user, direct commands and graceful stops were tested.
  Check actual boot, hardening, the timer, restart behaviour and journal
  entries on a host that runs systemd.
- Firewall rules were tested in dry-run mode. The container could not read
  the host firewall. Confirm SSH access, the provider firewall and effective
  ports before exposing a site.
- No public DNS, real ACME issuance or certificate renewal, production
  traffic switch, off-host backup or external inbox was used. A Certbot
  dry run with no managed certificates verifies no renewals. Test real
  renewal, the nginx deploy hook, HTTPS, a private restore and mail to
  your own inbox before relying on the setup.
