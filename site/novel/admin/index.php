<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/lib/config.php';
require_once dirname(__DIR__) . '/lib/theme.php';

/* ============================ 会话与工具 ============================ */

function admin_level(): string
{
    return (string) ($_SESSION['admin_level'] ?? '');
}

function is_logged(): bool
{
    return in_array(admin_level(), ['normal', 'super'], true);
}

function is_super(): bool
{
    return admin_level() === 'super';
}

function can_manage(array $novel): bool
{
    if (is_super()) {
        return true;
    }
    if (admin_level() !== 'normal') {
        return false;
    }
    return !empty($_SESSION['unlocked'][$novel['slug']]);
}

function flash(string $type, string $msg): void
{
    $_SESSION['flash'][] = ['type' => $type, 'msg' => $msg];
}

function take_flash(): array
{
    $all = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $all;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

function csrf_ok(): bool
{
    $token = (string) ($_POST['csrf'] ?? '');
    return $token !== '' && hash_equals((string) ($_SESSION['csrf'] ?? ''), $token);
}

function go(string $url): void
{
    header('Location: ' . $url);
    exit;
}

function post_str(string $key, string $default = ''): string
{
    return trim((string) ($_POST[$key] ?? $default));
}

/* ============================ 封面上传 ============================ */

function handle_cover(string $slug, array $file, ?string &$err): ?string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        $err = '封面上传失败（错误码 ' . (int) $file['error'] . '）';
        return null;
    }
    $info = @getimagesize($file['tmp_name']);
    if (!$info) {
        $err = '封面必须是有效的图片文件';
        return null;
    }
    $ext = match ($info[2]) {
        IMAGETYPE_JPEG => 'jpg',
        IMAGETYPE_PNG => 'png',
        IMAGETYPE_GIF => 'gif',
        IMAGETYPE_WEBP => 'webp',
        default => null,
    };
    if ($ext === null) {
        $err = '封面仅支持 JPG / PNG / GIF / WEBP';
        return null;
    }
    $dir = novel_dir($slug);
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    foreach (glob($dir . '/cover.*') ?: [] as $old) {
        @unlink($old);
    }
    $name = 'cover.' . $ext;
    if (!@move_uploaded_file($file['tmp_name'], $dir . '/' . $name)) {
        $err = '封面保存失败，请检查目录权限';
        return null;
    }
    return $name;
}

/* ============================ POST 处理 ============================ */

