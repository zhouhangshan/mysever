<?php
declare(strict_types=1);

/* ------------------------------------------------------------------
 * 起源小说网 · 核心函数库
 * 小说数据 / 章节解析 / 静态页生成 / 打包下载
 * ---------------------------------------------------------------- */

function h(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function read_json(string $path, array $default = []): array
{
    if (!is_file($path)) {
        return $default;
    }
    $raw = @file_get_contents($path);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $default;
}

function write_json(string $path, array $data): bool
{
    $dir = dirname($path);
    if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
        return false;
    }
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($json === false) {
        return false;
    }
    return @file_put_contents($path, $json, LOCK_EX) !== false;
}

/* ----------------------------- 小说索引 ----------------------------- */

function novels_all(): array
{
    $list = read_json(NOVELS_INDEX, []);
    $clean = [];
    foreach ($list as $row) {
        if (is_array($row) && isset($row['slug']) && $row['slug'] !== '') {
            $clean[] = $row;
        }
    }
    return $clean;
}

function novels_save(array $list): void
{
    write_json(NOVELS_INDEX, array_values($list));
}

function novel_get(string $slug): ?array
{
    foreach (novels_all() as $n) {
        if ($n['slug'] === $slug) {
            return $n;
        }
    }
    return null;
}

function novel_put(array $meta): void
{
    $list = novels_all();
    foreach ($list as $i => $n) {
        if ($n['slug'] === $meta['slug']) {
            $list[$i] = $meta;
            novels_save($list);
            return;
        }
    }
    $list[] = $meta;
    novels_save($list);
}

function novel_remove(string $slug): bool
{
    $list = array_values(array_filter(novels_all(), fn($n) => $n['slug'] !== $slug));
    novels_save($list);
    $dir = NOVELS_DIR . '/' . $slug;
    if (is_dir($dir)) {
        remove_tree($dir);
    }
    return true;
}

function remove_tree(string $dir): void
{
    if (!is_dir($dir)) {
        return;
    }
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST
    );
    foreach ($it as $f) {
        $path = $f->getPathname();
        if ($f->isDir()) {
            @rmdir($path);
        } else {
            @unlink($path);
        }
    }
    @rmdir($dir);
}

/* ----------------------------- 路径工具 ----------------------------- */

function slugify(string $title): string
{
    $s = mb_strtolower(trim($title), 'UTF-8');
    $s = preg_replace('/[^\p{Han}\p{L}\p{N}]+/u', '-', $s) ?? '';
    $s = trim($s, '-');
    if ($s === '') {
        $s = 'novel';
    }
    if (mb_strlen($s, 'UTF-8') > 40) {
        $s = mb_substr($s, 0, 40, 'UTF-8');
    }
    return $s;
}

function unique_slug(string $title): string
{
    $base = slugify($title);
    $exists = array_column(novels_all(), 'slug');
    $slug = $base;
    $i = 2;
    while (in_array($slug, $exists, true)) {
        $slug = $base . '-' . $i;
        $i++;
    }
    return $slug;
}

function novel_dir(string $slug): string
{
    return NOVELS_DIR . '/' . $slug;
}

function txt_dir(string $slug): string
{
    return novel_dir($slug) . '/txt';
}

function html_dir(string $slug): string
{
    return novel_dir($slug) . '/html';
}

function download_dir(string $slug): string
{
    return novel_dir($slug) . '/download';
}

/* ----------------------------- 章节解析 ----------------------------- */

/**
 * 解析章节文件名：第 n 章-XXX.txt
 * @return array{n:int,title:string}|null
 */
function parse_chapter_name(string $filename): ?array
{
    $base = preg_replace('/\.txt$/i', '', basename($filename)) ?? '';
    $base = trim($base);
    if (!preg_match('/^第\s*([0-9]+)\s*章\s*[-－—–_]+\s*(.+)$/u', $base, $m)) {
        return null;
    }
    $n = (int) $m[1];
    $title = trim($m[2]);
    if ($n <= 0 || $title === '') {
        return null;
    }
    return ['n' => $n, 'title' => $title];
}

/** 返回按章节号升序排列的章节列表 */
function chapters(string $slug): array
{
    $dir = txt_dir($slug);
    if (!is_dir($dir)) {
        return [];
    }
    $out = [];
    foreach (scandir($dir) ?: [] as $f) {
        if ($f === '' || $f[0] === '.' || !preg_match('/\.txt$/i', $f)) {
            continue;
        }
        $p = parse_chapter_name($f);
        if ($p === null) {
            continue;
        }
        $path = $dir . '/' . $f;
        $out[] = [
            'n' => $p['n'],
            'title' => $p['title'],
            'file' => $f,
            'size' => (int) @filesize($path),
            'mtime' => (int) @filemtime($path),
        ];
    }
    usort($out, static fn($a, $b) => $a['n'] <=> $b['n']);
    return $out;
}

function chapter_file(string $slug, int $n): ?string
{
    foreach (chapters($slug) as $c) {
        if ($c['n'] === $n) {
            return txt_dir($slug) . '/' . $c['file'];
        }
    }
    return null;
}

