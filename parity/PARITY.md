# Bloodpress parity

**530 passed, 0 failed** across 530 paired requests.

Both servers receive the same method, path, query, supplied headers and body. Redirects stay visible. Each row compares status, Content-Type and Location. Transport ends there. Title compares the HTML title, with a content marker when indicated. Exact compares the UTF-8 body. Feed headers include Last-Modified, ETag and Link. Conditional requests reuse the reference validators. REST checks Allow, pagination, robots, nosniff, Link, Vary and CORS headers. JSON compares the entire decoded body, including error messages, ignoring object order. HEAD checks for empty bodies. Differences show reference first and the first divergent JSON path where applicable.

## REST discovery

135 of 135 reference route patterns advertise the same method sets. Missing 0, extra 0, different methods 0. This measures declarations only. Invocation and schema checks are separate rows.

## Coverage limits

These rows are a sample. They do not certify complete route or schema coverage, authenticated writes, persistence, editor interactions, plugin behavior, scheduling, multisite or performance. HTML styling and chrome intentionally differ. No response is replayed by the product.

| Result | Request | Scope | Differences |
|---|---|---|---|
| pass | `GET /` | title |  |
| pass | `GET /2026/12/23/hello-world/` | title + marker |  |
| pass | `GET /2026/12/23/hello-world/feed/` | exact + feed headers |  |
| pass | `GET /2026/12/23/hello-world/feed/atom/` | exact + feed headers |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2F2026%2F12%2F23%2Fhello-world%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2F2026%2F12%2F23%2Fhello-world%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=187` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2F2026%2F12%2F23%2Fhello-world%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=470` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2F2026%2F12%2F23%2Fhello-world%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=1800` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2F2026%2F12%2F23%2Fhello-world%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&format=xml` | exact |  |
| pass | `GET /2026/12/23/hello-world/embed/` | title + marker |  |
| pass | `GET /2026/` | title + marker |  |
| pass | `GET /2026/12/` | title + marker |  |
| pass | `GET /2026/12/23/` | title + marker |  |
| pass | `GET /?m=202612` | transport |  |
| pass | `GET /?year=2026&monthnum=12&day=23` | transport |  |
| pass | `GET /2026/12/23/page/999/` | transport |  |
| pass | `GET /sample-page/` | title + marker |  |
| pass | `GET /sample-page/feed/` | exact + feed headers |  |
| pass | `GET /sample-page/feed/atom/` | exact + feed headers |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2Fsample-page%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2Fsample-page%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=187` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2Fsample-page%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=470` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2Fsample-page%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&maxwidth=1800` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=%2Fsample-page%2F&_fields=version,provider_name,provider_url,author_name,author_url,title,type,width,height,thumbnail_url,thumbnail_width,thumbnail_height&format=xml` | exact |  |
| pass | `GET /sample-page/embed/` | title + marker |  |
| pass | `GET /?p=1` | transport |  |
| pass | `GET /?page_id=2` | transport |  |
| pass | `GET /?page_id=3` | transport |  |
| pass | `GET /?p=99999999` | transport |  |
| pass | `GET /?s=hello` | transport |  |
| pass | `GET /?s=%27%25%5F` | transport |  |
| pass | `GET /?s=%F0%9F%8C%BF` | transport |  |
| pass | `GET /?s=%3Cscript%3E` | transport |  |
| pass | `GET /wrong/hello-world/` | transport |  |
| pass | `GET /missing-92768/` | transport |  |
| pass | `GET /category/uncategorized/` | transport |  |
| pass | `GET /author/admin/` | transport |  |
| pass | `GET /page/999/` | transport |  |
| pass | `GET /wp-admin` | transport |  |
| pass | `GET /wp-admin/` | transport |  |
| pass | `GET /wp-admin/edit.php` | transport |  |
| pass | `GET /wp-admin/edit.php?post_type=page` | transport |  |
| pass | `GET /wp-admin/post-new.php` | transport |  |
| pass | `GET /wp-login.php` | transport |  |
| pass | `GET /xmlrpc.php` | transport |  |
| pass | `GET /?cat=1` | transport |  |
| pass | `GET /?cat=99999999` | transport |  |
| pass | `GET /?category_name=uncategorized` | transport |  |
| pass | `GET /category/uncategorized` | transport |  |
| pass | `GET /category/uncategorized/page/2/` | transport |  |
| pass | `GET /category/missing-92768/` | transport |  |
| pass | `GET /author/missing-92768/` | transport |  |
| pass | `GET /?author=1` | transport |  |
| pass | `GET /?author=99999999` | transport |  |
| pass | `GET /?author_name=admin` | transport |  |
| pass | `GET /tag/missing-92768/` | transport |  |
| pass | `GET /?tag=missing-92768` | transport |  |
| pass | `GET /?name=hello-world` | transport |  |
| pass | `GET /?pagename=sample-page` | transport |  |
| pass | `GET /wrong/sample-page/` | transport |  |
| pass | `GET /hello-world/` | transport |  |
| pass | `GET /sample-page` | transport |  |
| pass | `GET /search/hello/` | transport |  |
| pass | `GET /search/hello/page/2/` | transport |  |
| pass | `GET /index.php/` | transport |  |
| pass | `GET /wp-admin/themes.php` | transport |  |
| pass | `GET /wp-admin/plugins.php` | transport |  |
| pass | `GET /wp-admin/edit-comments.php` | transport |  |
| pass | `GET /wp-admin/install.php` | transport |  |
| pass | `GET /wp-admin/options-general.php` | transport |  |
| pass | `GET /wp-admin/users.php` | transport |  |
| pass | `GET /wp-admin/profile.php` | transport |  |
| pass | `GET /wp-admin/user-edit.php?user_id=1` | transport |  |
| pass | `GET /wp-admin/user-new.php` | transport |  |
| pass | `GET /wp-admin/authorize-application.php` | transport |  |
| pass | `GET /wp-login.php?action=lostpassword` | transport |  |
| pass | `GET /wp-login.php?action=retrievepassword` | transport |  |
| pass | `GET /wp-login.php?action=register` | transport |  |
| pass | `GET /wp-login.php?action=rp` | transport |  |
| pass | `GET /wp-login.php?action=resetpass` | transport |  |
| pass | `GET /wp-login.php?registration=disabled` | transport |  |
| pass | `GET /wp-login.php?checkemail=confirm` | transport |  |
| pass | `GET /wp-login.php?checkemail=registered` | transport |  |
| pass | `GET /wp-admin/options-reading.php` | transport |  |
| pass | `GET /wp-admin/options-writing.php` | transport |  |
| pass | `GET /wp-admin/options-privacy.php` | transport |  |
| pass | `GET /wp-admin/options-discussion.php` | transport |  |
| pass | `GET /wp-admin/edit-tags.php?taxonomy=category` | transport |  |
| pass | `GET /xmlrpc.php?rsd` | transport |  |
| pass | `POST /xmlrpc.php (hello)` | exact |  |
| pass | `POST /xmlrpc.php (signed addition)` | exact |  |
| pass | `POST /xmlrpc.php (wrong type)` | exact |  |
| pass | `POST /xmlrpc.php (specifications)` | exact |  |
| pass | `POST /xmlrpc.php (nested multicall)` | exact |  |
| pass | `POST /xmlrpc.php (unknown method)` | exact |  |
| pass | `POST /xmlrpc.php (truncated XML)` | exact |  |
| pass | `GET /wp-sitemap-posts-post-999999.xml` | transport |  |
| pass | `GET /wp-sitemap-taxonomies-unknown-1.xml` | transport |  |
| pass | `GET /wp-sitemap-unknown-1.xml` | transport |  |
| pass | `GET /feed/` | exact + feed headers |  |
| pass | `GET /comments/feed/` | exact + feed headers |  |
| pass | `GET /?feed=rss2` | exact + feed headers |  |
| pass | `GET /?feed=comments-rss2` | exact + feed headers |  |
| pass | `GET /feed/rss2/` | exact + feed headers |  |
| pass | `GET /feed/rss/` | exact + feed headers |  |
| pass | `GET /feed/atom/` | exact + feed headers |  |
| pass | `GET /comments/feed/atom/` | exact + feed headers |  |
| pass | `GET /?feed=atom` | exact + feed headers |  |
| pass | `GET /?feed=comments-atom` | exact + feed headers |  |
| pass | `GET /category/uncategorized/feed/atom/` | exact + feed headers |  |
| pass | `GET /author/admin/feed/atom/` | exact + feed headers |  |
| pass | `GET /?s=missing-92768&feed=atom` | exact + feed headers |  |
| pass | `GET /feed/rdf/` | exact + feed headers |  |
| pass | `GET /category/uncategorized/feed/` | exact + feed headers |  |
| pass | `GET /author/admin/feed/` | exact + feed headers |  |
| pass | `GET /?s=hello&feed=rss2` | exact + feed headers |  |
| pass | `HEAD /feed/` | feed headers |  |
| pass | `GET /feed/ (with If-None-Match)` | exact + feed headers |  |
| pass | `GET /feed/ (with If-Modified-Since)` | exact + feed headers |  |
| pass | `GET /?feed=unknown-format` | transport |  |
| pass | `GET /robots.txt` | exact |  |
| pass | `GET /?robots=1` | exact |  |
| pass | `GET /wp-sitemap.xml` | exact |  |
| pass | `GET /wp-sitemap-posts-post-1.xml` | exact |  |
| pass | `GET /wp-sitemap-posts-page-1.xml` | exact |  |
| pass | `GET /wp-sitemap-taxonomies-category-1.xml` | exact |  |
| pass | `GET /wp-sitemap-users-1.xml` | exact |  |
| pass | `GET /sitemap.xml` | exact |  |
| pass | `GET /?sitemap=index` | exact |  |
| pass | `GET /?sitemap=posts&sitemap-subtype=post&paged=1` | exact |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=not-an-entry` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=https%3A%2F%2Freader.example%2Foutside%2F` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&url=` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/proxy` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/proxy&url=http%3A%2F%2Freader.example%2F` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&format=xml` | exact |  |
| pass | `GET /?rest_route=/oembed/1.0/embed&format=xml&url=not-an-entry` | exact |  |
| pass | `GET /?rest_route=/oembed/1.0` | REST JSON |  |
| pass | `GET /wp-json/` | REST JSON |  |
| pass | `GET /?rest_route=/wp/v2/posts` | REST JSON |  |
| pass | `GET /wp-json/wp/v2` | REST JSON |  |
| pass | `GET /wp-json/missing/v1/route` | REST JSON |  |
| pass | `GET /wp-json/oembed/1.0/embed` | REST JSON |  |
| pass | `GET /wp-json/wp-abilities/v1` | REST JSON |  |
| pass | `GET /wp-json/wp-site-health/v1` | REST JSON |  |
| pass | `GET /wp-json/wp-block-editor/v1` | REST JSON |  |
| pass | `GET /index.php/wp-json/oembed/1.0/embed` | REST JSON |  |
| pass | `GET /?rest_route=/oembed/1.0/embed` | REST JSON |  |
| pass | `GET /index.php/wp-json/wp/v2/posts` | REST JSON |  |
| pass | `GET /wp-json/wp-site-health/v1/tests/https-status` | REST JSON |  |
| pass | `GET /wp-json/wp-block-editor/v1/export` | REST JSON |  |
| pass | `GET /wp-json/wp-abilities/v1/abilities` | REST JSON |  |
| pass | `GET /wp-json/wp-abilities/v1/categories` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/-1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/99999999` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?search=Hello` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?search=%25%5F%27` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?search=%C3%A9` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?slug=hello-world` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?status=draft` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?status=any` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?offset=80` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?include=1,2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?exclude=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?categories=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?tags=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=1&page=2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=101` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?page=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?order=sideways` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?orderby=bogus` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?before=nope` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=1&per_page=2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_fields=id,title.rendered,content` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_fields=id,link,slug` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_embed=author` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1?_embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1/revisions` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1/autosaves` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1/revisions/3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1/autosaves/3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/2/revisions` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/3/autosaves` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages?parent=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?media_type=document` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?media_type=image,video` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?media_type=image,invalid` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?mime_type=image%2Fjpeg` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?status=inherit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?status=publish` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?status=any` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?parent=bad` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media?parent=1&orderby=menu_order` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media/99999999?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/tags` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/tags/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?post=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?status=hold` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/search` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/search?search=hello` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/search?type=term` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/me` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/1/application-passwords` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/me/application-passwords` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/99999999/application-passwords` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/1/application-passwords/introspect` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/me/application-passwords/abc` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types/post` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types/page` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/statuses` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/statuses/publish` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/taxonomies` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/taxonomies/category` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/settings` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/plugins` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/themes` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/widgets` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/sidebars` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/menus` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/menu-items` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/menu-locations` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/navigation` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/templates` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/template-parts` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/blocks` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-types` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-renderer/core/archives` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-patterns/patterns` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/font-families` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/icons` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/icon-collections` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/view-config` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/entity-actions` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/entity-fields` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=nan` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=-1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?per_page=1.5` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?orderby=include` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?orderby=relevance` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?exclude=abc` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?author=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?context=bad` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?include%5B%5D=1&include%5B%5D=99` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?after=2021-01-01T00:00:00Z&_fields=id` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_fields=id,_links.self` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?context=embed&_fields=id,slug` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_envelope=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/1?_envelope=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/navigation?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/navigation?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments/0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?post=3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?type=pingback` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?author=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?search=Hi` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments/1?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?status%5B%5D=hold` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?post=x` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?post=99999999` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?author_email=invalid` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?orderby=bad` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?type=note` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/comments?status=all&context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?roles=editor` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/1?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/me?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users/99999999?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?orderby=wrong` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?who=notauthor` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?has_published_posts=true` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?has_published_posts=page` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?has_published_posts=weird` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?has_published_posts=attachment` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?capabilities=publish_posts` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?search_columns=name` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?search_columns%5B%5D=display_name&search=adm` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?orderby=email` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?orderby=registered_date` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?orderby=url` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?orderby=include` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/users?who=authors` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?hide_empty=bad` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?parent=none` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?orderby=invalid` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories/99999?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=xyz` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=-1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=99999999` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/tags?post=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/tags?post=2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/wp_pattern_category?post=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?post=1&context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories?include=1&hide_empty=1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/tags?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/wp_pattern_category?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/categories/1?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/search?type=bad` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/search?type=post-format` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types/attachment` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types/post?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/types/missing` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/statuses/draft` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/statuses/missing` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/statuses?context=embed` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/taxonomies?type=page` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/taxonomies/post_tag` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/taxonomies/missing` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/wp_pattern_category` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/widget-types` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-patterns/categories` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/font-collections` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-directory/search` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pattern-directory/patterns` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/block-renderer/core/latest-posts?context=edit` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts/0/revisions` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/global-styles/1` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/global-styles/1/revisions` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/global-styles/1/revisions/999999` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/global-styles/themes/folio` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/global-styles/themes/folio/variations` | REST JSON |  |
| pass | `OPTIONS /wp-json/batch/v1` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"method":"GET","path":"/wp/v2/posts"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":"bad"}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":22}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts","body":"no"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts","headers":{"X-Z":[1,"ok"]}}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"validation":"bad","requests":[{"path":"/wp/v2/posts"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"validation":"bad","requests":[{"method":"bad","path":"/wp/v2/posts"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts"},{"path":"/wp/v2/posts/1","body":{"title":1}},{"path":"/wp/v2/comments"},{"path":"/missing"},{"path":"/batch/v1"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"validation":"require-all-validate","requests":[{"path":"/wp/v2/posts"},{"path":"/wp/v2/posts/1","body":{"status":"illegal"}},{"path":"/wp/v2/comments"},{"path":"/missing"},{"path":"/batch/v1"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"validation":"require-all-validate","requests":[{"path":"/wp/v2/posts","body":{"status":"draft"}},{"path":"/wp/v2/categories","body":{"name":"No change"}}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/users"},{"path":"/wp/v2/categories"},{"path":"/wp/v2/posts/9999999","method":"DELETE"},{"path":"/wp/v2/settings"},{"path":"/wp/v2/posts","method":"PUT"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"wp/v2/posts"},{"path":"/wp/v2/posts/1?status=bad"},{"method":"PATCH","path":"/wp/v2/posts/1/","body":{"date":"bad"}}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts","method":"DELETE"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/global-styles/1"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts","body":{"categories":["x"]},"headers":{"X-Header":"hi"}}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"validation":"require-all-validate","requests":[{"path":"/wp/v2/posts","body":{"status":"illegal"}},{"path":"/wp/v2/posts"},{"path":"/wp/v2/posts/99999999","method":"DELETE"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[{"path":"/wp/v2/posts/1?force=nothing","method":"DELETE"},{"path":"/wp/v2/posts/1","method":"PATCH","body":{"status":"bad"}},{"path":"/wp/v2/posts/1","method":"DELETE"},{"path":"/wp/v2/categories/1","method":"DELETE"}]}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":null}` | REST JSON |  |
| pass | `POST /wp-json/batch/v1 {"requests":[],"validation":false}` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/pages` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/pages/2` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/media` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/media/999` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/blocks` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/navigation` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/menu-items` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users/me` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/comments` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/comments/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/categories` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/categories/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/tags` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/tags/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/wp_pattern_category` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/menus` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/search` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/settings` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/types` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/taxonomies` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/statuses` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts/1/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts/1/autosaves` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts/1/revisions/100` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/posts/1/autosaves/100` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/pages/2/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/pages/2/autosaves` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/navigation/1/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/blocks/1/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/menu-items/1/autosaves` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/templates` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/templates/lookup` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/templates/demo//single` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/templates/demo//single/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/templates/demo//single/autosaves` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/template-parts` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/global-styles/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/global-styles/1/revisions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/global-styles/1/revisions/3` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/global-styles/themes/folio` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users/1/application-passwords` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users/1/application-passwords/introspect` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/users/1/application-passwords/abc` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/media/999/post-process` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/media/999/edit` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widgets` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widgets/text-1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/sidebars` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/sidebars/first` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widget-types` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widget-types/archives` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widget-types/archives/encode` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/widget-types/archives/render` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-collections` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-collections/google-fonts` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-families` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-families/1` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-families/1/font-faces` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/font-families/1/font-faces/2` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/plugins` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/plugins/sample` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/icons` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/icons/core` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/icons/core/add` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/icon-collections` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/icon-collections/core` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/menu-locations` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/menu-locations/top` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-renderer/core/paragraph` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-directory/search` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/pattern-directory/patterns` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-patterns/patterns` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-patterns/categories` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-types` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-types/core` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/block-types/core/paragraph` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/themes` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/themes/folio` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/view-config` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/entity-actions` | REST JSON |  |
| pass | `OPTIONS /wp-json/wp/v2/entity-fields` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/pages {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts/1 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/pages/2 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/pages/3 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts/99999999 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/comments {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts/1/autosaves {}` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/posts/99999999` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/pages/99999999` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/posts/1/revisions/99999999` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"id":2}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"title":"Draft","status":"illegal"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"date":"invalid"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"categories":["x"]}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"featured_media":"z"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"slug":4}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"sticky":"yes"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts {"comment_status":"bad","ping_status":"bad"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media {"id":2}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media {"status":"inherit"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media {"post":9999999}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media {"title":42,"alt_text":false,"post":"abc"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/1 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/9999999/edit {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/9999999/edit {"src":"https://example.test/image.jpg"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/9999999/post-process {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/9999999/post-process {"action":"other"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/media/9999999/post-process {"action":"create-image-subsizes"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users {"email":"invalid"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/99999999 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/me {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1 {"email":"not-valid"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1 {"description":123,"name":1}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1 {"locale":"unknown"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1 {"roles":"invalid"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/99999 {"email":"invalid"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/me/application-passwords {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1/application-passwords {"name":true}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/users/1/application-passwords {"name":"Local notebook","app_id":"wrong"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/settings {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/settings {"email":"invalid","default_comment_status":"disabled"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/settings {"use_smilies":42}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/settings {"default_post_format":0}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/settings {"title":false,"description":[],"language":22}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/categories {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/tags {"name":12}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/categories {"name":"Sample","parent":"wrong"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/categories {"name":"Sample"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/tags {"name":"Sample"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/wp_pattern_category {"name":"Sample"}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/categories/1 {}` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/categories/99999999 {}` | REST JSON |  |
| pass | `PATCH /wp-json/wp/v2/users/1/application-passwords/abc {}` | REST JSON |  |
| pass | `PATCH /wp-json/wp/v2/settings {"posts_per_page":"none"}` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/media/9999999` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/media/9999999?force=wrong` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/users/me` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/users/99999` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/users/99999?reassign=1&force=true` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/users/99999?reassign=bad` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/categories/1?force=bad` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/tags/9999999` | REST JSON |  |
| pass | `DELETE /wp-json/wp/v2/categories/9999999` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/posts?_wpnonce=unavailable` | REST JSON |  |
| pass | `HEAD /wp-json/wp/v2/posts` | REST headers |  |
| pass | `GET /wp-json/wp/v2/posts (with Origin)` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts (malformed JSON)` | REST JSON |  |
