# Bloodpress parity

**54 passed, 70 failed** across 124 paired requests.

Both servers receive the same method, path, query, supplied headers and body. Redirects stay visible. Each row compares status, Content-Type and Location. Transport ends there. Title compares the HTML title, with a content marker when indicated. Exact compares the UTF-8 body. REST checks Allow, pagination, robots, nosniff, Link, Vary and CORS headers. JSON compares the entire decoded body, including error messages, ignoring object order. HEAD checks for empty bodies. Differences show reference first and the first divergent JSON path where applicable.

## Coverage limits

These rows are a sample. They do not certify complete route or schema coverage, authenticated writes, persistence, editor interactions, plugin behavior, scheduling, multisite or performance. HTML styling and chrome intentionally differ. No response is replayed by the product.

| Result | Request | Scope | Differences |
|---|---|---|---|
| pass | `GET /` | title |  |
| pass | `GET /oracle/site/2026/12/23/hello-world/` | title + marker |  |
| pass | `GET /oracle/site/sample-page/` | title + marker |  |
| pass | `GET /?p=1` | transport |  |
| pass | `GET /?page_id=2` | transport |  |
| pass | `GET /?page_id=3` | transport |  |
| pass | `GET /?p=99999999` | transport |  |
| pass | `GET /?s=hello` | transport |  |
| pass | `GET /?s=%27%25%5F` | transport |  |
| pass | `GET /?s=%F0%9F%8C%BF` | transport |  |
| pass | `GET /?s=%3Cscript%3E` | transport |  |
| FAIL | `GET /wrong/hello-world/` | transport | HTTP 301 vs 404, Location |
| pass | `GET /missing-92768/` | transport |  |
| FAIL | `GET /category/uncategorized/` | transport | HTTP 200 vs 404 |
| FAIL | `GET /author/admin/` | transport | HTTP 200 vs 404 |
| pass | `GET /page/999/` | transport |  |
| FAIL | `GET /wp-admin/` | transport | HTTP 302 vs 404, Location |
| FAIL | `GET /wp-login.php` | transport | HTTP 200 vs 404 |
| FAIL | `GET /xmlrpc.php` | transport | HTTP 405 vs 404, Content-Type |
| FAIL | `GET /robots.txt` | exact | body |
| FAIL | `GET /feed/` | exact | HTTP 200 vs 404, Content-Type, body |
| FAIL | `GET /comments/feed/` | exact | HTTP 200 vs 404, Content-Type, body |
| FAIL | `GET /wp-sitemap.xml` | exact | body |
| FAIL | `GET /wp-sitemap-posts-post-1.xml` | exact | body |
| FAIL | `GET /wp-json/` | REST JSON | HTTP 200 vs 404, Allow, body.name missing |
| pass | `GET /?rest_route=/wp/v2/posts` | REST JSON |  |
| FAIL | `GET /wp-json/wp/v2` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| pass | `GET /wp-json/missing/v1/route` | REST JSON |  |
| FAIL | `GET /wp-json/oembed/1.0/embed` | REST JSON | Content-Type, X-Robots-Tag, X-Content-Type-Options, Link, Vary, Access-Control-Expose-Headers, Access-Control-Allow-Headers, invalid JSON |
| FAIL | `GET /wp-json/wp-abilities/v1` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `GET /wp-json/wp-site-health/v1` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `GET /wp-json/wp-block-editor/v1` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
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
| FAIL | `GET /wp-json/wp/v2/posts?_embed=author` | REST JSON | body[0]._embedded missing |
| FAIL | `GET /wp-json/wp/v2/posts/1?_embed` | REST JSON | body._embedded missing |
| FAIL | `GET /wp-json/wp/v2/posts/1/revisions` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/posts/1/autosaves` | REST JSON | HTTP 401 vs 404, body.code value |
| pass | `GET /wp-json/wp/v2/pages` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/2` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages/3` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/pages?parent=0` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media` | REST JSON |  |
| pass | `GET /wp-json/wp/v2/media/1` | REST JSON |  |
| FAIL | `GET /wp-json/wp/v2/categories` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/categories/1` | REST JSON | HTTP 200 vs 404, Allow, body.id missing |
| FAIL | `GET /wp-json/wp/v2/tags` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/tags/1` | REST JSON | body.code value |
| FAIL | `GET /wp-json/wp/v2/comments` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/comments/1` | REST JSON | HTTP 200 vs 404, Allow, body.id missing |
| FAIL | `GET /wp-json/wp/v2/comments?post=1` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/comments?status=hold` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/search` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/search?search=hello` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/search?type=term` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/users` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/users/1` | REST JSON | HTTP 200 vs 404, Allow, body.id missing |
| FAIL | `GET /wp-json/wp/v2/users/me` | REST JSON | HTTP 401 vs 404, Allow, body.code value |
| FAIL | `GET /wp-json/wp/v2/users/1/application-passwords` | REST JSON | HTTP 501 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/types` | REST JSON | HTTP 200 vs 404, Allow, body.post missing |
| FAIL | `GET /wp-json/wp/v2/types/post` | REST JSON | HTTP 200 vs 404, Allow, body.description missing |
| FAIL | `GET /wp-json/wp/v2/types/page` | REST JSON | HTTP 200 vs 404, Allow, body.description missing |
| FAIL | `GET /wp-json/wp/v2/statuses` | REST JSON | HTTP 200 vs 404, Allow, body.publish missing |
| FAIL | `GET /wp-json/wp/v2/statuses/publish` | REST JSON | HTTP 200 vs 404, Allow, body.name missing |
| FAIL | `GET /wp-json/wp/v2/taxonomies` | REST JSON | HTTP 200 vs 404, Allow, body.category missing |
| FAIL | `GET /wp-json/wp/v2/taxonomies/category` | REST JSON | HTTP 200 vs 404, Allow, body.name missing |
| FAIL | `GET /wp-json/wp/v2/settings` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/plugins` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/themes` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/widgets` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/sidebars` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/menus` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/menu-items` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/menu-locations` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/navigation` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/templates` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/template-parts` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/blocks` | REST JSON | HTTP 200 vs 404, Allow, X-WP-Total, X-WP-TotalPages, body type |
| FAIL | `GET /wp-json/wp/v2/block-types` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/block-renderer/core/archives` | REST JSON | HTTP 400 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/block-patterns/patterns` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/font-families` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/icons` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/icon-collections` | REST JSON | HTTP 401 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/view-config` | REST JSON | HTTP 400 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/entity-actions` | REST JSON | HTTP 400 vs 404, body.code value |
| FAIL | `GET /wp-json/wp/v2/entity-fields` | REST JSON | HTTP 400 vs 404, body.code value |
| FAIL | `OPTIONS /wp-json/wp/v2/posts` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `OPTIONS /wp-json/wp/v2/posts/1` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `OPTIONS /wp-json/wp/v2/pages` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `OPTIONS /wp-json/wp/v2/comments` | REST JSON | HTTP 200 vs 404, body.namespace missing |
| FAIL | `OPTIONS /wp-json/wp/v2/users` | REST JSON | HTTP 200 vs 404, Allow, body.namespace missing |
| FAIL | `OPTIONS /wp-json/wp/v2/settings` | REST JSON | HTTP 200 vs 404, body.namespace missing |
| pass | `HEAD /wp-json/wp/v2/posts` | REST headers |  |
| pass | `GET /wp-json/wp/v2/posts (with Origin)` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts` | REST JSON |  |
| pass | `POST /wp-json/wp/v2/posts (malformed JSON)` | REST JSON |  |