function chapter_http_name(int $n): string
{
    return 'chapter-' . $n . '.html';
}

/* ----------------------------- 打包下载 ----------------------------- */

function build_zip(string $slug): ?string
{
    $chapters = chapters($slug);
    if (!$chapters) {
        return null;
    }
    $dir = download_dir($slug);
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    $zipPath = $dir . '/' . $slug . '.zip';
    if (is_file($zipPath)) {
        @unlink($zipPath);
    }
    if (!class_exists('ZipArchive')) {
        return null;
    }
    $zip = new ZipArchive();
    if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
        return null;
    }
    foreach ($chapters as $c) {
        $zip->addFile(txt_dir($slug) . '/' . $c['file'], $c['file']);
    }
    $zip->close();
    return is_file($zipPath) ? $zipPath : null;
}

/* ----------------------------- 静态页生成 ----------------------------- */

function chapter_text(string $slug, string $file): string
{
    $path = txt_dir($slug) . '/' . $file;
    $raw = @file_get_contents($path);
    return $raw === false ? '' : $raw;
}

/** 正文转段落 HTML */
function text_to_paragraphs(string $text): string
{
    $text = str_replace(["\r\n", "\r"], "\n", $text);
    $text = trim($text);
    if ($text === '') {
        return '<p class="empty-hint">本章暂无正文内容。</p>';
    }
    $lines = preg_split('/\n/u', $text) ?: [];
    $html = '';
    foreach ($lines as $line) {
        $t = trim($line);
        if ($t === '') {
            continue;
        }
        $html .= '<p>' . h($t) . "</p>\n";
    }
    return $html;
}

/**
 * 重建单本小说的全部静态资源：章节页、目录页、ZIP 包
 */
function regenerate_novel(string $slug): void
{
    $novel = novel_get($slug);
    if ($novel === null) {
        return;
    }
    $txt = txt_dir($slug);
    $html = html_dir($slug);
    if (!is_dir($txt)) {
        @mkdir($txt, 0775, true);
    }
    if (!is_dir($html)) {
        @mkdir($html, 0775, true);
    }

    $chapters = chapters($slug);
    $keep = [];

    foreach ($chapters as $i => $c) {
        $file = $html . '/' . chapter_http_name($c['n']);
        $keep[] = chapter_http_name($c['n']);
        $prev = $chapters[$i - 1] ?? null;
        $next = $chapters[$i + 1] ?? null;
        $body = render_chapter_body($novel, $c, $prev, $next, count($chapters), $i + 1);
        $page = page_shell(
            $novel['title'] . ' · 第' . $c['n'] . '章 ' . $c['title'],
            $body,
            '../../../',
            'index.html',
            'about.html'
        );
        @file_put_contents($file, $page, LOCK_EX);
    }

    // 清理已不存在的章节页
    foreach (glob($html . '/chapter-*.html') ?: [] as $old) {
        if (!in_array(basename($old), $keep, true)) {
            @unlink($old);
        }
    }

    // 先打包 ZIP，目录页才能正确显示下载按钮
    build_zip($slug);

    $catalog = page_shell(
        $novel['title'] . ' · 目录 · ' . SITE_NAME,
        render_catalog_body($novel, $chapters),
        '../../../',
        'index.html',
        'about.html'
    );
    @file_put_contents($html . '/index.html', $catalog, LOCK_EX);
}

/* ----------------------------- 首页静态版 ----------------------------- */

function regenerate_home_static(): void
{
    $novels = novels_all();
    usort($novels, static fn($a, $b) => strcmp((string)($b['created'] ?? ''), (string)($a['created'] ?? '')));
    $body = render_home_body($novels, 'index.html', 'about.html');
    $page = page_shell(SITE_NAME . ' · 与故事重逢', $body, '', 'index.html', 'about.html');
    @file_put_contents(APP_ROOT . '/index.html', $page, LOCK_EX);

    $about = page_shell('关于 · ' . SITE_NAME, render_about_body(), '', 'index.html', 'about.html');
    @file_put_contents(APP_ROOT . '/about.html', $about, LOCK_EX);
}

/* ----------------------------- 杂项 ----------------------------- */

function novel_stats(array $novel): int
{
    return count(chapters((string) $novel['slug']));
}

function status_label(string $status): string
{
    return $status === 'finished' ? '已完结' : '连载中';
}

function status_class(string $status): string
{
    return $status === 'finished' ? 'is-finished' : 'is-ongoing';
}

function fmt_date(?string $d): string
{
    if (!$d) {
        return '—';
    }
    $ts = strtotime($d);
    return $ts ? date('Y.m.d', $ts) : h($d);
}

function human_size(int $bytes): string
{
    if ($bytes < 1024) {
        return $bytes . ' B';
    }
    if ($bytes < 1024 * 1024) {
        return round($bytes / 1024, 1) . ' KB';
    }
    return round($bytes / 1024 / 1024, 1) . ' MB';
}
