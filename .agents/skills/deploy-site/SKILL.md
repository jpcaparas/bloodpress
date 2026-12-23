---
name: deploy-site
description: Install or recover a Bloodpress server on Ubuntu, set up Docker Compose, check proxy and mail settings, and rehearse upgrades or restores without replacing an existing WordPress site.
---

# Deploy a site

Read [the deployment guide](../../../docs/deploy.md), the
[verification notes](../../../docs/deployment-checks.md) and
[current limits](../../../STATUS.md). Blood and its cryptography are
pre-alpha. Use an isolated copy with trusted extensions. Keep the
original database, media and live routing untouched during rehearsal.

## Choose the installation

- For a local container stack, use the Compose section of the guide.
  Check that the database has no host port, the app runs as a non-root
  account, `deploy/.secrets` is private, and content survives a restart.
  `deploy/preview` accepts a plain SQL export and copied uploads for
  a read-only comparison. Stop that stack with `deploy/preview stop`.
- For Ubuntu, install the release with its matching assets and keep the
  previous release path. Use the service account, root-owned mode 0600
  environment file and units in `deploy/`. Keep the app and MariaDB on
  loopback. Configure one proxy with the correct HTTPS address.
- For a new site use `sudo bpctl site create editor editor@example.test "My notebook"`
  with the intended email, login and title before starting the web service.
  Save the printed password privately. For an imported site first verify
  the database, table prefix and content paths. Leave web cron, the timer,
  writes and extension startup off until you understand their effects.

## Verify and recover

Run `sudo bpctl doctor`. Review every fix. Check the listener with
`curl -fsS http://127.0.0.1:8080/healthz`, then test the public HTTPS
address. Both should return `ok`. Test sign-in, cookie flags, a published
post, an upload and your own reset email. Verify a scheduled post with
`sudo bpctl cron event list`. Health checks alone cannot validate those
workflows.

Before upgrades pause all writers and record the output of `sudo bp-backup`.
Follow the guide to restore into a fresh database. Compare the restored
post bodies, media bytes and settings before switching a live site. Keep
the previous release, configuration and backups available. Keep private
mail, SQL exports, passwords, cookies and logs out of the repository.