$action = (string) ($_POST['action'] ?? ($_GET['action'] ?? ''));
$slug = (string) ($_POST['slug'] ?? ($_GET['slug'] ?? ''));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    /* ---------- 登录 ---------- */
    if ($action === 'login') {
        $pass = post_str('password');
        if (hash_equals(ADMIN_PASS_SUPER, $pass)) {
            session_regenerate_id(true);
            $_SESSION['admin_level'] = 'super';
            $_SESSION['admin_title'] = '超级管理员';
            flash('ok', '欢迎回来，超级管理员。全部书目权限已解锁。');
            go('index.php');
        }
        if (hash_equals(ADMIN_PASS_NORMAL, $pass)) {
            session_regenerate_id(true);
            $_SESSION['admin_level'] = 'normal';
            $_SESSION['admin_title'] = '普通管理员';
            flash('ok', '登录成功，普通管理员。进入每本小说需验证其独立密码。');
            go('index.php');
        }
        flash('err', '密码不正确，请重新输入。');
        go('index.php');
    }

    /* ---------- 退出 ---------- */
    if ($action === 'logout') {
        $_SESSION = [];
        session_destroy();
        go('index.php');
    }

    if (!is_logged()) {
        flash('err', '登录状态已失效，请重新登录。');
        go('index.php');
    }

    if (!csrf_ok()) {
        flash('err', '表单已过期，请刷新页面后重试。');
        go('index.php' . ($slug !== '' ? '?slug=' . rawurlencode($slug) : ''));
    }

    /* ---------- 新建小说 ---------- */
    if ($action === 'create') {
        $title = post_str('title');
        $author = post_str('author');
        $password = post_str('novel_password');
        $errs = [];

        if ($title === '') {
            $errs[] = '小说名称不能为空';
        }
        if ($author === '') {
            $errs[] = '作者不能为空';
        }
        if (mb_strlen($password, 'UTF-8') < 8) {
            $errs[] = '独立管理密码至少 8 位';
        }

        if ($errs) {
            foreach ($errs as $e) {
                flash('err', $e);
            }
            $_SESSION['old'] = $_POST;
            go('index.php');
        }

        $newSlug = unique_slug($title);
        @mkdir(txt_dir($newSlug), 0775, true);
        @mkdir(html_dir($newSlug), 0775, true);
        @mkdir(download_dir($newSlug), 0775, true);

        $coverErr = null;
        $cover = isset($_FILES['cover']) ? handle_cover($newSlug, $_FILES['cover'], $coverErr) : null;
        if ($coverErr !== null) {
            flash('err', $coverErr);
        }

        $meta = [
            'slug' => $newSlug,
            'title' => $title,
            'author' => $author,
            'category' => post_str('category'),
            'desc' => post_str('desc'),
            'date' => post_str('date'),
            'status' => post_str('status') === 'finished' ? 'finished' : 'ongoing',
            'cover' => $cover ?? '',
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'created' => date('Y-m-d H:i:s'),
            'updated' => date('Y-m-d H:i:s'),
        ];
        novel_put($meta);
        $_SESSION['unlocked'][$newSlug] = true;
        regenerate_novel($newSlug);
        regenerate_home_static();
        flash('ok', '《' . $title . '》已创建，现在可以上传章节了。');
        go('index.php?slug=' . rawurlencode($newSlug));
    }

    /* ---------- 验证单本小说独立密码 ---------- */
    if ($action === 'unlock') {
        $novel = novel_get($slug);
        if ($novel === null) {
            flash('err', '小说不存在。');
            go('index.php');
        }
        $pass = post_str('novel_password');
        if (password_verify($pass, (string) ($novel['password_hash'] ?? ''))) {
            $_SESSION['unlocked'][$slug] = true;
            flash('ok', '独立密码验证通过，已解锁《' . $novel['title'] . '》。');
            go('index.php?slug=' . rawurlencode($slug));
        }
        flash('err', '独立密码错误，无法进入《' . $novel['title'] . '》。');
        go('index.php?slug=' . rawurlencode($slug));
    }

    $novel = novel_get($slug);
    if ($novel === null) {
        flash('err', '小说不存在或已被删除。');
        go('index.php');
    }
    if (!can_manage($novel)) {
        flash('err', '请先验证《' . $novel['title'] . '》的独立密码。');
        go('index.php?slug=' . rawurlencode($slug));
    }

    /* ---------- 保存基本信息 ---------- */
    if ($action === 'update_meta') {
        $title = post_str('title');
        $author = post_str('author');
        if ($title === '' || $author === '') {
            flash('err', '小说名称与作者均不能为空。');
            go('index.php?slug=' . rawurlencode($slug));
        }
        $novel['title'] = $title;
        $novel['author'] = $author;
        $novel['category'] = post_str('category');
        $novel['desc'] = post_str('desc');
        $novel['date'] = post_str('date');
        $novel['status'] = post_str('status') === 'finished' ? 'finished' : 'ongoing';

        $coverErr = null;
        $cover = isset($_FILES['cover']) ? handle_cover($slug, $_FILES['cover'], $coverErr) : null;
        if ($coverErr !== null) {
            flash('err', $coverErr);
        } elseif ($cover !== null) {
            $novel['cover'] = $cover;
        }

        $newPass = post_str('novel_password');
        if ($newPass !== '') {
            if (mb_strlen($newPass, 'UTF-8') < 8) {
                flash('err', '新的独立密码至少 8 位，本次未修改密码。');
            } else {
                $novel['password_hash'] = password_hash($newPass, PASSWORD_DEFAULT);
                flash('ok', '独立管理密码已更新。');
            }
        }

        $novel['updated'] = date('Y-m-d H:i:s');
        novel_put($novel);
        regenerate_novel($slug);
        regenerate_home_static();
        flash('ok', '《' . $novel['title'] . '》基本信息已保存。');
        go('index.php?slug=' . rawurlencode($slug));
    }

    /* ---------- 批量上传章节 ---------- */
    if ($action === 'upload') {
        $files = $_FILES['files'] ?? null;
        if (!$files || !isset($files['name']) || !is_array($files['name'])) {
            flash('err', '没有接收到上传文件。');
            go('index.php?slug=' . rawurlencode($slug));
        }

        $existing = [];
        foreach (chapters($slug) as $c) {
            $existing[$c['n']] = $c['file'];
        }

        $okCount = 0;
        $errors = [];
        $total = count($files['name']);

        for ($i = 0; $i < $total; $i++) {
            $name = (string) $files['name'][$i];
            $tmp = (string) $files['tmp_name'][$i];
            $errCode = (int) $files['error'][$i];
            if ($errCode === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            if ($errCode !== UPLOAD_ERR_OK) {
                $errors[] = $name . '：上传失败（错误码 ' . $errCode . '）';
                continue;
            }
            if (!preg_match('/\.txt$/i', $name)) {
                $errors[] = $name . '：只接受 .txt 文件';
                continue;
            }
            $parsed = parse_chapter_name($name);
            if ($parsed === null) {
                $errors[] = $name . '：命名不符合「第 n 章-XXX.txt」';
                continue;
            }
            $n = $parsed['n'];
            $cleanName = '第 ' . $n . ' 章-' . $parsed['title'] . '.txt';
            if (isset($existing[$n]) && $existing[$n] !== $cleanName) {
                $errors[] = $name . '：第 ' . $n . ' 章已存在（' . $existing[$n] . '），请先删除或改用同名文件覆盖';
                continue;
            }
            $dest = txt_dir($slug) . '/' . $cleanName;
            if (!is_dir(txt_dir($slug))) {
                @mkdir(txt_dir($slug), 0775, true);
            }
            if (!@move_uploaded_file($tmp, $dest)) {
                $errors[] = $name . '：保存失败，请检查目录权限';
                continue;
            }
            $existing[$n] = $cleanName;
            $okCount++;
        }

        regenerate_novel($slug);
        regenerate_home_static();

        if ($okCount > 0) {
            flash('ok', '成功导入 / 覆盖 ' . $okCount . ' 个章节，静态阅读页已重新生成。');
        }
        if ($errors) {
            flash('err', '以下文件未能导入：<ul><li>' . implode('</li><li>', array_map('h', $errors)) . '</li></ul>');
        }
        go('index.php?slug=' . rawurlencode($slug) . '#chapters');
    }

    /* ---------- 批量 / 单条删除章节 ---------- */
    if ($action === 'delete_chapters') {
        $targets = [];
        if (!empty($_POST['quick_delete'])) {
            $targets[] = (int) $_POST['quick_delete'];
        }
        foreach ((array) ($_POST['chapters'] ?? []) as $n) {
            $targets[] = (int) $n;
        }
        $targets = array_values(array_unique(array_filter($targets, fn($n) => $n > 0)));

        if (!$targets) {
            flash('err', '请先勾选要删除的章节。');
            go('index.php?slug=' . rawurlencode($slug) . '#chapters');
        }

        $deleted = 0;
        foreach ($targets as $n) {
            $path = chapter_file($slug, $n);
            if ($path !== null && is_file($path) && @unlink($path)) {
                $deleted++;
            }
        }
        regenerate_novel($slug);
        regenerate_home_static();
        flash($deleted > 0 ? 'ok' : 'err', $deleted > 0
            ? '已删除 ' . $deleted . ' 个章节文件，目录与阅读页已同步更新。'
            : '没有找到可删除的章节文件。');
        go('index.php?slug=' . rawurlencode($slug) . '#chapters');
    }

    /* ---------- 切换完结状态 ---------- */
    if ($action === 'toggle_status') {
        $novel['status'] = ($novel['status'] ?? 'ongoing') === 'finished' ? 'ongoing' : 'finished';
        $novel['updated'] = date('Y-m-d H:i:s');
        novel_put($novel);
        regenerate_novel($slug);
        regenerate_home_static();
        flash('ok', '《' . $novel['title'] . '》已切换为「' . status_label($novel['status']) . '」。');
        go('index.php?slug=' . rawurlencode($slug));
    }

    /* ---------- 在线保存章节内容 ---------- */
    if ($action === 'save_chapter') {
        $n = (int) post_str('chapter');
        $content = (string) ($_POST['content'] ?? '');
        $path = chapter_file($slug, $n);
        if ($path === null) {
            flash('err', '第 ' . $n . ' 章不存在。');
            go('index.php?slug=' . rawurlencode($slug) . '#chapters');
        }
        $content = str_replace(["\r\n", "\r"], "\n", $content);
        if (@file_put_contents($path, $content, LOCK_EX) === false) {
            flash('err', '保存失败，请检查 txt 目录权限。');
            go('index.php?action=edit&slug=' . rawurlencode($slug) . '&n=' . $n);
        }
        regenerate_novel($slug);
        regenerate_home_static();
        flash('ok', '第 ' . $n . ' 章内容已保存，阅读页已重新生成。');
        go('index.php?slug=' . rawurlencode($slug) . '#chapters');
    }

    /* ---------- 删除整本小说 ---------- */
    if ($action === 'delete_novel') {
        $title = (string) $novel['title'];
        novel_remove($slug);
        regenerate_home_static();
        flash('ok', '《' . $title . '》及其全部文件已删除。');
        go('index.php');
    }

    flash('err', '未知操作。');
    go('index.php');
}

