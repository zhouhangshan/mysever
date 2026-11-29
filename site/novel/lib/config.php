<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

define('SITE_NAME', '起源小说网');
define('SITE_EN', 'ORIGIN NOVELS');
define('SITE_TAGLINE', '把喜欢的故事，安放在星海里');
define('SITE_ADMIN', '@HansonZou');
define('MAIN_SITE', 'https://zhouhangshan.github.io');
define('SITE_YEAR', '2026');

define('APP_ROOT', dirname(__DIR__));
define('DATA_DIR', APP_ROOT . '/data');
define('NOVELS_DIR', APP_ROOT . '/novels');
define('NOVELS_INDEX', DATA_DIR . '/novels.json');

define('ADMIN_PASS_NORMAL', '123456');
define('ADMIN_PASS_SUPER', '081107');

require_once __DIR__ . '/functions.php';
