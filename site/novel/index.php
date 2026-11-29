<?php
declare(strict_types=1);

require_once __DIR__ . '/lib/config.php';
require_once __DIR__ . '/lib/theme.php';

$novels = novels_all();
usort($novels, static fn($a, $b) => strcmp((string) ($b['created'] ?? ''), (string) ($a['created'] ?? '')));

echo page_shell(
    SITE_NAME . ' · ' . SITE_TAGLINE,
    render_home_body($novels, 'index.php', 'about.php'),
    '',
    'index.php',
    'about.php'
);