/* ============================ 视图 ============================ */

$level = admin_level();
$flash = take_flash();

function admin_shell(string $title, string $body, bool $logged = true, string $extraHead = ''): string
{
    $css = '../assets/css/style.css';
    $js = '../assets/js/site.js';
    $level = admin_level();
    $badge = '';
    if ($logged) {
        $badge = $level === 'super'
            ? '<span class="admin-badge super">超级管理员</span>'
            : '<span class="admin-badge normal">普通管理员</span>';
    }
    $actions = '<a class="btn btn-ghost btn-sm" href="../index.php">前台首页</a>';
    if ($logged) {
        $actions .= '<form method="post" style="margin:0"><input type="hidden" name="action" value="logout"><input type="hidden" name="csrf" value="' . csrf_token() . '"><button class="btn btn-soft btn-sm" type="submit">退出登录</button></form>';
    }

    return '<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>' . h($title) . '</title>
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="' . $css . '">
' . $extraHead . '
</head>
<body class="admin-body">
<header class="admin-header">
  <div class="wrap admin-header-inner">
    <a class="brand" href="index.php">
      <span class="brand-mark">起</span>
      <span class="brand-text"><strong>' . SITE_NAME . '</strong><small>ADMIN CONSOLE</small></span>
    </a>
    <div class="admin-id">
      ' . $badge . '
      <div class="header-actions" style="display:flex;gap:8px;align-items:center">' . $actions . '</div>
    </div>
  </div>
</header>
<main class="admin-main">
  <div class="wrap">
    ' . admin_flash_html($GLOBALS['flash'] ?? []) . '
    ' . $body . '
  </div>
</main>
<div class="toast" id="toast"></div>
<script src="' . $js . '" defer></script>
</body>
</html>';
}

