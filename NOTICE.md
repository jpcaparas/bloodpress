# What ships with Bloodpress

Bloodpress is [GPL-2.0-or-later](LICENSE), copyright 2026 JP Caparas.
The following components retain their own licences.

## Design and browser files

The press, drop, favicon, desk icons and file icons are Bloodpress artwork
under the project licence. The logo uses outlines of Bricolage Grotesque,
copyright 2022 The Bricolage Grotesque Project Authors, under the
[SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/bricolagegrotesque/OFL.txt).
The pages use system fonts. No font files or third-party icon sets ship here.

The JavaScript in `assets/` is original Bloodpress code, including the
compatibility interfaces used by extensions. Installed themes and plugins
are separate works supplied by the site owner.

## Blood and its packages

Blood 0.0.19, including its standard library, is copyright 2026 Anomaly
and distributed under the [MIT licence](vendor/blood/LICENSE).
[The dependency lock](package.lock) pins `bsqlite`, `image`, `regex`,
`schedule`, `tls`, `tls.io` and `xml` from that release. They use the same
licence. The modified [HTTP package](vendor/http/LICENSE) is included as
source. See [the library changes](docs/blood-notes.md).

The [upstream notices](vendor/blood/THIRD-PARTY-NOTICES.md) include the
copyrights and terms for works used by Blood, including image-rs in the
image package, compression and number formatting routines. Unicode data
in the standard library and regular expression package is covered by the
[Unicode License v3](vendor/blood/UNICODE-LICENSE.txt). The upstream file
also covers tools and tests outside the Bloodpress build.

The container uses an Ubuntu base. The packages in that image carry their
own notices under `/usr/share/doc/`. Compose runs the official MariaDB
image separately. Neither proxy example embeds a proxy in Bloodpress.
