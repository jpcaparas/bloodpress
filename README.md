# Bloodpress

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/bloodpress-logo-dark.svg">
  <img alt="The Bloodpress logo, a printing press squeezing out a drop" src="assets/brand/bloodpress-logo-light.svg" width="340">
</picture>

Write a post, add pictures and publish a blog. Bloodpress is an independent
publishing system working towards WordPress 7.2 compatibility. It runs
on your own machine and includes its own interpreter for PHP themes and
plugins. [See which features work today](STATUS.md).

**For testing only.** [Blood is early pre-alpha and its cryptography is unaudited](https://github.com/anomalyco/blood/releases/tag/v0.0.19). Keep TLS in a reverse proxy and MariaDB on the same host or a private network.

## 1. Try it

Start with *Estuary*, a sample blog you can edit. Your changes stay on this
machine. Choose **Docker** to skip installing Blood, or **native** to run
directly on Linux or macOS.

### Get the files

[Download the main branch as a ZIP](https://github.com/jpcaparas/bloodpress/archive/refs/heads/main.zip),
unzip it and open a terminal in the folder containing `Makefile`.
If you have Git, these commands put you in the same place.

```sh
git clone https://github.com/jpcaparas/bloodpress.git
cd bloodpress
```

### With Docker

Start [Docker Desktop or Docker Engine with Compose](https://docs.docker.com/compose/install/).
Use a terminal with OpenSSL. Run these commands in the project folder.

```sh
docker build -t bloodpress:local -f deploy/Dockerfile .
BP_SESSION_SECRET="$(openssl rand -hex 32)" docker run --rm -it \
  -e BP_SESSION_SECRET -p 127.0.0.1:8080:8080 \
  -v bloodpress-demo:/var/lib/bloodpress bloodpress:local demo
```

The first command builds a local image. This can take several minutes.
The second starts the site and prints a password the first time. Keep the
terminal open. Repeat the second command to come back later. The
`bloodpress-demo` volume keeps your posts. A restart signs you out.

### Native on Linux or macOS

[Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.19) is the language
used to build the app. These steps use version 0.0.19.

On **Ubuntu 24.04**, install the build tools. The last command should say
Clang 16 or newer. On other Linux distributions use the equivalent packages
on a recent x86-64 or ARM64 machine with glibc.

```sh
sudo apt-get update
sudo apt-get install -y ca-certificates clang curl git libc6-dev make openssl
clang --version
```

On **macOS 15 or later with Apple silicon**, install Apple’s command line
tools. Follow the prompt. If they’re already installed, continue.

```sh
xcode-select --install
```

On either system, install Blood in your home folder. The last line should
start with `blood 0.0.19`.

```sh
curl -fsSLo install-blood.sh https://raw.githubusercontent.com/anomalyco/blood/v0.0.19/tools/install/install.sh &&
  sh install-blood.sh --version 0.0.19
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

Start the sample site with one command.

```sh
make demo
```

The first run downloads packages, builds the app and creates
`data/demo.sqlite`. Keep it private. You should see *Estuary* and a password
in the terminal. Later runs keep the same database.

### Publish a first post

1. Open [the sample blog](http://127.0.0.1:8080/). You should see *The hour before the ferry*.
2. Go to [the desk](http://127.0.0.1:8080/wp-admin/). Sign in as `editor` with the printed password.
3. Open **Posts**, choose **New post**, write something and select **Publish**. Refresh the blog to see it.
4. Press Ctrl+C in the terminal to stop the server.

For a **blank site** after a native install, run `make site`. Open the setup
link it prints. Choose a title, administrator name, email and password. Run
the same command to return to that site. Its file is `data/site.sqlite`,
separate from Estuary.

### If something goes wrong

- **Port busy** means another app is using 8080. Run `BP_PORT=8090 make demo`,
  or change the Docker port mapping to `127.0.0.1:8090:8080` and add
  `-e BP_URL=http://127.0.0.1:8090`. Open [the blog on port 8090](http://127.0.0.1:8090/).
- **Wrong Clang** on Ubuntu 24.04? Run `PATH="/usr/lib/llvm-18/bin:$PATH" make demo`
  after installing the packages above. On a Mac, update the command line tools
  in Software Update. On an unsupported machine try Docker.
- **Lost the demo password?** Stop the site. For a native install run
  `bin/bloodpress demo-password`. For Docker run the command below. Save the
  new password it prints, then start the site again.

```sh
docker run --rm -it -v bloodpress-demo:/var/lib/bloodpress bloodpress:local demo-password
```

For a blank native site, use the password reset link on the sign-in page.
By default, open the newest message in `data/mail` to get the link.
The sample site uses `data/demo-mail`. These files contain private links.

## 2. Try it on a copy of your WordPress site

Start with a **backup**. Leave your working blog online. Ask your host for a
plain SQL database export and a copy of `wp-content/uploads`. An XML export
of posts alone won’t include the database.

### With Docker Compose

1. Run `mkdir -p data/preview/wp-content && chmod 700 data/preview` from the
   project folder. Keep the whole folder private and out of source control.
2. Save the uncompressed export as `data/preview/site.sql`. Put the copied
   `uploads` folder inside `data/preview/wp-content`. They’re ignored by Git.
3. Start Docker and run this command.

```sh
deploy/preview
```

The first run builds the app if needed, brings up a separate local MariaDB,
imports the export and checks the site. Look for `Checks passed.` and open
[the local copy](http://127.0.0.1:8090/). If the posts table in your export
is `journal_posts`, use `BP_TABLE_PREFIX=journal_ deploy/preview` instead.
If the port is busy, use `BP_PORT=8092 deploy/preview` and open the printed link.

Compare a post, a page and an image. The preview uses Bloodpress’s Folio theme
and skips installed PHP. Sign-in and writes are off. Links inside posts may
still point to your live site. Check the address bar before following one.

Stop with `deploy/preview stop`. Run `deploy/preview` again to reopen the same
copy. Changing the SQL file won’t replace an existing preview database.

### With your own MariaDB copy

If you already restored a database on this computer, use the native tools
above. Create `data/preview` as described earlier. Put the database
password alone in `data/preview/.password`, readable
only by you. Replace the database name, account and table prefix below.
Use a read-only account on the copy.

```sh
make deps
make build
export BP_DB_NAME=blog_copy BP_DB_USER=reader BP_TABLE_PREFIX=wp_
export BP_DB_PASSWORD_FILE=data/preview/.password BP_CONTENT=data/preview/wp-content
export BP_URL=http://127.0.0.1:8090 BP_PORT=8090 BP_WRITE=0
export BP_SKIP_PLUGINS=1 BP_SKIP_THEMES=1
bin/bloodpress doctor && bin/bloodpress serve
```

Look for `Checks passed.`, then open [your preview](http://127.0.0.1:8090/).
If the check fails, follow the first fix it prints. Ctrl+C stops the site.
Close this terminal to clear its settings.

## 3. Put it on a server

Use the [Ubuntu 24.04 deployment guide](docs/deploy.md) for an experimental
site. It covers HTTPS, private configuration, mail, scheduled posts, health
checks, backups, a restore rehearsal and returning to WordPress. Check
[what was tested and what still needs a live server](docs/deployment-checks.md)
before pointing a domain at it.

## Explore the project

- [Write a plugin](.agents/skills/write-plugin/SKILL.md) or
  [try a classic theme](.agents/skills/write-theme/SKILL.md).
- [Read the repository guide](AGENTS.md) and the
  [comparison results](parity/PARITY.md).
- [Report a security problem privately](SECURITY.md).

The [press and drop](assets/brand/README.md) use blood `#C4142F`, ink
`#2A0A10` and bone `#FFF6F0`. Bloodpress is independent of the WordPress
Foundation and Automattic.

## Licence

GPL-2.0-or-later, copyright 2026 JP Caparas.
Read the [licence text](LICENSE) and [bundled software and artwork notices](NOTICE.md).