function admin_flash_html(array $flash): string
{
    $out = '';
    foreach ($flash as $f) {
        $type = $f['type'] === 'ok' ? 'alert-ok' : ($f['type'] === 'err' ? 'alert-err' : 'alert-info');
        $out .= '<div class="alert ' . $type . '">' . $f['msg'] . '</div>';
    }
    return $out;
}

/* ----------------------------- 登录页 ----------------------------- */

if (!is_logged()) {
    $body = '<div class="login-wrap">
      <form class="login-card" method="post" action="index.php">
        <input type="hidden" name="action" value="login">
        <input type="hidden" name="csrf" value="' . csrf_token() . '">
        <div class="login-orb">起</div>
        <h1 class="login-title">管理员登录</h1>
        <p class="login-sub">' . SITE_NAME . ' · 内容管理控制台</p>
        <div class="field">
          <label for="password">管理密码</label>
          <input class="input" id="password" name="password" type="password" placeholder="请输入管理密码" required autofocus autocomplete="current-password">
          <span class="hint">普通管理员登录后，还需验证每本小说的独立密码；超级管理员可直接管理全部书目。</span>
        </div>
        <button class="btn btn-primary btn-block" type="submit">进入后台</button>
        <p class="login-sub" style="margin:22px 0 0">仅限站长 ' . SITE_ADMIN . ' 使用</p>
      </form>
    </div>';
    echo admin_shell('登录 · ' . SITE_NAME . ' 管理后台', $body, false);
    exit;
}

/* ----------------------------- 章节编辑页 ----------------------------- */

