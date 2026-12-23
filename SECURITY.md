# Reporting a security problem

Use [GitHub’s private report form for Bloodpress](https://github.com/jpcaparas/bloodpress/security/advisories/new).
On the repository’s Security tab, choose **Report a vulnerability**.
[GitHub’s private reporting guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately)
explains what happens after you send the report.

Please include the commit or release, operating system, database type and
the smallest example that demonstrates the problem on a disposable site.
Describe who is affected and what you expected to happen. Remove passwords,
session cookies, recovery links, private content and customer data.

Keep details out of public issues, pull requests and discussions. If the
private form is unavailable, ask the maintainer to enable private reporting
without describing the problem in public.

## Current limits

Bloodpress is experimental. [Blood is early pre-alpha and its cryptography
is unaudited](https://github.com/anomalyco/blood/releases/tag/v0.0.19).
That includes code used for authentication. No version of Bloodpress is
recommended for production or sensitive data. Test changes on a copy,
run only trusted extensions and keep the original site and backups available.
The [deployment guide](docs/deploy.md) covers isolation, HTTPS and recovery.
