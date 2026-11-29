<?php
/**
 * 留言板 - 单文件应用
 * 数据存储：SQLite（msg/data/msg.db），无需数据库账号
 */
declare(strict_types=1);

const MAX_NAME   = 20;
const MAX_EMAIL  = 60;
const MAX_MSG    = 500;
const PER_PAGE   = 8;
const RATE_SECS  = 20;          // 同一访客最短留言间隔（秒）

session_start();
header('X-Content-Type-Options: nosniff');

/* ---------- 数据库 ---------- */
$dbFile = __DIR__ . '/data/msg.db';
if (!is_dir(dirname($dbFile))) {
    mkdir(dirname($dbFile), 0755, true);
}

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

/* ---------- 工具 ---------- */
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

function client_ip(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

function time_ago(string $datetime): string
{
    $t = strtotime($datetime);
    if ($t === false) {
        return $datetime;
    }
    $d = time() - $t;
    if ($d < 60)     return '刚刚';
    if ($d < 3600)   return intdiv($d, 60) . ' 分钟前';
    if ($d < 86400)  return intdiv($d, 3600) . ' 小时前';
    if ($d < 2592000) return intdiv($d, 86400) . ' 天前';
    return date('Y-m-d', $t);
}

/* ---------- 处理留言提交 ---------- */
$errors = [];
$old    = ['name' => '', 'email' => '', 'content' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old['name']    = trim((string)($_POST['name'] ?? ''));
    $old['email']   = trim((string)($_POST['email'] ?? ''));
    $old['content'] = trim((string)($_POST['content'] ?? ''));
    $token          = (string)($_POST['csrf'] ?? '');
    $honeypot       = trim((string)($_POST['website'] ?? ''));   // 机器人陷阱字段

    if (!hash_equals($_SESSION['csrf'] ?? '', $token) || empty($_SESSION['csrf'])) {
        $errors[] = '页面已过期，请刷新后重试。';
    } elseif ($honeypot !== '') {
        $errors[] = '提交被拒绝。';
    }

    if (!$errors) {
        if ($old['name'] === '') {
            $errors['name'] = '请填写昵称。';
        } elseif (mb_strlen($old['name']) > MAX_NAME) {
            $errors['name'] = '昵称不能超过 ' . MAX_NAME . ' 个字符。';
        }
        if ($old['email'] !== '' && (!filter_var($old['email'], FILTER_VALIDATE_EMAIL) || mb_strlen($old['email']) > MAX_EMAIL)) {
            $errors['email'] = '邮箱格式不正确。';
        }
        if (mb_strlen($old['content']) < 2) {
            $errors['content'] = '留言内容至少 2 个字符。';
        } elseif (mb_strlen($old['content']) > MAX_MSG) {
            $errors['content'] = '留言内容不能超过 ' . MAX_MSG . ' 个字符。';
        }
        $last = (int)($_SESSION['last_post'] ?? 0);
        if (!$errors && time() - $last < RATE_SECS) {
            $errors[] = '留言太频繁，请稍等 ' . (RATE_SECS - (time() - $last)) . ' 秒后再试。';
        }
    }

    if (!$errors) {
        try {
            $st = db()->prepare('INSERT INTO messages (name, email, content, ip, created_at) VALUES (?, ?, ?, ?, ?)');
            $st->execute([$old['name'], $old['email'], $old['content'], client_ip(), date('Y-m-d H:i:s')]);
            $_SESSION['last_post'] = time();
            $_SESSION['flash'] = '留言发布成功，感谢你的留言！';
            header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?') . '?ok=1', true, 303);
            exit;
        } catch (Throwable $e) {
            $errors[] = '保存失败，请稍后再试。';
        }
    }
}

/* ---------- 查询列表 ---------- */
$page   = max(1, (int)($_GET['p'] ?? 1));
$count  = (int)db()->query('SELECT COUNT(*) FROM messages')->fetchColumn();
$pages  = max(1, (int)ceil($count / PER_PAGE));
$page   = min($page, $pages);
$offset = ($page - 1) * PER_PAGE;

// 按时间倒序：第一页是最新留言，最后一页是最早留言
$st = db()->prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT :lim OFFSET :off');
$st->bindValue(':lim', PER_PAGE, PDO::PARAM_INT);
$st->bindValue(':off', $offset, PDO::PARAM_INT);
$st->execute();
$messages = $st->fetchAll();

$todayCount = (int)db()->query("SELECT COUNT(*) FROM messages WHERE created_at >= date('now','localtime')")->fetchColumn();
$flash      = !empty($_SESSION['flash']) ? $_SESSION['flash'] : '';
unset($_SESSION['flash']);

$colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];
?>
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>留言板 · Hanson</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: #f5f6fb;
    --card: #ffffff;
    --text: #1e2330;
    --muted: #7b8394;
    --line: #e8eaf1;
    --brand: #6366f1;
    --brand-2: #8b5cf6;
    --danger: #e5484d;
    --radius: 16px;
  }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
                 "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    color: var(--text);
    background:
      radial-gradient(900px 460px at 8% -10%, rgba(99,102,241,.18), transparent 60%),
      radial-gradient(760px 420px at 100% 0%, rgba(236,72,153,.14), transparent 60%),
      var(--bg);
    min-height: 100vh;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { max-width: 760px; margin: 0 auto; padding: 48px 20px 64px; }

  /* 头部 */
  .hero { text-align: center; margin-bottom: 28px; }
  .hero .badge {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 12px; letter-spacing: .08em; text-transform: uppercase;
    color: var(--brand); background: rgba(99,102,241,.10);
    padding: 5px 12px; border-radius: 999px; font-weight: 600;
  }
  .hero h1 {
    font-size: clamp(28px, 5vw, 40px); margin: 14px 0 8px;
    letter-spacing: -.02em; font-weight: 800;
    background: linear-gradient(100deg, #4f46e5, #9333ea 55%, #ec4899);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .hero p { margin: 0; color: var(--muted); font-size: 15px; }
  .stats { display: flex; justify-content: center; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
  .stat {
    background: rgba(255,255,255,.75); border: 1px solid rgba(232,234,241,.9);
    backdrop-filter: blur(6px);
    padding: 7px 16px; border-radius: 12px; font-size: 13px; color: var(--muted);
    box-shadow: 0 1px 2px rgba(20,24,40,.04);
  }
  .stat b { color: var(--text); font-size: 15px; margin-right: 4px; }

  /* 卡片通用 */
  .card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    box-shadow: 0 6px 24px -12px rgba(30,35,48,.16), 0 1px 2px rgba(30,35,48,.04);
  }

  /* 表单 */
  .form-card { padding: 24px; margin-bottom: 32px; }
  .form-card h2 {
    margin: 0 0 18px; font-size: 16px; font-weight: 700;
    display: flex; align-items: center; gap: 8px;
  }
  .form-card h2::before {
    content: ""; width: 4px; height: 16px; border-radius: 4px;
    background: linear-gradient(var(--brand), var(--brand-2));
  }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 560px) { .row { grid-template-columns: 1fr; } }
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .field label { font-size: 13px; font-weight: 600; color: #4b5262; }
  .field label span { color: var(--muted); font-weight: 400; }
  input[type=text], input[type=email], textarea {
    width: 100%; padding: 11px 14px; font: inherit; font-size: 14px;
    color: var(--text); background: #fbfbfe;
    border: 1.5px solid var(--line); border-radius: 11px;
    transition: border-color .18s, box-shadow .18s, background .18s;
    outline: none;
  }
  textarea { resize: vertical; min-height: 118px; line-height: 1.7; }
  input:focus, textarea:focus {
    border-color: var(--brand); background: #fff;
    box-shadow: 0 0 0 4px rgba(99,102,241,.13);
  }
  input.err, textarea.err { border-color: var(--danger); }
  .hint { font-size: 12px; color: var(--muted); text-align: right; }
  .hint.warn { color: var(--danger); }
  .hp { position: absolute; left: -9999px; opacity: 0; height: 0; overflow: hidden; }

  .alert {
    display: flex; gap: 10px; align-items: flex-start;
    padding: 12px 14px; border-radius: 11px; font-size: 13.5px; margin-bottom: 16px;
  }
  .alert.err { background: #fff1f1; color: #b4282d; border: 1px solid #ffd9da; }
  .alert.ok  { background: #eefbf3; color: #11714a; border: 1px solid #cff3e0; }
  .alert ul { margin: 0; padding-left: 18px; }

  .actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .btn {
    appearance: none; border: 0; cursor: pointer; font: inherit; font-weight: 600;
    padding: 11px 26px; border-radius: 11px; color: #fff;
    background: linear-gradient(120deg, var(--brand), var(--brand-2));
    box-shadow: 0 8px 18px -8px rgba(99,102,241,.85);
    transition: transform .15s, box-shadow .15s, filter .15s;
  }
  .btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
  .btn:active { transform: translateY(0); }
  .btn[disabled] { opacity: .6; cursor: not-allowed; transform: none; }

  /* 留言列表 */
  .list-head {
    display: flex; align-items: baseline; justify-content: space-between;
    margin: 0 4px 14px;
  }
  .list-head h2 { margin: 0; font-size: 16px; font-weight: 700; }
  .list-head span { font-size: 13px; color: var(--muted); }

  .msg { padding: 18px 20px; margin-bottom: 12px; transition: box-shadow .2s, transform .2s; }
  .msg:hover { box-shadow: 0 12px 30px -16px rgba(30,35,48,.28); transform: translateY(-1px); }
  .msg-top { display: flex; align-items: center; gap: 12px; }
  .avatar {
    flex: none; width: 40px; height: 40px; border-radius: 12px;
    display: grid; place-items: center; color: #fff; font-weight: 700; font-size: 16px;
    box-shadow: inset 0 -2px 0 rgba(0,0,0,.08);
  }
  .who { flex: 1; min-width: 0; }
  .who .name { font-weight: 700; font-size: 14.5px; display: flex; align-items: center; gap: 6px; }
  .who .name .email { font-weight: 400; color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .who .time { font-size: 12px; color: var(--muted); }
  .msg-body {
    margin: 12px 0 0 52px; font-size: 14.5px; color: #2c3242;
    white-space: pre-wrap; word-break: break-word;
  }
  @media (max-width: 480px) { .msg-body { margin-left: 0; } }

  .empty { text-align: center; padding: 56px 20px; color: var(--muted); }
  .empty .icon { font-size: 40px; margin-bottom: 10px; opacity: .75; }

  /* 分页 */
  .pager { display: flex; justify-content: center; gap: 8px; margin-top: 26px; flex-wrap: wrap; }
  .pager a, .pager span {
    min-width: 38px; height: 38px; padding: 0 12px;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 11px; font-size: 14px; text-decoration: none;
    color: #4b5262; background: #fff; border: 1px solid var(--line);
    transition: .15s;
  }
  .pager a:hover { border-color: #c9cbf7; color: var(--brand); }
  .pager .cur { color: #fff; border-color: transparent; background: linear-gradient(120deg, var(--brand), var(--brand-2)); }

  footer { text-align: center; margin-top: 44px; font-size: 12.5px; color: var(--muted); }
  footer a { color: var(--muted); }
</style>
</head>
<body>
<div class="wrap">

  <header class="hero">
    <span class="badge">Guestbook</span>
    <h1>留下你的声音</h1>
    <p>想法、建议或一句问候，都会被认真阅读。</p>
    <div class="stats">
      <div class="stat"><b><?= $count ?></b>条留言</div>
      <div class="stat"><b><?= $todayCount ?></b>今日新增</div>
      <div class="stat">单次最多 <b><?= MAX_MSG ?></b> 字</div>
    </div>
  </header>

  <section class="card form-card">
    <h2>发布留言</h2>

    <?php if ($flash): ?>
      <div class="alert ok"><span>✓</span><div><?= h($flash) ?></div></div>
    <?php endif; ?>

    <?php if ($errors): ?>
      <div class="alert err">
        <span>!</span>
        <div>
          <ul><?php foreach ($errors as $e): ?><li><?= h($e) ?></li><?php endforeach; ?></ul>
        </div>
      </div>
    <?php endif; ?>

    <form method="post" action="" id="msgForm" novalidate>
      <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
      <div class="hp">
        <label>请勿填写<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
      </div>

      <div class="row">
        <div class="field">
          <label for="name">昵称 <span>（必填）</span></label>
          <input id="name" name="name" type="text" maxlength="<?= MAX_NAME ?>"
                 placeholder="怎么称呼你？" value="<?= h($old['name']) ?>"
                 class="<?= isset($errors['name']) ? 'err' : '' ?>" required>
        </div>
        <div class="field">
          <label for="email">邮箱 <span>（选填，不会公开）</span></label>
          <input id="email" name="email" type="email" maxlength="<?= MAX_EMAIL ?>"
                 placeholder="you@example.com" value="<?= h($old['email']) ?>"
                 class="<?= isset($errors['email']) ? 'err' : '' ?>">
        </div>
      </div>

      <div class="field">
        <label for="content">留言内容</label>
        <textarea id="content" name="content" maxlength="<?= MAX_MSG ?>"
                  placeholder="说点什么吧…" class="<?= isset($errors['content']) ? 'err' : '' ?>"
                  required><?= h($old['content']) ?></textarea>
        <div class="hint" id="counter">0 / <?= MAX_MSG ?></div>
      </div>

      <div class="actions">
        <div class="hint">提交即表示同意公开你的昵称与留言。</div>
        <button class="btn" type="submit" id="submitBtn">发布</button>
      </div>
    </form>
  </section>

  <div class="list-head">
    <h2>全部留言</h2>
    <span>第 <?= $page ?> / <?= $pages ?> 页</span>
  </div>

  <?php if (!$messages): ?>
    <div class="card empty">
      <div class="icon">💬</div>
      <div>还没有人留言，来做第一个吧。</div>
    </div>
  <?php else: ?>
    <?php foreach ($messages as $m):
        $initial = mb_strtoupper(mb_substr($m['name'], 0, 1, 'UTF-8'), 'UTF-8');
        $color   = $colors[abs((int)crc32($m['name'])) % count($colors)];
    ?>
      <article class="card msg">
        <div class="msg-top">
          <div class="avatar" style="background:<?= $color ?>"><?= h($initial) ?></div>
          <div class="who">
            <div class="name">
              <?= h($m['name']) ?>
              <?php if ($m['email'] !== ''): ?>
                <span class="email">· <?= h(mask_email($m['email'])) ?></span>
              <?php endif; ?>
            </div>
            <div class="time" title="<?= h($m['created_at']) ?>"><?= h(time_ago($m['created_at'])) ?> · <?= h($m['created_at']) ?></div>
          </div>
        </div>
        <div class="msg-body"><?= h($m['content']) ?></div>
      </article>
    <?php endforeach; ?>
  <?php endif; ?>

  <?php if ($pages > 1): ?>
    <nav class="pager">
      <?php if ($page > 1): ?>
        <a href="?p=<?= $page - 1 ?>">‹ 上一页</a>
      <?php endif; ?>
      <?php
        $start = max(1, $page - 2);
        $end   = min($pages, $start + 4);
        $start = max(1, $end - 4);
        for ($i = $start; $i <= $end; $i++):
      ?>
        <?php if ($i === $page): ?>
          <span class="cur"><?= $i ?></span>
        <?php else: ?>
          <a href="?p=<?= $i ?>"><?= $i ?></a>
        <?php endif; ?>
      <?php endfor; ?>
      <?php if ($page < $pages): ?>
        <a href="?p=<?= $page + 1 ?>">下一页 ›</a>
      <?php endif; ?>
    </nav>
  <?php endif; ?>

  <footer>
    共收到 <?= $count ?> 条留言 · <a href="https://HansonZou.fucku.top">返回首页</a>
  </footer>
</div>

<script>
(function () {
  var ta = document.getElementById('content');
  var counter = document.getElementById('counter');
  var max = <?= MAX_MSG ?>;
  function update() {
    var n = Array.from(ta.value).length;
    counter.textContent = n + ' / ' + max;
    counter.classList.toggle('warn', n > max);
  }
  ta.addEventListener('input', update);
  update();

  document.getElementById('msgForm').addEventListener('submit', function () {
    var btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = '发布中…';
  });
})();
</script>
</body>
</html>
<?php
/** 邮箱部分打码显示 */
function mask_email(string $email): string
{
    if (strpos($email, '@') === false) {
        return $email;
    }
    [$user, $domain] = explode('@', $email, 2);
    $keep = mb_substr($user, 0, 1, 'UTF-8');
    return $keep . str_repeat('*', max(0, mb_strlen($user, 'UTF-8') - 1)) . '@' . $domain;
}