$editN = (int) ($_GET['n'] ?? 0);
if ($action === 'edit') {
    $novel = novel_get($slug);
    if ($novel === null) {
        flash('err', '小说不存在。');
        go('index.php');
    }
    if (!can_manage($novel)) {
        go('index.php?slug=' . rawurlencode($slug));
    }
    $path = chapter_file($slug, $editN);
    if ($path === null) {
        flash('err', '章节不存在。');
        go('index.php?slug=' . rawurlencode($slug) . '#chapters');
    }
    $content = (string) @file_get_contents($path);
    $c = null;
    foreach (chapters($slug) as $ch) {
        if ($ch['n'] === $editN) {
            $c = $ch;
            break;
        }
    }

    $body = '<div class="section-tabs">
      <a class="tab-link" href="index.php">全部小说</a>
      <a class="tab-link" href="index.php?slug=' . rawurlencode($slug) . '">' . h($novel['title']) . '</a>
      <a class="tab-link is-active" href="#">编辑章节</a>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">编辑 · 第 ' . $editN . ' 章 ' . h((string) ($c['title'] ?? '')) . '</h2>
          <p class="panel-sub">文件名：<code>' . h((string) ($c['file'] ?? '')) . '</code> · 保存后自动重建静态阅读页</p>
        </div>
        <a class="btn btn-ghost btn-sm" href="index.php?slug=' . rawurlencode($slug) . '#chapters">← 返回章节列表</a>
      </div>
      <form method="post" action="index.php">
        <input type="hidden" name="action" value="save_chapter">
        <input type="hidden" name="slug" value="' . h($slug) . '">
        <input type="hidden" name="chapter" value="' . $editN . '">
        <input type="hidden" name="csrf" value="' . csrf_token() . '">
        <div class="field">
          <label>章节正文（无需包含章节名）</label>
          <textarea class="textarea tall" name="content" spellcheck="false" placeholder="直接粘贴或修改正文内容…">' . h($content) . '</textarea>
          <span class="hint">每个自然段单独一行，保存后自动排版为阅读页段落。</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" type="submit">保存并重新生成</button>
          <a class="btn btn-soft" href="index.php?slug=' . rawurlencode($slug) . '#chapters">取消</a>
        </div>
      </form>
    </div>';

    echo admin_shell('编辑章节 · ' . $novel['title'], $body);
    exit;
}

/* ----------------------------- 单本小说管理页 ----------------------------- */

