---
name: write-theme
description: Build a classic PHP theme for the Bloodpress demo and check its loop, title, CSS, comments and theme switching.
---

# Write a classic theme

Start in a fresh clone. Run `make demo` once and stop with Ctrl+C.
Use the default content directory and retain any BP_DEMO_DB and BP_PORT
settings between commands. The example writes three files under quay.
Use a different directory if that name is already in use.

```sh
mkdir -p data/demo-content/themes/quay
cat > data/demo-content/themes/quay/style.css <<'CSS'
/*
Theme Name: Quay
Version: 1.0
*/
body { max-width: 42rem; margin: 5vh auto; padding: 1.25rem; color: #142f38; font: 1.2rem/1.6 Georgia, serif }
a { color: #146461 }
article { border-top: 1px solid #adbbb9; margin-top: 2rem }
CSS
cat > data/demo-content/themes/quay/functions.php <<'PHP'
<?php
add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
});
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('quay', get_stylesheet_uri());
});
PHP
cat > data/demo-content/themes/quay/index.php <<'PHP'
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header><a href="<?= esc_url(home_url('/')); ?>"><?php bloginfo('name'); ?></a></header>
<main>
<?php if (have_posts()) : while (have_posts()) : the_post(); ?>
<article <?php post_class(); ?>>
<h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1>
<?php if (is_singular()) { the_content(); comments_template(); } else { the_excerpt(); } ?>
</article>
<?php endwhile; the_posts_navigation(); else : ?>
<p>No entries here.</p>
<?php endif; ?>
</main>
<?php wp_footer(); ?>
</body>
</html>
PHP
bin/bloodpress php-lint data/demo-content/themes/quay/*.php
bin/bloodpress --demo theme list
bin/bloodpress --demo theme activate quay
```

Run `bin/bloodpress demo`. Visit the home page and follow a post.
Check the document title, the stylesheet response and the difference
between the list excerpt and the full article. The first seeded article
has a comment. Try a missing URL as well. Add more specific files such as
`single.php` or `page.php` to change what the theme renders for a query.
See `src/extensions/templates.blood` for the current search order.

Stop the server and run `bin/bloodpress --demo theme activate folio` to
switch back. If the current theme fails during startup use
`BP_SKIP_THEMES=1 bin/bloodpress --demo theme activate folio` instead.
A syntax check does not establish that all callbacks work. Load the
affected URLs and inspect the server diagnostics for runtime failures.
