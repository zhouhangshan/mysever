<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

// ===== 错误以 JSON 返回 =====
ini_set('display_errors', '0');
error_reporting(E_ALL);
set_exception_handler(function (Throwable $e) {
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['ok' => false, 'msg' => '服务器错误：' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
    exit;
});

define('ADM_DIR', __DIR__);
define('WLY_ROOT', dirname(__DIR__));
define('ADM_SELF_REL', 'admin');
define('ADM_IS_HTTPS', (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') === '443');

date_default_timezone_set('Asia/Shanghai');

// ===== 会话 =====
$secure = ADM_IS_HTTPS;
session_name('ADM_SID');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => dirname($_SERVER['SCRIPT_NAME'] ?? '/') . '/',
    'secure'   => $secure,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

// ===== 安全响应头 =====
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store, no-cache, must-revalidate');

// ===== 工具函数 =====
function jout(array $d, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function authed(): bool
{
    if (empty($_SESSION['adm_auth'])) {
        return false;
    }
    if (time() - (int)($_SESSION['adm_time'] ?? 0) > ADM_SESSION_LIFE) {
        session_unset();
        return false;
    }
    $_SESSION['adm_time'] = time();
    return true;
}

function require_post(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        jout(['ok' => false, 'msg' => '请求方式错误'], 405);
    }
}

function require_auth(): void
{
    require_post();
    if (!authed()) {
        jout(['ok' => false, 'msg' => '登录已失效，请重新登录', 'need_login' => true], 401);
    }
    $token = $_SERVER['HTTP_X_CSRF'] ?? ($_POST['csrf'] ?? '');
    if (empty($_SESSION['adm_csrf']) || !is_string($token) || !hash_equals($_SESSION['adm_csrf'], $token)) {
        jout(['ok' => false, 'msg' => '安全校验失败，请刷新页面重试', 'need_login' => true], 403);
    }
}

// 目录大小（不跟随符号链接），并在超过限额时提前结束
function dir_size(string $dir, int $cap = PHP_INT_MAX): int
{
    $total = 0;
    $stack = [$dir];
    while ($stack) {
        $cur = array_pop($stack);
        $items = @scandir($cur);
        if ($items === false) {
            continue;
        }
        foreach ($items as $it) {
            if ($it === '.' || $it === '..') {
                continue;
            }
            $p = $cur . '/' . $it;
            if (is_link($p)) {
                continue;
            }
            if (is_dir($p)) {
                $stack[] = $p;
            } else {
                $sz = @filesize($p);
                if ($sz !== false) {
                    $total += $sz;
                    if ($total > $cap) {
                        return $total;
                    }
                }
            }
        }
    }
    return $total;
}

function wly_size(): int
{
    return dir_size(WLY_ROOT);
}

// 管理页自身占用的体积（登录清空时的保留基准）
function admin_size(): int
{
    return dir_size(ADM_DIR);
}

function fmt_size(int $b): string
{
    if ($b >= PHP_INT_MAX) {
        return '不限';
    }
    if ($b >= 1048576) {
        return round($b / 1048576, 2) . ' MB';
    }
    if ($b >= 1024) {
        return round($b / 1024, 1) . ' KB';
    }
    return $b . ' B';
}

// 将相对路径规范化为干净的相对路径；拒绝越界、绝对路径、空段与 .. 
function safe_rel(string $rel, bool $allowEmpty = true): string
{
    $rel = str_replace('\\', '/', trim($rel));
    $rel = preg_replace('#/+#', '/', $rel) ?? '';
    $rel = ltrim($rel, '/');
    if ($rel === '' || $rel === '.') {
        if ($allowEmpty) {
            return '';
        }
        throw new RuntimeException('路径不能为空');
    }
    if (strlen($rel) > 4096) {
        throw new RuntimeException('路径过长');
    }
    if (preg_match('/[\x00-\x1F\x7F]/', $rel)) {
        throw new RuntimeException('路径包含非法字符');
    }
    $parts = [];
    foreach (explode('/', $rel) as $seg) {
        if ($seg === '' || $seg === '.') {
            continue;
        }
        if ($seg === '..') {
            throw new RuntimeException('非法路径');
        }
        $parts[] = $seg;
    }
    if (! $parts) {
        if ($allowEmpty) {
            return '';
        }
        throw new RuntimeException('路径不能为空');
    }
    if ($parts[0] === ADM_SELF_REL) {
        throw new RuntimeException('管理页目录不可操作');
    }
    return implode('/', $parts);
}

function abs_path(string $rel): string
{
    return $rel === '' ? WLY_ROOT : WLY_ROOT . '/' . $rel;
}

// 真实路径必须仍在 wly 内，且不允许进入/经过管理页目录（防御符号链接逃逸）
function real_inside(string $abs, bool $mustExist = true): string
{
    $real = realpath($abs);
    $root = realpath(WLY_ROOT);
    $adm  = realpath(ADM_DIR);
    if ($root === false) {
        throw new RuntimeException('根目录不可用');
    }
    if ($mustExist && $real === false) {
        throw new RuntimeException('目标不存在');
    }
    if ($real !== false) {
        if ($real !== $root && !str_starts_with($real, $root . '/')) {
            throw new RuntimeException('目标超出允许范围');
        }
        if ($real === $adm || str_starts_with($real, $adm . '/')) {
            throw new RuntimeException('管理页目录不可操作');
        }
    }
    return $real !== false ? $real : $abs;
}

function valid_name(string $name): string
{
    $name = trim($name);
    if ($name === '' || $name === '.' || $name === '..') {
        throw new RuntimeException('名称无效');
    }
    if (strlen($name) > 200) {
        throw new RuntimeException('名称过长');
    }
    if (preg_match('/[\/\\\\\x00-\x1F\x7F:*?"<>|]/', $name)) {
        throw new RuntimeException('名称不能包含 / \\ : * ? " < > | 等字符');
    }
    return $name;
}

function is_locked(): bool
{
    return wly_size() > ADM_LOCK_SIZE;
}

// 递归删除（不跟随符号链接），拒绝触碰管理页自身
function rm_tree(string $abs): void
{
    $real = realpath($abs);
    if ($real === false) {
        return;
    }
    $adm = realpath(ADM_DIR);
    if ($real === $adm || str_starts_with($real, $adm . '/') || $adm === $real) {
        throw new RuntimeException('拒绝删除管理页目录');
    }
    if (is_link($abs) || is_file($abs)) {
        if (!@unlink($abs)) {
            throw new RuntimeException('删除失败：' . basename($abs));
        }
        return;
    }
    foreach (scandir($abs) ?: [] as $it) {
        if ($it === '.' || $it === '..') {
            continue;
        }
        rm_tree($abs . '/' . $it);
    }
    if (!@rmdir($abs)) {
        throw new RuntimeException('删除目录失败：' . basename($abs));
    }
}

// 登录超限清空：仅保留管理页目录本身，并清理其中 runtime/lock 等可重建数据
function wipe_wly(): array
{
    $deleted = 0;
    $bytes = 0;
    $adm = realpath(ADM_DIR);
    foreach (scandir(WLY_ROOT) ?: [] as $it) {
        if ($it === '.' || $it === '..') {
            continue;
        }
        $p = WLY_ROOT . '/' . $it;
        $rp = realpath($p);
        if ($rp !== false && $rp === $adm) {
            continue;
        }
        $sz = is_dir($p) && !is_link($p) ? dir_size($p) : (int)@filesize($p);
        try {
            rm_tree($p);
            $deleted++;
            $bytes += $sz;
        } catch (Throwable $e) {
            // 单项失败继续清理
        }
    }
    foreach (['runtime', 'thumbs'] as $sub) {
        $sd = ADM_DIR . '/' . $sub;
        if (is_dir($sd)) {
            foreach (scandir($sd) ?: [] as $f) {
                if ($f !== '.' && $f !== '..') {
                    @unlink($sd . '/' . $f);
                }
            }
        }
    }
    return ['deleted' => $deleted, 'bytes' => $bytes];
}

// 纯 PHP 兜底解析 ZIP（不依赖 zip 扩展）：返回 [name => string|null]（null 表示目录）
function zip_read_entries(string $file): array
{
    $fp = @fopen($file, 'rb');
    if (!$fp) {
        throw new RuntimeException('无法读取文件');
    }
    $size = filesize($file);
    // 从尾部查找 End of Central Directory（0x06054b50），最多回退 65535+22 字节
    $tailLen = min($size, 65557);
    fseek($fp, $size - $tailLen);
    $tail = fread($fp, $tailLen);
    $eocd = strrpos($tail, "PK\x05\x06");
    if ($eocd === false) {
        fclose($fp);
        throw new RuntimeException('不是有效的 ZIP 文件');
    }
    $meta = unpack('vdisk/vcdDisk/vdiskEntries/ventries/VcdSize/VcdOffset', substr($tail, $eocd + 4, 16));
    if ($meta === false) {
        fclose($fp);
        throw new RuntimeException('ZIP 目录损坏');
    }
    $entries = [];
    $cdEnd = ($size - $tailLen) + $eocd;
    $pos = $meta['cdOffset'];
    for ($i = 0; $i < $meta['entries']; $i++) {
        if ($pos + 46 > $cdEnd) {
            break;
        }
        fseek($fp, $pos);
        $h = fread($fp, 46);
        if ($h === false || strlen($h) < 46 || substr($h, 0, 4) !== "PK\x01\x02") {
            throw new RuntimeException('ZIP 目录损坏');
        }
        $c = unpack('vflags/vmethod/vmtime/vmdate/Vcrc/VcSize/VuSize/vnameLen/vextraLen/vcommentLen/vdisk/vinAttr/VoutAttr/VlocalOffset', substr($h, 8, 38));
        $name = fread($fp, $c['nameLen']);
        fseek($fp, $c['extraLen'] + $c['commentLen'], SEEK_CUR);
        if ($name === false) {
            break;
        }
        // 通用标志位 0x800：名称为 UTF-8；否则可能是 GBK（Windows 中文打包）
        if (($c['flags'] & 0x800) === 0 && function_exists('mb_check_encoding')) {
            if (!mb_check_encoding($name, 'UTF-8')) {
                $conv = @mb_convert_encoding($name, 'UTF-8', 'GBK');
                if (is_string($conv)) {
                    $name = $conv;
                }
            }
        }
        $entries[] = ['name' => $name] + $c;
        $pos += 46 + $c['nameLen'] + $c['extraLen'] + $c['commentLen'];
    }
    fclose($fp);
    return [$entries, $meta];
}

// 解压 ZIP：优先 ZipArchive，缺失扩展时纯 PHP 实现；同时把 Windows 反斜杠转为目录分隔符
function zip_extract_all(string $zipAbs, string $dstAbs): int
{
    if (class_exists('ZipArchive')) {
        $zip = new ZipArchive();
        if ($zip->open($zipAbs) !== true) {
            throw new RuntimeException('无法打开 ZIP 文件');
        }
        $count = 0;
        // 逐条解压，自行规范化名称（反斜杠 / 越界 / 绝对路径）
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $raw = $zip->getNameIndex($i);
            if ($raw === false) {
                continue;
            }
            $rel = str_replace('\\', '/', $raw);
            $rel = ltrim($rel, '/');
            if ($rel === '' || preg_match('#(^|/)\.\.(/|$)#', $rel)) {
                continue;
            }
            $target = $dstAbs . '/' . $rel;
            $real = realpath(dirname($target));
            if ($real !== false && !str_starts_with($real, $dstAbs)) {
                continue;
            }
            if (str_ends_with($rel, '/')) {
                @mkdir($target, 0755, true);
                continue;
            }
            @mkdir(dirname($target), 0755, true);
            $data = $zip->getFromIndex($i);
            if ($data === false) {
                continue;
            }
            if (@file_put_contents($target, $data) !== false) {
                $count++;
            }
        }
        $zip->close();
        return $count;
    }
    // 无 zip 扩展：纯 PHP 解析（支持 stored/deflate，不支持加密、ZIP64）
    [$entries, $meta] = zip_read_entries($zipAbs);
    $fp = fopen($zipAbs, 'rb');
    if (!$fp) {
        throw new RuntimeException('无法读取 ZIP 文件');
    }
    $count = 0;
    foreach ($entries as $e) {
        $rel = str_replace('\\', '/', $e['name']);
        $rel = ltrim($rel, '/');
        if ($rel === '' || preg_match('#(^|/)\.\.(/|$)#', $rel)) {
            continue;
        }
        $target = $dstAbs . '/' . $rel;
        $real = realpath(dirname($target));
        if ($real !== false && !str_starts_with($real, $dstAbs)) {
            continue;
        }
        if (str_ends_with($rel, '/')) {
            @mkdir($target, 0755, true);
            continue;
        }
        @mkdir(dirname($target), 0755, true);
        fseek($fp, $e['localOffset']);
        $lh = fread($fp, 30);
        if ($lh === false || strlen($lh) < 30 || substr($lh, 0, 4) !== "PK\x03\x04") {
            continue;
        }
        $l = unpack('vflags/vmethod/vmtime/vmdate/Vcrc/VcSize/VuSize/vnameLen/vextraLen', substr($lh, 6, 26));
        fseek($fp, $l['nameLen'] + $l['extraLen'], SEEK_CUR);
        $data = $l['cSize'] > 0 ? fread($fp, $l['cSize']) : '';
        if ($data === false) {
            continue;
        }
        if ($l['method'] === 8) {
            $data = @gzinflate($data);
            if ($data === false) {
                continue;
            }
        } elseif ($l['method'] !== 0) {
            continue;
        }
        if (@file_put_contents($target, $data) !== false) {
            $count++;
        }
    }
    fclose($fp);
    return $count;
}

// 纯 PHP 生成 ZIP（stored 方式，不依赖 zip 扩展）；$files 为 [归档内相对路径 => 内容]
function zip_write_stored(string $zipAbs, array $files): void
{
    $out = '';
    $central = '';
    $now = getdate();
    $dosTime = (($now['hours'] & 0x1F) << 11) | (($now['minutes'] & 0x3F) << 5) | (($now['seconds'] >> 1) & 0x1F);
    $dosDate = ((max(1980, $now['year']) - 1980) << 9) | ($now['mon'] << 5) | $now['mday'];
    foreach ($files as $rel => $data) {
        $rel = str_replace('\\', '/', (string)$rel);
        $rel = ltrim($rel, '/');
        if ($rel === '' || preg_match('#(^|/)\.\.(/|$)#', $rel)) {
            continue;
        }
        $data = (string)$data;
        $size = strlen($data);
        $crc = crc32($data);
        $offset = strlen($out);
        $local = pack('VvvvvvVVVvv', 0x04034b50, 20, 0x800, 0, $dosTime, $dosDate, $crc, $size, $size, strlen($rel), 0);
        $out .= $local . $rel . $data;
        $central .= pack('VvvvvvvVVVvvvvvVV', 0x02014b50, 20, 20, 0x800, 0, $dosTime, $dosDate, $crc, $size, $size,
            strlen($rel), 0, 0, 0, 0, 0, $offset) . $rel;
    }
    $cdOffset = strlen($out);
    $out .= $central;
    $out .= pack('VvvvvVVv', 0x06054b50, 0, 0, count($files), count($files), strlen($central), $cdOffset, 0);
    if (@file_put_contents($zipAbs, $out) === false) {
        throw new RuntimeException('无法写入 ZIP 文件');
    }
}

// 记录失败尝试
function fail_paths(): array
{
    return [__DIR__ . '/runtime/fails.json'];
}

function note_failure(): void
{
    $f = fail_paths()[0];
    $now = time();
    $data = ['count' => 0, 'first' => $now, 'lock_until' => 0];
    if (is_file($f)) {
        $j = json_decode((string)@file_get_contents($f), true);
        if (is_array($j)) {
            $data = array_merge($data, $j);
        }
    }
    if ($now - (int)$data['first'] > ADM_FAIL_WINDOW) {
        $data['count'] = 0;
        $data['first'] = $now;
    }
    $data['count'] = (int)$data['count'] + 1;
    if ($data['count'] >= ADM_MAX_FAILS) {
        $data['lock_until'] = $now + ADM_LOCK_TIME;
        $data['count'] = 0;
        $data['first'] = $now;
    }
    @file_put_contents($f, json_encode($data), LOCK_EX);
    @chmod($f, 0600);
}

function lock_left(): int
{
    $f = fail_paths()[0];
    if (!is_file($f)) {
        return 0;
    }
    $j = json_decode((string)@file_get_contents($f), true);
    $until = (int)($j['lock_until'] ?? 0);
    return max(0, $until - time());
}

function clear_failures(): void
{
    $f = fail_paths()[0];
    if (is_file($f)) {
        @unlink($f);
    }
}

function text_exts(): array
{
    return ['txt','md','markdown','log','ini','conf','cfg','json','xml','yaml','yml','html','htm','css','scss','less','js','mjs','cjs','ts','tsx','jsx','vue','php','phtml','py','rb','pl','sh','bash','bat','cmd','ps1','sql','csv','tsv','c','h','cpp','hpp','cc','cs','java','kt','go','rs','lua','swift','dart','toml','env','htaccess','gitignore','srt','vtt','php-','twig','ejs','hbs','j2','tpl','gradle','properties','makefile','dockerfile','asm','s','r','jl','tex','vue3','npmrc','editorconfig'];
}

// ===== 路由 =====
$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {
    case 'login':
        require_post();
        if (lock_left() > 0) {
            jout(['ok' => false, 'msg' => '尝试次数过多，请稍后再试'], 429);
        }
        $pwd = (string)($_POST['password'] ?? '');
        if ($pwd === '' || strlen($pwd) > 200 || !password_verify($pwd, ADM_PASSWORD_HASH)) {
            note_failure();
            jout(['ok' => false, 'msg' => '密码错误'], 401);
        }
        clear_failures();
        session_regenerate_id(true);
        $_SESSION['adm_auth'] = true;
        $_SESSION['adm_time'] = time();
        $_SESSION['adm_csrf'] = bin2hex(random_bytes(32));

        $size = wly_size();
        $wipe = null;
        if ($size > ADM_WIPE_SIZE) {
            $wipe = wipe_wly();
            $wipe['before'] = $size;
            $_SESSION['adm_wipe_notice'] = $wipe;
            $size = wly_size();
        }
        jout(['ok' => true, 'csrf' => $_SESSION['adm_csrf'], 'data' => [
            'size' => $size,
            'limit_lock' => ADM_LOCK_SIZE,
            'limit_wipe' => ADM_WIPE_SIZE,
            'max_upload' => ADM_MAX_UPLOAD,
            'wiped' => $wipe,
        ]]);

    case 'logout':
        require_post();
        session_unset();
        session_destroy();
        jout(['ok' => true]);

    case 'resume':
        // 供页面加载时恢复：仅返回是否已登录与新的 CSRF 令牌（HTTPS + SameSite=Strict 会话 Cookie）
        require_post();
        if (!authed()) {
            jout(['ok' => true, 'data' => ['auth' => false]]);
        }
        $_SESSION['adm_csrf'] = bin2hex(random_bytes(32));
        jout(['ok' => true, 'data' => ['auth' => true, 'csrf' => $_SESSION['adm_csrf'],
            'size' => wly_size(), 'limit_lock' => ADM_LOCK_SIZE, 'max_upload' => ADM_MAX_UPLOAD]]);

    case 'state':
        require_auth();
        $size = wly_size();
        $notice = $_SESSION['adm_wipe_notice'] ?? null;
        unset($_SESSION['adm_wipe_notice']);
        jout(['ok' => true, 'data' => [
            'size' => $size,
            'formatted' => fmt_size($size),
            'locked' => $size > ADM_LOCK_SIZE,
            'limit_lock' => ADM_LOCK_SIZE,
            'limit_lock_text' => fmt_size(ADM_LOCK_SIZE),
            'limit_wipe_text' => fmt_size(ADM_WIPE_SIZE),
            'max_upload' => ADM_MAX_UPLOAD,
            'max_upload_text' => fmt_size(ADM_MAX_UPLOAD),
            'edit_max_text' => fmt_size(ADM_EDIT_MAX),
            'wipe_notice' => $notice,
        ]]);

    case 'list':
        require_auth();
        $rel = safe_rel((string)($_POST['path'] ?? ''), true);
        $abs = abs_path($rel);
        real_inside($abs);
        if (!is_dir($abs)) {
            jout(['ok' => false, 'msg' => '目录不存在'], 404);
        }
        $dirs = [];
        $files = [];
        foreach (scandir($abs) ?: [] as $it) {
            if ($it === '.' || $it === '..') {
                continue;
            }
            $childRel = $rel === '' ? $it : $rel . '/' . $it;
            try {
                $childRel = safe_rel($childRel, false);
            } catch (Throwable $e) {
                continue; // 管理页自身等不可见项
            }
            $p = $abs . '/' . $it;
            $isDir = is_dir($p);
            $link = is_link($p);
            $item = [
                'name'   => $it,
                'path'   => $childRel,
                'type'   => $isDir ? 'dir' : 'file',
                'link'   => $link,
                'size'   => $isDir ? null : (int)@filesize($p),
                'mtime'  => (int)@filemtime($p),
                'perm'   => substr(sprintf('%o', @fileperms($p) ?: 0), -4),
            ];
            if ($isDir) {
                $dirs[] = $item;
            } else {
                $ext = strtolower(pathinfo($it, PATHINFO_EXTENSION));
                $item['ext'] = $ext;
                $files[] = $item;
            }
        }
        usort($dirs, fn($a, $b) => strnatcasecmp($a['name'], $b['name']));
        usort($files, fn($a, $b) => strnatcasecmp($a['name'], $b['name']));
        $crumbs = [];
        if ($rel !== '') {
            $acc = '';
            foreach (explode('/', $rel) as $seg) {
                $acc = $acc === '' ? $seg : $acc . '/' . $seg;
                $crumbs[] = ['name' => $seg, 'path' => $acc];
            }
        }
        jout(['ok' => true, 'data' => ['path' => $rel, 'crumbs' => $crumbs, 'items' => array_merge($dirs, $files)]]);

    case 'read':
        require_auth();
        $rel = safe_rel((string)($_POST['path'] ?? ''), false);
        $abs = abs_path($rel);
        real_inside($abs);
        if (!is_file($abs)) {
            jout(['ok' => false, 'msg' => '文件不存在'], 404);
        }
        $sz = (int)@filesize($abs);
        if ($sz > ADM_EDIT_MAX) {
            jout(['ok' => false, 'msg' => '文件超过 ' . fmt_size(ADM_EDIT_MAX) . '，请下载后编辑'], 400);
        }
        $raw = (string)@file_get_contents($abs);
        if (strpos($raw, "\0") !== false) {
            jout(['ok' => false, 'msg' => '二进制文件不支持在线编辑'], 400);
        }
        if (!mb_check_encoding($raw, 'UTF-8')) {
            jout(['ok' => false, 'msg' => '非 UTF-8 编码文件不支持在线编辑（可下载处理）'], 400);
        }
        jout(['ok' => true, 'data' => ['path' => $rel, 'content' => $raw, 'size' => $sz, 'mtime' => (int)@filemtime($abs)]]);

    case 'save':
        require_auth();
        $rel = safe_rel((string)($_POST['path'] ?? ''), false);
        $content = (string)($_POST['content'] ?? '');
        if (strlen($content) > ADM_EDIT_MAX) {
            jout(['ok' => false, 'msg' => '内容超过 ' . fmt_size(ADM_EDIT_MAX) . '，已拒绝保存'], 400);
        }
        $abs = abs_path($rel);
        real_inside($abs);
        if (!is_file($abs)) {
            jout(['ok' => false, 'msg' => '文件不存在'], 404);
        }
        if (!is_writable($abs)) {
            jout(['ok' => false, 'msg' => '文件不可写'], 403);
        }
        $fp = @fopen($abs, 'r+');
        if (!$fp) {
            jout(['ok' => false, 'msg' => '无法写入文件'], 500);
        }
        if (@flock($fp, LOCK_EX)) {
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, $content);
            fflush($fp);
            flock($fp, LOCK_UN);
        }
        fclose($fp);
        clearstatcache(true, $abs);
        jout(['ok' => true, 'msg' => '已保存', 'data' => ['size' => (int)@filesize($abs), 'mtime' => (int)@filemtime($abs)]]);

    case 'mkdir':
        require_auth();
        if (is_locked()) {
            jout(['ok' => false, 'msg' => 'wly 文件夹已超过 ' . fmt_size(ADM_LOCK_SIZE) . '，已关闭新建功能', 'locked' => true], 403);
        }
        $rel = safe_rel((string)($_POST['path'] ?? ''), true);
        $name = valid_name((string)($_POST['name'] ?? ''));
        $parent = abs_path($rel);
        real_inside($parent);
        if (!is_dir($parent)) {
            jout(['ok' => false, 'msg' => '上级目录不存在'], 404);
        }
        $target = $parent . '/' . $name;
        if (file_exists($target) || is_link($target)) {
            jout(['ok' => false, 'msg' => '同名文件或目录已存在'], 409);
        }
        if (!@mkdir($target, 0755)) {
            jout(['ok' => false, 'msg' => '创建目录失败'], 500);
        }
        jout(['ok' => true, 'msg' => '目录已创建']);

    case 'newfile':
        require_auth();
        if (is_locked()) {
            jout(['ok' => false, 'msg' => 'wly 文件夹已超过 ' . fmt_size(ADM_LOCK_SIZE) . '，已关闭创建功能', 'locked' => true], 403);
        }
        $rel = safe_rel((string)($_POST['path'] ?? ''), true);
        $name = valid_name((string)($_POST['name'] ?? ''));
        $parent = abs_path($rel);
        real_inside($parent);
        if (!is_dir($parent)) {
            jout(['ok' => false, 'msg' => '上级目录不存在'], 404);
        }
        $target = $parent . '/' . $name;
        if (file_exists($target) || is_link($target)) {
            jout(['ok' => false, 'msg' => '同名文件或目录已存在'], 409);
        }
        if (!@touch($target)) {
            jout(['ok' => false, 'msg' => '创建文件失败'], 500);
        }
        jout(['ok' => true, 'msg' => '文件已创建', 'data' => ['path' => $rel === '' ? $name : $rel . '/' . $name]]);

    case 'rename':
        require_auth();
        $rel = safe_rel((string)($_POST['path'] ?? ''), false);
        $name = valid_name((string)($_POST['name'] ?? ''));
        $abs = abs_path($rel);
        real_inside($abs);
        if (!file_exists($abs) && !is_link($abs)) {
            jout(['ok' => false, 'msg' => '目标不存在'], 404);
        }
        $parent = dirname($abs);
        real_inside($parent);
        $target = $parent . '/' . $name;
        if ($target === $abs) {
            jout(['ok' => true, 'msg' => '名称未变化']);
        }
        if (file_exists($target) || is_link($target)) {
            jout(['ok' => false, 'msg' => '同名文件或目录已存在'], 409);
        }
        if (!@rename($abs, $target)) {
            jout(['ok' => false, 'msg' => '重命名失败'], 500);
        }
        $newRel = dirname($rel) === '.' ? $name : dirname($rel) . '/' . $name;
        jout(['ok' => true, 'msg' => '已重命名', 'data' => ['path' => $newRel]]);

    case 'delete':
        require_auth();
        $paths = $_POST['paths'] ?? '';
        if (is_string($paths)) {
            $decoded = json_decode($paths, true);
            $paths = is_array($decoded) ? $decoded : [$paths];
        }
        if (!is_array($paths) || !$paths) {
            jout(['ok' => false, 'msg' => '请选择要删除的项目'], 400);
        }
        $done = 0;
        $errors = [];
        foreach ($paths as $p) {
            try {
                $rel = safe_rel((string)$p, false);
                $abs = abs_path($rel);
                real_inside($abs);
                if (!file_exists($abs) && !is_link($abs)) {
                    $errors[] = $rel . '：不存在';
                    continue;
                }
                rm_tree($abs);
                $done++;
            } catch (Throwable $e) {
                $errors[] = (string)$p . '：' . $e->getMessage();
            }
        }
        jout(['ok' => $done > 0, 'msg' => "已删除 {$done} 项" . ($errors ? '，失败 ' . count($errors) . ' 项' : ''),
              'data' => ['done' => $done, 'errors' => $errors]]);

    case 'upload':
        require_auth();
        if (is_locked()) {
            jout(['ok' => false, 'msg' => 'wly 文件夹已超过 ' . fmt_size(ADM_LOCK_SIZE) . '，已关闭上传功能', 'locked' => true], 403);
        }
        $rel = safe_rel((string)($_POST['path'] ?? ''), true);
        $dir = abs_path($rel);
        real_inside($dir);
        if (!is_dir($dir)) {
            jout(['ok' => false, 'msg' => '上传目录不存在'], 404);
        }
        if (empty($_FILES['files'])) {
            jout(['ok' => false, 'msg' => '未接收到文件'], 400);
        }
        $f = $_FILES['files'];
        $names = is_array($f['name']) ? $f['name'] : [$f['name']];
        $tmps  = is_array($f['tmp_name']) ? $f['tmp_name'] : [$f['tmp_name']];
        $sizes = is_array($f['size']) ? $f['size'] : [$f['size']];
        $errs  = is_array($f['error']) ? $f['error'] : [$f['error']];
        $saved = [];
        $errors = [];
        foreach ($names as $i => $rawName) {
            $err = (int)$errs[$i];
            if ($err === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            if ($err !== UPLOAD_ERR_OK) {
                $errors[] = $rawName . '：上传中断或失败（错误码 ' . $err . '）';
                continue;
            }
            $size = (int)$sizes[$i];
            if ($size > ADM_MAX_UPLOAD) {
                $errors[] = $rawName . '：超过单文件上限 ' . fmt_size(ADM_MAX_UPLOAD);
                @unlink($tmps[$i]);
                continue;
            }
            if (!is_uploaded_file($tmps[$i])) {
                $errors[] = $rawName . '：非法上传';
                continue;
            }
            try {
                $name = valid_name(basename(str_replace('\\', '/', (string)$rawName)));
            } catch (Throwable $e) {
                $errors[] = $rawName . '：' . $e->getMessage();
                @unlink($tmps[$i]);
                continue;
            }
            $target = $dir . '/' . $name;
            if (file_exists($target) || is_link($target)) {
                $errors[] = $name . '：同名文件已存在';
                @unlink($tmps[$i]);
                continue;
            }
            // 移动前再核验总量，防止并发上传突破阈值
            if (is_locked()) {
                $errors[] = $name . '：存储已超过 ' . fmt_size(ADM_LOCK_SIZE) . '，上传已关闭';
                @unlink($tmps[$i]);
                continue;
            }
            if (!@move_uploaded_file($tmps[$i], $target)) {
                $errors[] = $name . '：保存失败';
                continue;
            }
            @chmod($target, 0644);
            $saved[] = $rel === '' ? $name : $rel . '/' . $name;
        }
        $size = wly_size();
        jout([
            'ok' => (bool)$saved,
            'msg' => $saved ? ('成功上传 ' . count($saved) . ' 个文件' . ($errors ? '，失败 ' . count($errors) . ' 个' : '')) : '上传失败',
            'data' => ['saved' => $saved, 'errors' => $errors, 'size' => $size, 'formatted' => fmt_size($size), 'locked' => $size > ADM_LOCK_SIZE],
        ]);

    case 'download':
        if (!authed()) {
            http_response_code(401);
            echo '未登录';
            exit;
        }
        $rel = safe_rel((string)($_GET['path'] ?? ''), false);
        $abs = abs_path($rel);
        real_inside($abs);
        if (!is_file($abs) || is_link($abs)) {
            http_response_code(404);
            echo '文件不存在';
            exit;
        }
        $name = basename($abs);
        $size = (int)filesize($abs);
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename="' . rawurlencode($name) . '"; filename*=UTF-8\'\'' . rawurlencode($name));
        header('Content-Length: ' . $size);
        header('X-Content-Type-Options: nosniff');
        $fp = fopen($abs, 'rb');
        if ($fp) {
            while (!feof($fp)) {
                echo fread($fp, 65536);
            }
            fclose($fp);
        }
        exit;

    case 'move':
        require_auth();
        $srcPaths = $_POST['src_paths'] ?? '';
        $dstRel = safe_rel((string)($_POST['dst_path'] ?? ''), true);
        if (is_string($srcPaths)) {
            $decoded = json_decode($srcPaths, true);
            $srcPaths = is_array($decoded) ? $decoded : [$srcPaths];
        }
        if (!is_array($srcPaths) || !$srcPaths) {
            jout(['ok' => false, 'msg' => '请选择要移动的项目'], 400);
        }
        $dstAbs = abs_path($dstRel);
        real_inside($dstAbs);
        if (!is_dir($dstAbs)) {
            jout(['ok' => false, 'msg' => '目标目录不存在'], 404);
        }
        $done = 0;
        $errors = [];
        foreach ($srcPaths as $p) {
            try {
                $rel = safe_rel((string)$p, false);
                $abs = abs_path($rel);
                real_inside($abs);
                if (!file_exists($abs) && !is_link($abs)) {
                    $errors[] = $rel . '：不存在';
                    continue;
                }
                $name = basename($abs);
                $target = $dstAbs . '/' . $name;
                if (file_exists($target) || is_link($target)) {
                    $errors[] = $name . '：目标位置已存在同名项目';
                    continue;
                }
                if (!@rename($abs, $target)) {
                    $errors[] = $name . '：移动失败';
                    continue;
                }
                $done++;
            } catch (Throwable $e) {
                $errors[] = (string)$p . '：' . $e->getMessage();
            }
        }
        jout(['ok' => $done > 0, 'msg' => "已移动 {$done} 项" . ($errors ? '，失败 ' . count($errors) . ' 项' : ''),
              'data' => ['done' => $done, 'errors' => $errors]]);

    case 'extract':
        require_auth();
        $rel = safe_rel((string)($_POST['path'] ?? ''), false);
        $abs = abs_path($rel);
        real_inside($abs);
        if (!is_file($abs) || is_link($abs)) {
            jout(['ok' => false, 'msg' => '压缩包文件不存在'], 404);
        }
        $ext = strtolower(pathinfo($abs, PATHINFO_EXTENSION));
        $dstRel = (string)($_POST['dst_path'] ?? '');
        $dstAbs = $dstRel !== '' ? abs_path(safe_rel($dstRel, true)) : dirname($abs);
        real_inside($dstAbs);
        if (!is_dir($dstAbs)) {
            jout(['ok' => false, 'msg' => '解压目标目录不存在'], 404);
        }
        $result = ['extracted' => 0, 'errors' => []];
        try {
            if ($ext === 'zip') {
                $result['extracted'] = zip_extract_all($abs, $dstAbs);
            } elseif (in_array($ext, ['gz', 'tgz', 'tar'], true) || str_ends_with($abs, '.tar.gz')) {
                $phar = new PharData($abs);
                $phar->extractTo($dstAbs, null, true);
                $result['extracted'] = count($phar);
            } else {
                throw new RuntimeException('不支持的压缩格式：.' . $ext . '（支持 .zip, .tar.gz, .tgz, .tar）');
            }
            jout(['ok' => true, 'msg' => "已解压 {$result['extracted']} 个文件到 " . ($dstRel !== '' ? $dstRel : '当前目录'), 'data' => $result]);
        } catch (Throwable $e) {
            jout(['ok' => false, 'msg' => '解压失败：' . $e->getMessage()], 500);
        }

    case 'zip':
        require_auth();
        $srcPaths = $_POST['src_paths'] ?? '';
        $zipRel = safe_rel((string)($_POST['zip_path'] ?? ''), false);
        if (is_string($srcPaths)) {
            $decoded = json_decode($srcPaths, true);
            $srcPaths = is_array($decoded) ? $decoded : [$srcPaths];
        }
        if (!is_array($srcPaths) || !$srcPaths) {
            jout(['ok' => false, 'msg' => '请选择要压缩的项目'], 400);
        }
        $zipAbs = abs_path($zipRel);
        real_inside($zipAbs, false);
        if (file_exists($zipAbs) || is_link($zipAbs)) {
            jout(['ok' => false, 'msg' => '目标压缩包已存在'], 409);
        }
        $zipDir = dirname($zipAbs);
        real_inside($zipDir);
        if (!is_dir($zipDir)) {
            jout(['ok' => false, 'msg' => '目标目录不存在'], 404);
        }
        if (!is_writable($zipDir)) {
            jout(['ok' => false, 'msg' => '目标目录不可写'], 403);
        }
        $added = 0;
        $errors = [];
        // 无 zip 扩展时用纯 PHP 写入（stored 方式，兼容所有解压工具）
        $useFallback = !class_exists('ZipArchive');
        $fbData = [];
        try {
            if (!$useFallback) {
                $zip = new ZipArchive();
                if ($zip->open($zipAbs, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                    throw new RuntimeException('无法创建 ZIP 文件');
                }
            }
            foreach ($srcPaths as $p) {
                try {
                    $rel = safe_rel((string)$p, false);
                    $abs = abs_path($rel);
                    real_inside($abs);
                    if (!file_exists($abs) && !is_link($abs)) {
                        $errors[] = $rel . '：不存在';
                        continue;
                    }
                    if ($useFallback) {
                        if (is_link($abs) || is_file($abs)) {
                            $fbData[$rel] = @file_get_contents($abs);
                            if ($fbData[$rel] !== false) {
                                $added++;
                            } else {
                                $errors[] = $rel . '：读取失败';
                            }
                        } elseif (is_dir($abs)) {
                            $stack = [$abs];
                            while ($stack) {
                                $cur = array_pop($stack);
                                $items = @scandir($cur);
                                if ($items === false) continue;
                                foreach ($items as $it) {
                                    if ($it === '.' || $it === '..') continue;
                                    $child = $cur . '/' . $it;
                                    if (is_link($child)) continue;
                                    if (is_dir($child)) {
                                        $stack[] = $child;
                                    } else {
                                        $childRel = substr($child, strlen(WLY_ROOT) + 1);
                                        $data = @file_get_contents($child);
                                        if ($data === false) {
                                            $errors[] = $childRel . '：读取失败';
                                            continue;
                                        }
                                        $fbData[$childRel] = $data;
                                        $added++;
                                    }
                                }
                            }
                        }
                    } elseif (is_link($abs) || is_file($abs)) {
                        $zip->addFile($abs, $rel);
                        $added++;
                    } elseif (is_dir($abs)) {
                        $stack = [$abs];
                        while ($stack) {
                            $cur = array_pop($stack);
                            $items = @scandir($cur);
                            if ($items === false) continue;
                            foreach ($items as $it) {
                                if ($it === '.' || $it === '..') continue;
                                $child = $cur . '/' . $it;
                                if (is_link($child)) continue;
                                if (is_dir($child)) {
                                    $stack[] = $child;
                                } else {
                                    $childRel = substr($child, strlen(WLY_ROOT) + 1);
                                    $zip->addFile($child, $childRel);
                                    $added++;
                                }
                            }
                        }
                    }
                } catch (Throwable $e) {
                    $errors[] = (string)$p . '：' . $e->getMessage();
                }
            }
            if ($useFallback) {
                zip_write_stored($zipAbs, $fbData);
            } else {
                $zip->close();
            }
            if ($added === 0 && !$errors) {
                @unlink($zipAbs);
                jout(['ok' => false, 'msg' => '没有可压缩的文件'], 400);
            }
            jout(['ok' => true, 'msg' => "已创建压缩包（包含 {$added} 个文件）", 'data' => ['path' => $zipRel, 'files' => $added, 'errors' => $errors]]);
        } catch (Throwable $e) {
            if (file_exists($zipAbs)) @unlink($zipAbs);
            jout(['ok' => false, 'msg' => '压缩失败：' . $e->getMessage()], 500);
        }

    default:
        jout(['ok' => false, 'msg' => '未知操作'], 400);
}