if ($slug !== '') {
    $novel = novel_get($slug);
    if ($novel === null) {
        flash('err', '小说不存在。');
        go('index.php');
    }

    if (!can_manage($novel)) {
        $body = '<div class="section-tabs">
          <a class="tab-link" href="index.php">← 全部小说</a>
        </div>
        <div class="login-wrap" style="min-height:56vh">
          <form class="login-card" method="post" action="index.php">
            <input type="hidden" name="action" value="unlock">
            <input type="hidden" name="slug" value="' . h($slug) . '">
            <input type="hidden" name="csrf" value="' . csrf_token() . '">
            <div class="login-orb">🔐</div>
            <h1 class="login-title">' . h($novel['title']) . '</h1>
            <p class="login-sub">这本小说设有独立管理密码，验证后即可编辑</p>
            <div class="field">
              <label for="np">独立管理密码</label>
              <input class="input" id="np" name="novel_password" type="password" placeholder="请输入该书独立密码" required autofocus>
              <span class="hint">超级管理员无需此步骤。</span>
            </div>
            <button class="btn btn-primary btn-block" type="submit">解锁并进入</button>
          </form>
        </div>';
        echo admin_shell('验证密码 · ' . $novel['title'], $body);
        exit;
    }

    $chapters = chapters($slug);
    $cats = [];
    foreach (novels_all() as $n) {
        $c = trim((string) ($n['category'] ?? ''));
        if ($c !== '') {
            $cats[$c] = true;
        }
    }
    $catList = implode('', array_map(fn($c) => '<option value="' . h($c) . '">', array_keys($cats)));

    $rows = '';
    foreach ($chapters as $c) {
        $rows .= '<tr>
          <td><input type="checkbox" name="chapters[]" value="' . $c['n'] . '"></td>
          <td class="c-no">' . $c['n'] . '</td>
          <td class="c-title">' . h($c['title']) . '</td>
          <td class="c-file">' . h($c['file']) . '</td>
          <td class="mono">' . human_size($c['size']) . '</td>
          <td class="mono">' . date('m-d H:i', $c['mtime']) . '</td>
          <td>
            <a class="btn btn-ghost btn-xs" href="index.php?action=edit&slug=' . rawurlencode($slug) . '&n=' . $c['n'] . '">编辑</a>
            <a class="btn btn-ghost btn-xs" href="../novels/' . rawurlencode($slug) . '/html/chapter-' . $c['n'] . '.html" target="_blank">预览</a>
            <button class="btn btn-danger btn-xs" type="submit" name="quick_delete" value="' . $c['n'] . '" data-confirm="确定删除 第' . $c['n'] . '章《' . h($c['title']) . '》？此操作不可恢复。">删除</button>
          </td>
        </tr>';
    }
    if ($rows === '') {
        $rows = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:28px">还没有章节，上传 TXT 文件后会自动生成</td></tr>';
    }

    $coverThumb = trim((string) ($novel['cover'] ?? '')) !== ''
        ? '<img src="../novels/' . rawurlencode($slug) . '/' . rawurlencode((string) $novel['cover']) . '" alt="">'
        : h(mb_substr((string) $novel['title'], 0, 1, 'UTF-8'));

    $zipFile = download_dir($slug) . '/' . $slug . '.zip';
    $hasZip = is_file($zipFile);

    $body = '<div class="section-tabs">
      <a class="tab-link" href="index.php">← 全部小说</a>
      <a class="tab-link is-active" href="#">' . h($novel['title']) . '</a>
      <a class="tab-link" href="../novels/' . rawurlencode($slug) . '/html/index.html" target="_blank">前台目录 ↗</a>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
          <div class="admin-thumb">' . $coverThumb . '</div>
          <div>
            <h2 class="panel-title">' . h($novel['title']) . '</h2>
            <p class="panel-sub">作者 ' . h($novel['author']) . ' · ' . count($chapters) . ' 章 · ' . status_label((string) $novel['status']) . ' · 更新于 ' . h((string) $novel['updated']) . '</p>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <form method="post" action="index.php" class="inline-form">
            <input type="hidden" name="action" value="toggle_status">
            <input type="hidden" name="slug" value="' . h($slug) . '">
            <input type="hidden" name="csrf" value="' . csrf_token() . '">
            <button class="btn btn-soft btn-sm" type="submit">' . ($novel['status'] === 'finished' ? '改为连载中' : '标记为已完结') . '</button>
          </form>
          ' . ($hasZip ? '<a class="btn btn-ghost btn-sm" href="../novels/' . rawurlencode($slug) . '/download/' . rawurlencode($slug) . '.zip" download>下载 ZIP</a>' : '') . '
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">基本信息</h2>
          <p class="panel-sub">修改后首页与目录页会自动同步</p>
        </div>
      </div>
      <form method="post" action="index.php" enctype="multipart/form-data">
        <input type="hidden" name="action" value="update_meta">
        <input type="hidden" name="slug" value="' . h($slug) . '">
        <input type="hidden" name="csrf" value="' . csrf_token() . '">
        <div class="field-row">
          <div class="field">
            <label>小说名称</label>
            <input class="input" name="title" value="' . h((string) $novel['title']) . '" required>
          </div>
          <div class="field">
            <label>作者</label>
            <input class="input" name="author" value="' . h((string) $novel['author']) . '" required>
          </div>
        </div>
        <div class="field-row-3">
          <div class="field">
            <label>分类</label>
            <input class="input" name="category" list="catList" value="' . h((string) ($novel['category'] ?? '')) . '" placeholder="如：科幻 / 悬疑">
            <datalist id="catList">' . $catList . '</datalist>
          </div>
          <div class="field">
            <label>开本日期</label>
            <input class="input" type="date" name="date" value="' . h((string) ($novel['date'] ?? '')) . '">
          </div>
          <div class="field">
            <label>连载状态</label>
            <select class="select" name="status">
              <option value="ongoing"' . ($novel['status'] !== 'finished' ? ' selected' : '') . '>连载中</option>
              <option value="finished"' . ($novel['status'] === 'finished' ? ' selected' : '') . '>已完结</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>简介</label>
          <textarea class="textarea" name="desc" placeholder="一句话或一段话介绍这本小说…">' . h((string) ($novel['desc'] ?? '')) . '</textarea>
        </div>
        <div class="field-row">
          <div class="field">
            <label>更换封面（可选）</label>
            <input class="input" type="file" name="cover" accept="image/*">
            <span class="hint">支持 JPG / PNG / GIF / WEBP，留空则保留原封面。</span>
          </div>
          <div class="field">
            <label>重设独立密码（可选）</label>
            <input class="input" type="password" name="novel_password" placeholder="至少 8 位，留空不修改">
            <span class="hint">当前密码已加密保存，仅在需要更换时填写。</span>
          </div>
        </div>
        <button class="btn btn-primary" type="submit">保存修改</button>
      </form>
    </div>

    <div class="panel" id="chapters">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">章节管理</h2>
          <p class="panel-sub">文件名格式 <code>第 n 章-XXX.txt</code>（n 为阿拉伯数字），系统按章节号自动排序</p>
        </div>
      </div>

      <form method="post" action="index.php" enctype="multipart/form-data" style="margin-bottom:22px">
        <input type="hidden" name="action" value="upload">
        <input type="hidden" name="slug" value="' . h($slug) . '">
        <input type="hidden" name="csrf" value="' . csrf_token() . '">
        <div class="file-drop">
          <div class="file-drop-title">点击选择，或把 TXT 拖到这里</div>
          <div class="file-drop-sub">可一次选择多个文件 · 命名需为 <code>第 n 章-章节名.txt</code> · 同名同章号文件将覆盖原内容</div>
          <input type="file" name="files[]" multiple accept=".txt,text/plain">
          <div class="file-chosen"></div>
        </div>
        <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" type="submit">批量上传并生成阅读页</button>
        </div>
      </form>

      <form method="post" action="index.php">
        <input type="hidden" name="action" value="delete_chapters">
        <input type="hidden" name="slug" value="' . h($slug) . '">
        <input type="hidden" name="csrf" value="' . csrf_token() . '">
        <div class="toolbar">
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer">
            <input type="checkbox" data-check-all="chapters[]"> 全选
          </label>
          <button class="btn btn-danger btn-sm" type="submit" data-confirm="确定删除选中的章节文件？删除后静态阅读页会同步移除。">删除选中（<span data-count-for="chapters[]">0</span>）</button>
          <span class="toolbar-info">共 ' . count($chapters) . ' 章 · 静态页已同步</span>
        </div>
        <div class="table-wrap">
          <table class="chapter-table">
            <thead>
              <tr>
                <th style="width:40px"></th>
                <th style="width:64px">章号</th>
                <th>章节名</th>
                <th>文件名</th>
                <th style="width:84px">大小</th>
                <th style="width:96px">修改</th>
                <th style="width:190px">操作</th>
              </tr>
            </thead>
            <tbody>' . $rows . '</tbody>
          </table>
        </div>
      </form>
    </div>

    <div class="panel" style="border-color:rgba(255,138,181,.4);background:rgba(255,248,251,.9)">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">危险操作</h2>
          <p class="panel-sub">删除后，该小说的 TXT、HTML、封面与压缩包将一并清除</p>
        </div>
        <form method="post" action="index.php">
          <input type="hidden" name="action" value="delete_novel">
          <input type="hidden" name="slug" value="' . h($slug) . '">
          <input type="hidden" name="csrf" value="' . csrf_token() . '">
          <button class="btn btn-danger" type="submit" data-confirm="确定删除《' . h($novel['title']) . '》整本小说及全部文件？此操作不可恢复。">删除整本小说</button>
        </form>
      </div>
    </div>';

    echo admin_shell('管理 · ' . $novel['title'], $body);
    exit;
}

