<?php
/**
 * 留言板管理后台 - 单文件
 * 功能：登录、浏览、删除单条/批量删除、批量增加留言
 * 数据：与前台共用 msg/data/msg.db
 */
declare(strict_types=1);

const ADMIN_PASS  = '123456';   // 管理密码
const PER_PAGE    = 20;
const MAX_NAME    = 20;
const MAX_EMAIL   = 60;
const MAX_MSG     = 500;
const MAX_BULK    = 200;        // 单次批量增加上限

session_start();
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');

/* ---------- 数据库 ---------- */
$dbFile = dirname(__DIR__) . '/data/msg.db';

function db(): PDO
{
    static $pdo = null;
    global $dbFile;
    if ($pdo === null) {
        $pdo = new PDO('sqlite:' . $dbFile, null, null, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $pdo->exec('PRAGMA journal_mode = WAL');
        $pdo->exec('PRAGMA busy_timeout = 5000');
        $pdo->exec('CREATE TABLE IF NOT EXISTS messages (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            name       TEXT    NOT NULL,
            email      TEXT    NOT NULL DEFAULT "",
            content    TEXT    NOT NULL,
            ip         TEXT    NOT NULL DEFAULT "",
            created_at TEXT    NOT NULL
        )');
    }
    return $pdo;
}

function h(?string $s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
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
    $t = (string)($_POST['csrf'] ?? '');
    return !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $t);
}

/* ---------- 登录状态 ---------- */
$loggedIn = !empty($_SESSION['admin_ok']);
$loginErr = '';

if (($_GET['action'] ?? '') === 'logout') {
    unset($_SESSION['admin_ok']);
    header('Location: index.php', true, 303);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'login') {
    // 简单的失败次数限制
    $tries = (int)($_SESSION['login_tries'] ?? 0);
    if ($tries >= 8) {
        $loginErr = '尝试次数过多，请关闭浏览器后重试。';
    } elseif (!csrf_ok()) {
        $loginErr = '页面已过期，请刷新后重试。';
    } elseif (hash_equals(ADMIN_PASS, (string)($_POST['password'] ?? ''))) {
        session_regenerate_id(true);
        $_SESSION['admin_ok']    = true;
        $_SESSION['login_tries'] = 0;
        $_SESSION['csrf']        = bin2hex(random_bytes(16));
        header('Location: index.php', true, 303);
        exit;
    } else {
        $_SESSION['login_tries'] = $tries + 1;
        $loginErr = '密码错误。';
    }
}

