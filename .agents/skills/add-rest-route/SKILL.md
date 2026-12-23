---
name: add-rest-route
description: Register a custom PHP REST endpoint in Bloodpress, or extend the native route registry and validate both dispatch and discovery.
---

# Add a REST route

## Plugin endpoint

Run `make demo` in a fresh checkout and stop it once the SQLite site
is ready. This example assumes the default content directory. Keep the
same BP_DEMO_DB and BP_PORT settings and use a new plugin filename.
The loader runs trusted PHP in the Blood server process.

```sh
mkdir -p data/demo-content/plugins
cat > data/demo-content/plugins/quayside-api.php <<'PHP'
<?php
/**
 * Plugin Name: Quayside API
 */
defined('ABSPATH') || exit;

add_action('rest_api_init', function () {
    register_rest_route('quayside/v1', '/entries/(?P<id>\d+)', [
        'methods' => WP_REST_Server::READABLE,
        'permission_callback' => '__return_true',
        'args' => ['id' => ['type' => 'integer', 'minimum' => 1]],
        'callback' => function (WP_REST_Request $request) {
            $post = get_post($request['id']);
            if (!$post || $post->post_type !== 'post' || $post->post_status !== 'publish' || $post->post_password !== '') {
                return new WP_Error('entry_missing', 'No public entry here.', ['status' => 404]);
            }
            $response = rest_ensure_response([
                'number' => $post->ID,
                'title' => get_the_title($post),
                'url' => get_permalink($post),
            ]);
            $response->header('X-Collection', 'Quayside');
            return $response;
        },
    ]);
});
PHP
bin/bloodpress php-lint data/demo-content/plugins/quayside-api.php
bin/bloodpress --demo plugin activate quayside-api
```

Start `bin/bloodpress demo`. In a second terminal with the same BP_PORT
setting, check the endpoint, its input validation and discovery.

```sh
base="http://127.0.0.1:${BP_PORT:-8080}/wp-json/quayside/v1"
curl -i "$base/entries/1"
curl -i "$base/entries/0"
curl -i "$base/entries/6"
curl -i -X OPTIONS "$base/entries/1"
curl -i "$base"
```

Expect 200 with a numeric ID and an X-Collection header, 400 for zero,
404 for the draft on a newly seeded site, then two 200 responses. Check
the allowed methods and the named ID argument. The public callback
excludes private, password-protected and non-post content. For restricted
operations use a permission callback that checks the current user's
capabilities for the requested object. Test signed-in and anonymous calls.

Stop the server and run `bin/bloodpress --demo plugin deactivate quayside-api`
when finished. See the [endpoint handbook](https://developer.wordpress.org/rest-api/extending-the-rest-api/adding-custom-endpoints/)
for the public API contract. The interpreter supports a subset.

## Native endpoint

Start in `src/rest/registry.blood`. Add the path, method groups, discovery
arguments and a handler reachable from dispatch. Bind data, validate the
request, check permissions and use the shared response and error functions.
Test a missing object, malformed arguments, field selection and headers.
Compare each supported method with an independent site via `make parity`.
Do not count an advertised method as working until exercised.