/* ----------------------------- 后台首页 ----------------------------- */

$novels = novels_all();
usort($novels, static fn($a, $b) => strcmp((string) ($b['created'] ?? ''), (string) ($a['created'] ?? '')));

$rows = '';
foreach ($novels as $n) {
    $nSlug = (string) $n['slug'];
    $cnt = novel_stats($n);
    $locked = !can_manage($n);
    $thumb = trim((string) ($n['cover'] ?? '')) !== ''
        ? '<img src="../novels/' . rawurlencode($nSlug) . '/' . rawurlencode((string) $n['cover']) . '" alt="">'
        : h(mb_substr((string) $n['title'], 0, 1, 'UTF-8'));
    $rows .= '<div class="novel-admin-row">
      <div class="admin-thumb">' . $thumb . '</div>
      <div class="admin-row-main">
        <p class="admin-row-title">' . h((string) $n['title']) . ' <span class="tag" style="margin-left:6px">' . h((string) ($n['category'] ?? '') !== '' ? (string) $n['category'] : '未分类') . '</span></p>
        <div class="admin-row-meta">
          <span>作者 ' . h((string) $n['author']) . '</span>
          <span class="mono">' . $cnt . ' 章</span>
          <span>' . status_label((string) $n['status']) . '</span>
          <span class="mono">开本 ' . fmt_date((string) ($n['date'] ?? '')) . '</span>
          <span class="mono">' . h((string) ($n['updated'] ?? '')) . '</span>
        </div>
      </div>
      <div class="admin-row-actions">
        <a class="btn ' . ($locked ? 'btn-soft' : 'btn-primary') . ' btn-sm" href="index.php?slug=' . rawurlencode($nSlug) . '">' . ($locked ? '🔐 输入密码' : '进入管理') . '</a>
        <a class="btn btn-ghost btn-sm" href="../novels/' . rawurlencode($nSlug) . '/html/index.html" target="_blank">预览</a>
      </div>
    </div>';
}
if ($rows === '') {
    $rows = '<div class="empty-inline">还没有小说，先创建第一本吧 ↓</div>';
}

