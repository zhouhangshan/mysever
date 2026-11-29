<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/config.php';
require_once __DIR__ . '/lib/theme.php';

echo page_shell(
    '关于 · ' . SITE_NAME,
    render_about_body(),
    '',
    'about.php',
    'about.php'
);
