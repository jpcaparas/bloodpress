<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/bloodpress-logo-dark.svg">
    <img alt="Bloodpress" src="assets/brand/bloodpress-logo-light.svg" width="340">
  </picture>
</h1>

An independent publishing system written in Blood, with WordPress 7.2
compatibility as its goal.

## Try the local journal

Install Blood 0.0.19, Clang 16+, Git and Make. From a clone, run

```sh
make demo
```

Open [Estuary](http://127.0.0.1:8080/). Read a post, follow a page link
or search the journal. The first build fetches the locked packages.
Subsequent launches keep the content in `data/demo.sqlite`. Ctrl+C stops
the server. Use `BP_PORT=8090 make demo` if port 8080 is busy.

Open [the desk](http://127.0.0.1:8080/wp-admin/) as `editor` using the
password shown once in the terminal. Create a post, try the block editor,
save a draft and publish it to the journal. If you lose the password, stop the demo, run
`bin/bloodpress demo-password` and start the demo again.

## Start with a blank site

Run `make site` and open the printed setup URL. Choose a title and an
administrator account, then sign in and publish your first entry.
The installer uses a separate SQLite file at `data/site.sqlite`.
Run the same command again to return to your site.

## Extend Bloodpress

Try the [plugin](.agents/skills/write-plugin/SKILL.md) and
[classic theme](.agents/skills/write-theme/SKILL.md) guides to run small
PHP extensions on the interpreter written in Blood. The supported language
and CMS APIs are still growing.

For an existing site see [configuration and current limits](STATUS.md).
The [repository guide](AGENTS.md) covers development and the
[parity report](parity/PARITY.md) records comparisons with another server.
Bloodpress is under development. Use a local copy of your data.

<img src="assets/brand/favicon.svg" alt="" width="18" align="left">

The [press and drop](assets/brand/README.md) use blood `#C4142F`, ink `#2A0A10`
and bone `#FFF6F0`. Bloodpress is independent of the WordPress Foundation
and Automattic.

## Licence

[GPL-2.0-or-later](LICENSE), copyright 2026 JP Caparas. See the
[bundled software and artwork notices](NOTICE.md).