$catList = '';
$catMap = [];
foreach ($novels as $n) {
    $c = trim((string) ($n['category'] ?? ''));
    if ($c !== '') {
        $catMap[$c] = true;
    }
}
$catList = implode('', array_map(fn($c) => '<option value="' . h($c) . '">', array_keys($catMap)));

$today = date('Y-m-d');

$body = '<div class="panel">
  <div class="panel-head">
    <div>
      <h2 class="panel-title">全部小说 · ' . count($novels) . ' 本</h2>
      <p class="panel-sub">当前身份：' . (is_super() ? '超级管理员（无独立密码限制，可管理全部书目）' : '普通管理员（每本小说需验证独立密码') . '</p>
    </div>
    <a class="btn btn-primary btn-sm" href="#create">＋ 新建小说</a>
  </div>
  <div class="novel-admin-list">' . $rows . '</div>
</div>

<div class="panel" id="create">
  <div class="panel-head">
    <div>
      <h2 class="panel-title">新建小说</h2>
      <p class="panel-sub">名称为必填；独立密码至少 8 位，创建后用于单独管理这本小说</p>
    </div>
  </div>
  <form method="post" action="index.php" enctype="multipart/form-data">
    <input type="hidden" name="action" value="create">
    <input type="hidden" name="csrf" value="' . csrf_token() . '">
    <div class="field-row">
      <div class="field">
        <label>小说名称 *</label>
        <input class="input" name="title" required placeholder="例如：星海拾遗">
      </div>
      <div class="field">
        <label>作者 *</label>
        <input class="input" name="author" required placeholder="作者笔名">
      </div>
    </div>
    <div class="field-row-3">
      <div class="field">
        <label>分类</label>
        <input class="input" name="category" list="catList2" placeholder="科幻 / 悬疑 / 都市…">
        <datalist id="catList2">' . $catList . '</datalist>
      </div>
      <div class="field">
        <label>开本日期</label>
        <input class="input" type="date" name="date" value="' . $today . '">
      </div>
      <div class="field">
        <label>连载状态</label>
        <select class="select" name="status">
          <option value="ongoing">连载中</option>
          <option value="finished">已完结</option>
        </select>
      </div>
    </div>
    <div class="field">
      <label>简介</label>
      <textarea class="textarea" name="desc" placeholder="这本小说讲了什么？一段话即可…"></textarea>
    </div>
    <div class="field-row">
      <div class="field">
        <label>封面（可选）</label>
        <input class="input" type="file" name="cover" accept="image/*">
        <span class="hint">建议 3:4 竖图，支持 JPG / PNG / GIF / WEBP。</span>
      </div>
      <div class="field">
        <label>独立管理密码 *（至少 8 位）</label>
        <input class="input" type="password" name="novel_password" required minlength="8" placeholder="例如：novel2026">
        <span class="hint">普通管理员编辑本书时需输入此密码；超级管理员可跳过。</span>
      </div>
    </div>
    <button class="btn btn-primary" type="submit">创建小说</button>
  </form>
</div>';

echo admin_shell('管理后台 · ' . SITE_NAME, $body);