/* ---------- 登录页 ---------- */
if (!$loggedIn) {
    ?>
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>留言管理 · 登录</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    background: radial-gradient(700px 380px at 20% -10%, rgba(99,102,241,.20), transparent 60%), #f5f6fb;
    color: #1e2330;
  }
  .box { width: 100%; max-width: 360px; margin: 20px; padding: 28px;
    background: #fff; border: 1px solid #e8eaf1; border-radius: 16px;
    box-shadow: 0 12px 32px -18px rgba(30,35,48,.3); }
  h1 { font-size: 18px; margin: 0 0 4px; }
  p.sub { margin: 0 0 20px; font-size: 13px; color: #7b8394; }
  input[type=password] { width: 100%; padding: 11px 14px; font: inherit; font-size: 14px;
    border: 1.5px solid #e8eaf1; border-radius: 11px; outline: none; background: #fbfbfe; }
  input[type=password]:focus { border-color: #6366f1; background: #fff; box-shadow: 0 0 0 4px rgba(99,102,241,.13); }
  button { margin-top: 14px; width: 100%; padding: 11px; font: inherit; font-weight: 600; color: #fff;
    border: 0; border-radius: 11px; cursor: pointer;
    background: linear-gradient(120deg, #6366f1, #8b5cf6); }
  .err { margin-bottom: 14px; padding: 10px 12px; font-size: 13px;
    background: #fff1f1; color: #b4282d; border: 1px solid #ffd9da; border-radius: 10px; }
</style>
</head>
<body>
<form class="box" method="post" action="">
  <h1>留言管理</h1>
  <p class="sub">请输入管理密码</p>
  <?php if ($loginErr): ?><div class="err"><?= h($loginErr) ?></div><?php endif; ?>
  <input type="hidden" name="action" value="login">
  <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
  <input type="password" name="password" placeholder="管理密码" autofocus required>
  <button type="submit">登录</button>
</form>
</body>
</html>
    <?php
    exit;
}

/* ---------- 已登录：处理操作 ---------- */
$notice = '';
$error  = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $act = (string)($_POST['action'] ?? '');
    if (!csrf_ok()) {
        $error = '页面已过期，请刷新后重试。';
    } else {
        try {
            $pdo = db();
            switch ($act) {
                case 'delete':
                    $id = (int)($_POST['id'] ?? 0);
                    if ($id <= 0) {
                        $error = '无效的留言 ID。';
                    } else {
                        $st = $pdo->prepare('DELETE FROM messages WHERE id = ?');
                        $st->execute([$id]);
                        $notice = $st->rowCount() ? '已删除留言 #' . $id . '。' : '该留言不存在。';
                    }
                    break;

                case 'bulk_delete':
                    $ids = array_values(array_filter(
                        array_map('intval', (array)($_POST['ids'] ?? [])),
                        fn($v) => $v > 0
                    ));
                    if (!$ids) {
                        $error = '未选择任何留言。';
                    } else {
                        $in = implode(',', array_fill(0, count($ids), '?'));
                        $st = $pdo->prepare("DELETE FROM messages WHERE id IN ($in)");
                        $st->execute($ids);
                        $notice = '已删除 ' . $st->rowCount() . ' 条留言。';
                    }
                    break;

                case 'bulk_add':
                    $names    = trim((string)($_POST['names'] ?? ''));
                    $contents = trim((string)($_POST['contents'] ?? ''));
                    $email    = trim((string)($_POST['email'] ?? ''));
                    $dateFrom = trim((string)($_POST['date_from'] ?? ''));
                    $dateTo   = trim((string)($_POST['date_to'] ?? ''));

                    $nameL = $names === ''    ? [] : array_values(array_filter(
                        array_map('trim', preg_split('/\r\n|\r|\n/', $names)),
                        fn($v) => $v !== ''
                    ));
                    $contL = $contents === '' ? [] : array_values(array_map('trim', preg_split('/\r\n|\r|\n/', $contents)));
                    while ($contL && end($contL) === '') array_pop($contL);
                    while ($contL && $contL[0] === '') array_shift($contL);
                    $contL = array_values($contL);

                    $n = max(count($nameL), count($contL));
                    if ($n === 0) {
                        $error = '昵称和内容至少要各填一行。';
                        break;
                    }
                    if ($n > MAX_BULK) {
                        $error = '单次最多增加 ' . MAX_BULK . ' 条。';
                        break;
                    }
                    if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > MAX_EMAIL)) {
                        $error = '邮箱格式不正确。';
                        break;
                    }
                    $bad = [];
                    for ($i = 0; $i < $n; $i++) {
                        $nm = $nameL ? $nameL[min($i, count($nameL) - 1)] : '匿名';
                        $ct = $contL[min($i, count($contL) - 1)] ?? '';
                        if (mb_strlen($nm) > MAX_NAME) {
                            $bad[] = '第 ' . ($i + 1) . ' 行昵称过长';
                        }
                        if (mb_strlen($ct) < 2 || mb_strlen($ct) > MAX_MSG) {
                            $bad[] = '第 ' . ($i + 1) . ' 行内容需 2–' . MAX_MSG . ' 字';
                        }
                    }
                    if ($bad) {
                        $error = implode('；', array_slice($bad, 0, 3)) . (count($bad) > 3 ? ' …' : '');
                        break;
                    }

                    // 时间范围：留空则为当前时间
                    $from = $dateFrom !== '' ? strtotime($dateFrom) : false;
                    $to   = $dateTo   !== '' ? strtotime($dateTo)   : false;
                    if ($from === false) { $from = time(); }
                    if ($to === false)   { $to   = $from; }
                    if ($to < $from)     { [$from, $to] = [$to, $from]; }

                    $pdo->beginTransaction();
                    $st = $pdo->prepare('INSERT INTO messages (name, email, content, ip, created_at) VALUES (?, ?, ?, ?, ?)');
                    for ($i = 0; $i < $n; $i++) {
                        $nm = $nameL ? $nameL[min($i, count($nameL) - 1)] : '匿名';
                        $ct = $contL[min($i, count($contL) - 1)];
                        $ts = ($n > 1 && $to > $from) ? random_int($from, $to) : $from;
                        $st->execute([$nm, $email, $ct, (string)($_SERVER['REMOTE_ADDR'] ?? ''), date('Y-m-d H:i:s', $ts)]);
                    }
                    $pdo->commit();
                    $notice = '已批量增加 ' . $n . ' 条留言。';
                    break;

                default:
                    $error = '未知操作。';
            }
        } catch (Throwable $e) {
            if (isset($pdo) && $pdo->inTransaction()) {
                $pdo->rollBack();
            }
            $error = '操作失败：' . $e->getMessage();
        }
    }
}

/* ---------- 列表查询 ---------- */
$q      = trim((string)($_GET['q'] ?? ''));
$page   = max(1, (int)($_GET['p'] ?? 1));
$pdo    = db();
$where  = '';
$params = [];
if ($q !== '') {
    $where  = ' WHERE name LIKE ? OR content LIKE ?';
    $params = ['%' . $q . '%', '%' . $q . '%'];
}

$st = $pdo->prepare('SELECT COUNT(*) FROM messages' . $where);
$st->execute($params);
$total = (int)$st->fetchColumn();
$pages = max(1, (int)ceil($total / PER_PAGE));
$page  = min($page, $pages);
$offset = ($page - 1) * PER_PAGE;

$st = $pdo->prepare('SELECT * FROM messages' . $where . ' ORDER BY id DESC LIMIT ' . PER_PAGE . ' OFFSET ' . $offset);
$st->execute($params);
$messages = $st->fetchAll();
$allCount = (int)$pdo->query('SELECT COUNT(*) FROM messages')->fetchColumn();
?>
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>留言管理</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0; color: #1e2330; background: #f5f6fb; line-height: 1.6;
    font: 14px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .top {
    background: #fff; border-bottom: 1px solid #e8eaf1; padding: 12px 20px;
    display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
    position: sticky; top: 0; z-index: 5;
  }
  .top h1 { font-size: 16px; margin: 0; }
  .top .sp { flex: 1; }
  .top a { font-size: 13px; color: #6366f1; text-decoration: none; }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 22px 20px 60px; }
  .card { background: #fff; border: 1px solid #e8eaf1; border-radius: 14px; padding: 18px 20px; margin-bottom: 18px; }
  h2 { font-size: 15px; margin: 0 0 14px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
  label { display: block; font-size: 13px; font-weight: 600; color: #4b5262; margin-bottom: 5px; }
  label small { font-weight: 400; color: #8b93a3; }
  input[type=text], input[type=email], input[type=search], input[type=datetime-local], textarea {
    width: 100%; padding: 9px 12px; font: inherit; font-size: 14px; color: #1e2330;
    border: 1.5px solid #e8eaf1; border-radius: 10px; background: #fbfbfe; outline: none;
  }
  textarea { resize: vertical; min-height: 120px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 13px; }
  input:focus, textarea:focus { border-color: #6366f1; background: #fff; box-shadow: 0 0 0 4px rgba(99,102,241,.13); }
  .btn {
    appearance: none; border: 0; cursor: pointer; font: inherit; font-weight: 600; font-size: 13.5px;
    padding: 9px 18px; border-radius: 10px; color: #fff; text-decoration: none; display: inline-block;
    background: linear-gradient(120deg, #6366f1, #8b5cf6);
  }
  .btn:disabled { opacity: .5; cursor: not-allowed; }
  .btn.ghost { color: #4b5262; background: #fff; border: 1px solid #e8eaf1; }
  .btn.danger { background: #e5484d; }
  .btn.sm { padding: 4px 10px; font-size: 12.5px; border-radius: 8px; }
  .notice { padding: 10px 14px; border-radius: 10px; font-size: 13px; margin-bottom: 14px; }
  .notice.ok { background: #eefbf3; color: #11714a; border: 1px solid #cff3e0; }
  .notice.err { background: #fff1f1; color: #b4282d; border: 1px solid #ffd9da; }
  .hint { font-size: 12px; color: #8b93a3; margin-top: 5px; }

  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid #eef0f5; vertical-align: top; font-size: 13.5px; }
  th { font-size: 12.5px; color: #7b8394; font-weight: 600; background: #fafbfe; }
  th:first-child, td:first-child { width: 34px; }
  td.id { width: 52px; color: #8b93a3; font-size: 12.5px; }
  td.time { width: 150px; color: #7b8394; font-size: 12.5px; white-space: nowrap; }
  td.content { white-space: pre-wrap; word-break: break-word; }
  td.op { width: 70px; text-align: right; }
  .name { font-weight: 600; }
  .email { color: #8b93a3; font-size: 12px; }
  tr:hover td { background: #fcfcff; }
  .toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
  .toolbar .sp { flex: 1; }
  .toolbar form { margin: 0; display: flex; gap: 8px; }
  .toolbar input[type=search] { width: 220px; }
  .pager { display: flex; gap: 6px; justify-content: center; margin-top: 16px; flex-wrap: wrap; }
  .pager a, .pager span {
    min-width: 34px; height: 34px; padding: 0 10px; display: inline-flex; align-items: center; justify-content: center;
    border-radius: 9px; font-size: 13px; text-decoration: none; color: #4b5262; background: #fff; border: 1px solid #e8eaf1;
  }
  .pager .cur { color: #fff; border-color: transparent; background: linear-gradient(120deg, #6366f1, #8b5cf6); }
</style>
</head>
<body>
<div class="top">
  <h1>留言管理</h1>
  <span class="hint">共 <?= $allCount ?> 条</span>
  <span class="sp"></span>
  <a href="../index.php" target="_blank" rel="noopener">查看前台 ↗</a>
  <a href="?action=logout">退出登录</a>
</div>

<div class="wrap">

  <?php if ($notice): ?><div class="notice ok"><?= h($notice) ?></div><?php endif; ?>
  <?php if ($error): ?><div class="notice err"><?= h($error) ?></div><?php endif; ?>

  <!-- 批量增加 -->
  <section class="card">
    <h2>批量增加留言</h2>
    <form method="post" action="" id="addForm" onsubmit="return confirm('确认批量增加这些留言？');">
      <input type="hidden" name="action" value="bulk_add">
      <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
      <div class="grid">
        <div>
          <label>昵称列表 <small>每行一个，可少于内容行</small></label>
          <textarea name="names" placeholder="张三&#10;李四&#10;王五"></textarea>
        </div>
        <div>
          <label>留言内容 <small>每行一条，行数决定新增条数</small></label>
          <textarea name="contents" placeholder="第一条留言&#10;第二条留言&#10;第三条留言"></textarea>
        </div>
      </div>
      <div class="grid" style="margin-top:14px">
        <div>
          <label>邮箱 <small>选填，新增留言共用</small></label>
          <input type="email" name="email" placeholder="you@example.com">
        </div>
        <div>
          <label>发布时间范围 <small>选填，留空为当前时间</small></label>
          <div style="display:flex; gap:8px">
            <input type="datetime-local" name="date_from">
            <input type="datetime-local" name="date_to">
          </div>
        </div>
      </div>
      <div style="margin-top:14px; display:flex; align-items:center; gap:12px; flex-wrap:wrap">
        <button class="btn" type="submit">批量增加</button>
        <span class="hint">单次最多 <?= MAX_BULK ?> 条；多条时在所选时间范围内随机分配时间。</span>
      </div>
    </form>
  </section>

  <!-- 留言列表 -->
  <section class="card">
    <div class="toolbar">
      <form method="get" action="">
        <input type="search" name="q" value="<?= h($q) ?>" placeholder="搜索昵称或内容">
        <button class="btn ghost" type="submit">搜索</button>
        <?php if ($q !== ''): ?><a class="btn ghost" href="index.php">清除</a><?php endif; ?>
      </form>
      <span class="sp"></span>
      <button class="btn danger" type="submit" form="listForm" id="bulkDel" disabled
              onclick="return confirm('确认删除所选留言？此操作不可恢复。');">删除所选</button>
    </div>

    <form method="post" action="" id="listForm">
      <input type="hidden" name="action" value="bulk_delete">
      <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
      <div style="overflow-x:auto">
      <table>
        <thead>
          <tr>
            <th><input type="checkbox" id="checkAll" aria-label="全选"></th>
            <th>ID</th>
            <th>昵称</th>
            <th>内容</th>
            <th>时间</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
        <?php if (!$messages): ?>
          <tr><td colspan="6" style="text-align:center; padding:40px; color:#8b93a3">没有留言</td></tr>
        <?php else: foreach ($messages as $m): ?>
          <tr>
            <td><input type="checkbox" class="rowCheck" name="ids[]" value="<?= (int)$m['id'] ?>" aria-label="选择 #<?= (int)$m['id'] ?>"></td>
            <td class="id"><?= (int)$m['id'] ?></td>
            <td>
              <div class="name"><?= h($m['name']) ?></div>
              <?php if ($m['email'] !== ''): ?><div class="email"><?= h($m['email']) ?></div><?php endif; ?>
            </td>
            <td class="content"><?= h($m['content']) ?></td>
            <td class="time"><?= h($m['created_at']) ?></td>
            <td class="op">
              <button class="btn danger sm" type="submit" form="del-<?= (int)$m['id'] ?>"
                      onclick="return confirm('删除留言 #<?= (int)$m['id'] ?>？');">删除</button>
            </td>
          </tr>
        <?php endforeach; endif; ?>
        </tbody>
      </table>
      </div>
    </form>

    <?php foreach ($messages as $m): ?>
      <form method="post" action="" id="del-<?= (int)$m['id'] ?>" style="display:none">
        <input type="hidden" name="action" value="delete">
        <input type="hidden" name="id" value="<?= (int)$m['id'] ?>">
        <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
      </form>
    <?php endforeach; ?>

    <?php if ($pages > 1): ?>
      <nav class="pager">
        <?php if ($page > 1): ?>
          <a href="?<?= h(http_build_query(['q' => $q, 'p' => $page - 1])) ?>">‹ 上一页</a>
        <?php endif; ?>
        <?php for ($i = max(1, $page - 3), $e = min($pages, max(1, $page - 3) + 6); $i <= $e; $i++): ?>
          <?php if ($i === $page): ?>
            <span class="cur"><?= $i ?></span>
          <?php else: ?>
            <a href="?<?= h(http_build_query(['q' => $q, 'p' => $i])) ?>"><?= $i ?></a>
          <?php endif; ?>
        <?php endfor; ?>
        <?php if ($page < $pages): ?>
          <a href="?<?= h(http_build_query(['q' => $q, 'p' => $page + 1])) ?>">下一页 ›</a>
        <?php endif; ?>
      </nav>
    <?php endif; ?>
  </section>
</div>

<script>
(function () {
  var all = document.getElementById('checkAll');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.rowCheck'));
  var btn = document.getElementById('bulkDel');
  function sync() {
    var n = rows.filter(function (c) { return c.checked; }).length;
    btn.disabled = n === 0;
    btn.textContent = n ? '删除所选 (' + n + ')' : '删除所选';
    all.checked = n > 0 && n === rows.length;
    all.indeterminate = n > 0 && n < rows.length;
  }
  all.addEventListener('change', function () {
    rows.forEach(function (c) { c.checked = all.checked; });
    sync();
  });
  rows.forEach(function (c) { c.addEventListener('change', sync); });
  sync();
})();
</script>
</body>
</html>
