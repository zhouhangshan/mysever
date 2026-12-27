<?php
/* =========================================================================
 * 神农大战绿豆 · voice.php · 独立配音录制台（v1.1.1）
 * -------------------------------------------------------------------------
 * 配音员入口：输入密码后，选择关卡 / 人物，点击台词，长按麦克风录音，
 * 松开即自动上传保存到 A/audio/，并自动更新配音清单（A/voice_manifest.json 与 A/manifest.js）。
 * 无需手动处理任何配音文件。每次录音上限 30 秒。
 * 提示：浏览器录音（MediaRecorder）需要 HTTPS 或 localhost，并允许麦克风权限。
 * ========================================================================= */
declare(strict_types=1);
@date_default_timezone_set('Asia/Shanghai');
session_start();

$VOICE_PASSWORD = 'shennong';
$ROOT = __DIR__;
$AUDIO_DIR = $ROOT . '/A/audio';
$MANIFEST_JSON = $ROOT . '/A/voice_manifest.json';
$MANIFEST_JS = $ROOT . '/A/manifest.js';
$LINES_JSON = $ROOT . '/A/voice_lines.json';
$MAX_UPLOAD = 15 * 1024 * 1024;

function v_read_json(string $path): array {
    if (!is_file($path)) return [];
    $j = json_decode((string)@file_get_contents($path), true);
    return is_array($j) ? $j : [];
}
function v_save_manifest(array $m, string $jsonPath, string $jsPath): bool {
    ksort($m);
    $text = json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if (@file_put_contents($jsonPath, $text . "\n", LOCK_EX) === false) return false;
    $js = "/* 自动生成：由 voice.php 写入的配音清单（请勿手改，重新录音即可）\n * key = 关卡id|段落|条目序号 → 音频路径（相对游戏根目录）\n */\nwindow.SG_VOICE = " . json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . ";\n";
    @file_put_contents($jsPath, $js, LOCK_EX);
    return true;
}
function v_is_auth(): bool { return !empty($_SESSION['sg_voice_auth']); }
function v_json_out(array $p, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$auth = v_is_auth();
$loginError = '';

/* ------------------------------ POST 处理 ------------------------------ */
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $act = (string)($_POST['action'] ?? '');

    if ($act === 'login') {
        $pw = (string)($_POST['password'] ?? '');
        if (hash_equals($VOICE_PASSWORD, $pw)) {
            $_SESSION['sg_voice_auth'] = true;
            header('Location: voice.php');
            exit;
        }
        $loginError = '密码不正确，请重新输入。';
    } elseif ($act === 'logout') {
        unset($_SESSION['sg_voice_auth']);
        header('Location: voice.php');
        exit;
    } elseif ($act === 'upload') {
        if (!v_is_auth()) v_json_out(['ok' => false, 'error' => '登录状态已失效，请刷新页面重新登录'], 403);
        if (empty($_FILES['audio']) || !is_array($_FILES['audio']) || ($_FILES['audio']['error'] ?? 1) !== UPLOAD_ERR_OK) {
            v_json_out(['ok' => false, 'error' => '没有收到录音文件（可能文件过大或上传失败）']);
        }
        $file = $_FILES['audio'];
        if (($file['size'] ?? 0) <= 0 || $file['size'] > $MAX_UPLOAD) v_json_out(['ok' => false, 'error' => '录音文件大小异常']);
        $level = (string)($_POST['level'] ?? '');
        $section = (string)($_POST['section'] ?? '');
        $idx = (int)($_POST['idx'] ?? -1);
        if (!preg_match('/^[A-Za-z0-9_]{1,24}$/', $level) || $section === '' || mb_strlen($section) > 30 || $idx < 0) v_json_out(['ok' => false, 'error' => '台词参数无效']);
        $mime = strtolower((string)($file['type'] ?? ''));
        $extMap = ['audio/webm' => 'webm', 'video/webm' => 'webm', 'audio/ogg' => 'ogg', 'audio/mpeg' => 'mp3', 'audio/mp4' => 'm4a', 'audio/x-m4a' => 'm4a', 'audio/wav' => 'wav', 'audio/x-wav' => 'wav', 'audio/wave' => 'wav', 'audio/aac' => 'aac', 'audio/flac' => 'flac'];
        $ext = $extMap[$mime] ?? 'webm';
        if (!is_dir($AUDIO_DIR) && !@mkdir($AUDIO_DIR, 0775, true)) v_json_out(['ok' => false, 'error' => '无法创建 A/audio 目录，请检查服务器权限']);
        $key = $level . '|' . $section . '|' . $idx;
        $manifest = v_read_json($MANIFEST_JSON);
        $old = $manifest[$key] ?? '';
        if ($old && preg_match('#^A/audio/[^/\\\\]+$#', $old)) { $oldPath = $ROOT . '/' . $old; if (is_file($oldPath)) @unlink($oldPath); }
        $safeSection = substr(md5($section), 0, 8);
        $filename = $level . '_' . $safeSection . '_' . $idx . '_' . date('Ymd_His') . '.' . $ext;
        $dest = $AUDIO_DIR . '/' . $filename;
        if (!@move_uploaded_file($file['tmp_name'], $dest)) {
            // 某些环境 move_uploaded_file 限制较多，退回普通复制（已确认是本次 PHP 上传的临时文件）
            if (!@copy($file['tmp_name'], $dest)) v_json_out(['ok' => false, 'error' => '保存录音失败，请检查 A/audio 目录的写入权限']);
        }
        @chmod($dest, 0664);
        $rel = 'A/audio/' . $filename;
        $manifest[$key] = $rel;
        if (!v_save_manifest($manifest, $MANIFEST_JSON, $MANIFEST_JS)) v_json_out(['ok' => false, 'error' => '录音已保存，但更新配音清单失败，请检查 A/ 目录写入权限']);
        v_json_out(['ok' => true, 'key' => $key, 'src' => $rel, 'saved' => true]);
    }
}

$lines = v_read_json($LINES_JSON);
$manifest = v_read_json($MANIFEST_JSON);
$lineCount = count($lines);
$voicedCount = 0;
foreach ($lines as $l) {
    $k = $l['levelId'] . '|' . $l['section'] . '|' . $l['idx'];
    if (!empty($manifest[$k])) $voicedCount++;
}
?><!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>配音工作台 · 神农大战绿豆</title>
<style>
  :root { --bg:#0b1411; --panel:#14221d; --panel-2:#1b2e27; --gold:#ffd873; --gold-d:#b98a2c; --green:#8ed44f; --cream:#fff3d6; --muted:rgba(255,243,214,.55); }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body { margin:0; min-height:100%; background:radial-gradient(1200px 700px at 20% -10%, #1c3a2c 0%, #0b1411 55%, #070d0b 100%); color:var(--cream); font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif; }
  a { color:var(--gold); }
  .login-screen { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
  .login-card { width:min(440px, 100%); background:linear-gradient(170deg, rgba(36,58,46,.96), rgba(15,24,20,.98)); border:1px solid rgba(255,216,115,.35); border-radius:24px; padding:40px 36px 32px; box-shadow:0 30px 80px rgba(0,0,0,.55); text-align:center; }
  .login-logo { font-size:52px; line-height:1; }
  .login-card h1 { font-family:"STKaiti","KaiTi",serif; font-size:32px; letter-spacing:4px; margin:16px 0 4px; color:#ffe6a8; }
  .login-card .sub { color:var(--muted); font-size:12px; letter-spacing:3px; margin-bottom:26px; }
  .login-card input[type=password] { width:100%; padding:14px 18px; font-size:16px; border-radius:12px; border:1px solid rgba(255,216,115,.35); background:rgba(0,0,0,.28); color:var(--cream); outline:none; margin-bottom:14px; }
  .login-card input[type=password]:focus { border-color:var(--gold); }
  .btn { border:none; border-radius:12px; padding:12px 22px; font-size:15px; cursor:pointer; font-family:inherit; }
  .btn-gold { background:linear-gradient(180deg,#ffe6a0,#d9a227); color:#2b1c05; font-weight:700; box-shadow:0 6px 18px rgba(217,162,39,.25); }
  .btn-gold:hover { filter:brightness(1.07); }
  .btn-ghost { background:rgba(255,255,255,.06); color:var(--cream); border:1px solid rgba(255,216,115,.25); }
  .btn-danger { background:rgba(200,60,40,.18); color:#ffb09a; border:1px solid rgba(255,120,90,.35); }
  .login-card .btn { width:100%; }
  .err { color:#ff9b9b; font-size:13px; margin-top:12px; min-height:18px; }
  .login-tip { color:rgba(255,243,214,.35); font-size:12px; line-height:1.8; margin-top:20px; }
  header.top { display:flex; align-items:center; gap:16px; padding:18px 28px; border-bottom:1px solid rgba(255,216,115,.14); background:rgba(8,14,12,.6); position:sticky; top:0; z-index:20; backdrop-filter:blur(10px); flex-wrap:wrap; }
  header.top h1 { font-family:"STKaiti","KaiTi",serif; font-size:28px; letter-spacing:3px; margin:0; color:#ffe6a8; }
  header.top .sub { font-size:12px; color:var(--muted); }
  header.top .spacer { flex:1; }
  .pill { font-size:12px; color:var(--green); background:rgba(142,212,79,.12); border:1px solid rgba(142,212,79,.3); border-radius:999px; padding:4px 12px; }
  main { display:grid; grid-template-columns:300px 1fr; gap:20px; padding:22px 28px 240px; max-width:1500px; margin:0 auto; }
  .side { display:flex; flex-direction:column; gap:14px; }
  .card { background:linear-gradient(170deg, rgba(27,46,39,.9), rgba(13,22,18,.96)); border:1px solid rgba(255,216,115,.16); border-radius:16px; padding:16px; }
  .card h2 { font-size:12px; letter-spacing:3px; color:var(--muted); margin:0 0 12px; font-weight:400; }
  label.field { display:block; font-size:12px; color:var(--muted); margin-bottom:6px; }
  select { width:100%; padding:10px 12px; border-radius:10px; background:#0f1c17; color:var(--cream); border:1px solid rgba(255,216,115,.28); font-size:14px; font-family:inherit; margin-bottom:12px; }
  .stats { font-size:12px; color:var(--muted); line-height:1.9; }
  .stats b { color:var(--gold); }
  .lines-panel { min-width:0; }
  .list-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:10px; flex-wrap:wrap; }
  .list-head .count { font-size:12px; color:var(--muted); }
  .lines { display:flex; flex-direction:column; gap:6px; }
  .line-row { display:flex; align-items:flex-start; gap:10px; padding:9px 12px; border-radius:10px; background:rgba(255,255,255,.035); border:1px solid transparent; cursor:pointer; transition:background .12s, border-color .12s; }
  .line-row:hover { background:rgba(255,255,255,.07); }
  .line-row.sel { border-color:var(--gold); background:rgba(255,216,115,.09); }
  .line-row .spk { flex-shrink:0; min-width:62px; text-align:center; font-size:11px; padding:3px 8px; border-radius:6px; background:#3a4f3a; color:#fff3d6; }
  .line-row .txt { flex:1; font-size:13.5px; line-height:1.75; }
  .line-row .txt em { font-style:normal; color:var(--muted); font-size:11.5px; }
  .line-row .state { flex-shrink:0; font-size:11px; padding:3px 8px; border-radius:999px; white-space:nowrap; }
  .line-row .state.yes { color:#b6f08a; background:rgba(142,212,79,.13); border:1px solid rgba(142,212,79,.28); }
  .line-row .state.no { color:rgba(255,243,214,.35); border:1px dashed rgba(255,243,214,.18); }
  .line-row .play { flex-shrink:0; border:none; background:none; color:var(--gold); font-size:12px; cursor:pointer; padding:4px 6px; }
  .rec-dock { position:fixed; left:0; right:0; bottom:0; z-index:30; background:linear-gradient(180deg, rgba(10,18,15,.88), rgba(6,12,10,.98)); border-top:1px solid rgba(255,216,115,.25); backdrop-filter:blur(12px); padding:14px 24px env(safe-area-inset-bottom, 14px); }
  .rec-inner { max-width:1500px; margin:0 auto; display:flex; align-items:center; gap:20px; flex-wrap:wrap; }
  .rec-line { flex:1; min-width:220px; font-size:13px; line-height:1.6; color:rgba(255,243,214,.82); }
  .rec-line .who { color:var(--gold); margin-right:6px; }
  .rec-line .none { color:var(--muted); font-size:12px; }
  .mic-wrap { display:flex; align-items:center; gap:14px; }
  .mic-btn { position:relative; width:84px; height:84px; border-radius:50%; border:2px solid var(--gold); background:radial-gradient(circle at 35% 30%, #ffe9a8, #c9931e); color:#2a1b06; cursor:pointer; display:grid; place-items:center; user-select:none; -webkit-user-select:none; touch-action:none; box-shadow:0 8px 28px rgba(201,147,30,.35); transition:transform .1s, box-shadow .1s; }
  .mic-btn svg { width:40px; height:40px; pointer-events:none; }
  .mic-btn.rec { background:radial-gradient(circle at 35% 30%, #ff9a8a, #c0392b); border-color:#ffd0c0; color:#fff; transform:scale(1.06); box-shadow:0 0 0 8px rgba(220,70,50,.18), 0 8px 28px rgba(220,70,50,.4); }
  .mic-btn.busy { opacity:.6; pointer-events:none; }
  .mic-info { font-size:12px; line-height:1.7; color:var(--muted); min-width:170px; }
  .mic-info b { color:var(--gold); font-size:14px; }
  .mic-hint { font-size:12px; color:var(--muted); }
  .rec-status { font-size:12px; margin-top:2px; }
  .rec-status.ok { color:var(--green); }
  .rec-status.bad { color:#ff9b9b; }
  .toast { position:fixed; top:80px; left:50%; transform:translateX(-50%) translateY(-20px); opacity:0; pointer-events:none; background:rgba(20,35,28,.96); border:1px solid rgba(255,216,115,.4); color:#ffe6a8; padding:10px 22px; border-radius:999px; font-size:13px; z-index:60; transition:all .25s; }
  .toast.show { opacity:1; transform:translateX(-50%) translateY(0); }
  @media (max-width: 900px) { main { grid-template-columns:1fr; padding:16px 14px 280px; } .rec-inner { justify-content:center; } .rec-line { text-align:center; } header.top { padding:12px 14px; } header.top h1 { font-size:22px; } }
</style>
</head>
<body>
<?php if (!$auth): ?>
<div class="login-screen">
  <form class="login-card" method="post" autocomplete="off">
    <div class="login-logo">🎙️</div>
    <h1>配音工作台</h1>
    <div class="sub">神农大战绿豆 · voice.php</div>
    <input type="hidden" name="action" value="login">
    <input type="password" name="password" placeholder="请输入配音系统密码" autofocus autocomplete="current-password">
    <button class="btn btn-gold" type="submit">进入配音台</button>
    <div class="err"><?php echo htmlspecialchars($loginError, ENT_QUOTES, 'UTF-8'); ?></div>
    <div class="login-tip">本页面供配音员录入台词使用。<br>登录后选择关卡与人物，点击台词，长按麦克风开始录音，松开发送。</div>
  </form>
</div>
<?php else: ?>
<header class="top">
  <h1>配音工作台</h1>
  <span class="sub">神农大战绿豆 · v1.1.1 · 选关卡 / 选人物 / 点台词 / 长按麦克风录音</span>
  <span class="spacer"></span>
  <span class="pill">已配音 <?php echo (int)$voicedCount; ?> / <?php echo (int)$lineCount; ?> 条</span>
  <a href="index.html" target="_blank" class="btn btn-ghost" style="text-decoration:none;padding:8px 14px;font-size:12px;">打开游戏 ↗</a>
  <form method="post" style="margin:0"><input type="hidden" name="action" value="logout"><button class="btn btn-ghost" style="padding:8px 14px;font-size:12px;">退出</button></form>
</header>
<main>
  <aside class="side">
    <div class="card">
      <h2>① 选择台词范围</h2>
      <label class="field" for="levelSel">关卡</label>
      <select id="levelSel"></select>
      <label class="field" for="charSel">人物</label>
      <select id="charSel"></select>
      <div class="stats" id="stats"></div>
    </div>
    <div class="card">
      <h2>② 录音说明</h2>
      <div class="stats" style="font-size:12px;line-height:1.9;">
        · 点击列表中的一句台词 → 底部显示该台词<br>
        · <b>长按麦克风</b>开始录音，<b>松手</b>结束并自动上传<br>
        · 每次最长 <b>30 秒</b>，超时会自动停止<br>
        · 录音会自动保存到 <code>A/audio/</code> 并更新配音清单；游戏刷新后即可随字幕播放<br>
        · 重新录同一句会自动替换旧文件
      </div>
    </div>
  </aside>
  <section class="lines-panel">
    <div class="list-head">
      <div class="count" id="listCount"></div>
      <input id="searchBox" placeholder="搜索台词 / 人物…" style="padding:8px 12px;border-radius:9px;border:1px solid rgba(255,216,115,.25);background:rgba(0,0,0,.25);color:var(--cream);font-size:13px;min-width:220px;outline:none;">
    </div>
    <div class="lines" id="lines"></div>
  </section>
</main>
<div class="rec-dock">
  <div class="rec-inner">
    <div class="rec-line" id="recLine"><span class="none">请点击上方任意一句台词，然后长按右侧麦克风开始录音。</span></div>
    <div class="mic-wrap">
      <button class="mic-btn" id="micBtn" type="button" aria-label="长按录音">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10a7 7 0 0 0 14 0"></path><line x1="12" y1="17" x2="12" y2="22"></line><line x1="8" y1="22" x2="16" y2="22"></line></svg>
      </button>
      <div class="mic-info">
        <b id="micTitle">长按录音</b>
        <div class="mic-hint" id="micHint">最长 30 秒 · 松开发送</div>
        <div class="rec-status" id="recStatus"></div>
      </div>
    </div>
  </div>
</div>
<div class="toast" id="toast"></div>
<script>
window.__VOICE_LINES__ = <?php echo json_encode($lines, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP); ?>;
window.__VOICE_MANIFEST__ = <?php echo json_encode($manifest, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP); ?>;
</script>
<script>
(function(){
  'use strict';
  var LINES = window.__VOICE_LINES__ || [];
  var MANIFEST = window.__VOICE_MANIFEST__ || {};
  var $ = function(id){ return document.getElementById(id); };
  var levelSel = $('levelSel'), charSel = $('charSel'), linesEl = $('lines'), stats = $('stats'), listCount = $('listCount'), searchBox = $('searchBox');
  var recLine = $('recLine'), micBtn = $('micBtn'), micTitle = $('micTitle'), micHint = $('micHint'), recStatus = $('recStatus'), toastEl = $('toast');
  var current = null, rows = [], mediaRecorder = null, mediaStream = null, chunks = [], recording = false, holding = false, startTs = 0, timerId = null, uploading = false;
  function keyOf(l){ return l.levelId + '|' + l.section + '|' + l.idx; }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function toast(msg){ toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200); }
  function fmt(sec){ sec = Math.max(0, Math.floor(sec)); return String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0'); }

  // 关卡下拉
  var levels = [], seen = {};
  LINES.forEach(function(l){ if(!seen[l.levelId]){ seen[l.levelId]=1; levels.push({id:l.levelId, title:l.levelTitle}); } });
  levelSel.innerHTML = '<option value="__all__">全部关卡（' + levels.length + '）</option>' + levels.map(function(l){ return '<option value="' + esc(l.id) + '">' + esc(l.levelId + ' · ' + l.title) + '</option>'; }).join('');
  levelSel.value = levels.length ? levels[0].id : '__all__';
  var lastLevel = levelSel.value;

  function fillChars(){
    var lv = levelSel.value; var cnt = {}; var order = [];
    LINES.forEach(function(l){ if(lv !== '__all__' && l.levelId !== lv) return; if(!cnt[l.speaker]){ cnt[l.speaker]=0; order.push(l.speaker); } cnt[l.speaker]++; });
    charSel.innerHTML = '<option value="__all__">全部人物（' + order.length + '）</option>' + order.map(function(c){ return '<option value="' + esc(c) + '">' + esc(c) + '（' + cnt[c] + '）</option>'; }).join('');
  }
  function filtered(){
    var lv = levelSel.value, ch = charSel.value, q = (searchBox.value || '').trim().toLowerCase();
    return LINES.filter(function(l){
      if (lv !== '__all__' && l.levelId !== lv) return false;
      if (ch !== '__all__' && l.speaker !== ch) return false;
      if (q && (l.text + ' ' + l.speaker + ' ' + l.levelId + ' ' + l.section).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function render(){
    var list = filtered();
    rows = list;
    var total = list.length, voiced = 0;
    list.forEach(function(l){ if(MANIFEST[keyOf(l)]) voiced++; });
    listCount.textContent = '本列表 ' + total + ' 条 · 已配音 ' + voiced + ' 条';
    stats.innerHTML = '全部台词：<b>' + LINES.length + '</b> 条<br>已配音：<b>' + Object.keys(MANIFEST).length + '</b> 条<br>当前列表：<b>' + total + '</b> 条';
    var html = '';
    list.forEach(function(l, i){
      var k = keyOf(l), has = !!MANIFEST[k];
      html += '<div class="line-row' + (current && keyOf(current) === k ? ' sel' : '') + '" data-i="' + i + '">' +
        '<span class="spk">' + esc(l.speaker) + '</span>' +
        '<span class="txt">' + esc(l.text) + (l.action ? ' <em>（' + esc(l.action) + '）</em>' : '') + '</span>' +
        (has ? '<button class="play" type="button" data-play="' + i + '" title="播放录音">▶ 试听</button><span class="state yes">已配音</span>' : '<span class="state no">未配音</span>') +
        '</div>';
    });
    linesEl.innerHTML = html || '<div style="padding:40px;text-align:center;color:rgba(255,243,214,.35)">没有符合条件的台词</div>';
  }
  function updateDock(){
    if(!current){ recLine.innerHTML = '<span class="none">请点击上方任意一句台词，然后长按右侧麦克风开始录音。</span>'; micBtn.classList.add('busy'); return; }
    micBtn.classList.remove('busy');
    recLine.innerHTML = '<span class="who">' + esc(current.speaker) + '</span>' + esc(current.text) + (current.action ? ' <em style="color:var(--muted)">（' + esc(current.action) + '）</em>' : '') +
      ' <span style="color:var(--muted);font-size:11px"> · ' + esc(current.levelId + ' · ' + current.section + ' · #' + current.idx) + '</span>';
    render();
  }
  function setStatus(text, cls){ recStatus.textContent = text || ''; recStatus.className = 'rec-status' + (cls ? ' ' + cls : ''); }

  levelSel.addEventListener('change', function(){ fillChars(); render(); });
  charSel.addEventListener('change', render);
  searchBox.addEventListener('input', render);
  linesEl.addEventListener('click', function(e){
    var play = e.target.closest('[data-play]');
    if (play) {
      e.stopPropagation();
      var l = rows[parseInt(play.dataset.play, 10)]; if (!l) return;
      var src = MANIFEST[keyOf(l)]; if (!src) return;
      try { var a = new Audio(src + '?t=' + Date.now()); a.play().catch(function(){ toast('播放失败'); }); } catch(err) { toast('播放失败'); }
      return;
    }
    var row = e.target.closest('.line-row'); if (!row) return;
    var idx = parseInt(row.dataset.i, 10); var l = rows[idx]; if (!l) return;
    current = l; updateDock(); setStatus(''); micTitle.textContent = '长按录音'; micHint.textContent = '最长 30 秒 · 松开发送';
    recLine.scrollIntoView && null;
  });

  function canRecord(){ if(!current){ toast('请先点击选择一句台词'); return false; } if(recording || uploading) return false; if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined'){ setStatus('当前浏览器不支持录音（需要 HTTPS + 新版 Chrome / Edge / Safari）', 'bad'); return false; } return true; }

  async function startRecording(){
    if(!canRecord()) return;
    holding = true;
    setStatus('正在请求麦克风权限…');
    micBtn.classList.add('busy');
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch(err) { holding = false; micBtn.classList.remove('busy'); setStatus('无法使用麦克风：' + (err && err.message ? err.message : err), 'bad'); return; }
    if(!holding){ mediaStream.getTracks().forEach(function(t){ t.stop(); }); mediaStream = null; micBtn.classList.remove('busy'); setStatus('请长按麦克风不放再说话', 'bad'); return; }
    chunks = [];
    try { mediaRecorder = new MediaRecorder(mediaStream); } catch(err) { setStatus('无法创建录音器：' + err.message, 'bad'); releaseStream(); holding=false; return; }
    var mime = mediaRecorder.mimeType || 'audio/webm';
    mediaRecorder.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
    mediaRecorder.onstop = function(){ onRecorderStop(mime); };
    try { mediaRecorder.start(); } catch(err) { setStatus('录音启动失败：' + err.message, 'bad'); releaseStream(); holding=false; return; }
    recording = true; startTs = Date.now();
    micBtn.classList.remove('busy'); micBtn.classList.add('rec');
    micTitle.textContent = '正在录音…'; micHint.textContent = '松手结束并自动上传 · 最长 30 秒';
    setStatus('🔴 录音中 00:00 / 00:30', 'ok');
    timerId = setInterval(function(){
      var el = (Date.now() - startTs) / 1000;
      if (!recording) return;
      setStatus('🔴 录音中 ' + fmt(el) + ' / 00:30', 'ok');
      if (el >= 30) stopRecording();
    }, 100);
  }
  function stopRecording(){
    holding = false;
    if (!recording || !mediaRecorder) return;
    recording = false; clearInterval(timerId); timerId = null;
    var elapsed = (Date.now() - startTs) / 1000;
    try { if (mediaRecorder.state !== 'inactive') mediaRecorder.stop(); } catch(err) { releaseStream(); }
    micBtn.classList.remove('rec');
    micTitle.textContent = '处理中…'; micHint.textContent = '正在上传并写入配音清单';
    if (elapsed < 0.35) { setTimeout(function(){ if(!uploading && !recording){ micTitle.textContent='长按录音'; micHint.textContent='最长 30 秒 · 松开发送'; setStatus('录音太短啦，请长按久一点再松开', 'bad'); } }, 30); }
  }
  function releaseStream(){
    if (mediaStream) { try { mediaStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){} mediaStream = null; }
  }
  async function onRecorderStop(mime){
    releaseStream();
    var elapsed = Math.min(30, (Date.now() - startTs) / 1000);
    if (chunks.length === 0 || elapsed < 0.35) {
      chunks = []; recording = false; micBtn.classList.remove('busy'); micTitle.textContent = '长按录音'; micHint.textContent = '最长 30 秒 · 松开发送';
      return;
    }
    var blob = new Blob(chunks, { type: mime || 'audio/webm' });
    chunks = [];
    uploading = true; micBtn.classList.add('busy');
    var fd = new FormData();
    fd.append('action', 'upload');
    fd.append('level', current.levelId);
    fd.append('section', current.section);
    fd.append('idx', String(current.idx));
    var ext = (mime.indexOf('ogg') >= 0) ? 'ogg' : (mime.indexOf('mp4') >= 0 ? 'm4a' : (mime.indexOf('mpeg') >= 0 ? 'mp3' : 'webm'));
    fd.append('audio', blob, 'voice.' + ext);
    try {
      var res = await fetch('voice.php', { method: 'POST', body: fd, credentials: 'same-origin' });
      var j = await res.json();
      if (!j.ok) throw new Error(j.error || '上传失败');
      MANIFEST[j.key] = j.src;
      uploading = false; micBtn.classList.remove('busy');
      micTitle.textContent = '长按录音'; micHint.textContent = '最长 30 秒 · 松开发送';
      setStatus('✅ 已保存并登记：' + j.src + '（刷新游戏后即可随字幕播放）', 'ok');
      toast('录音已保存并自动登记');
      updateDock();
    } catch (err) {
      uploading = false; micBtn.classList.remove('busy');
      micTitle.textContent = '长按录音'; micHint.textContent = '最长 30 秒 · 松开发送';
      setStatus('保存失败：' + (err && err.message ? err.message : err), 'bad');
    }
  }
  micBtn.addEventListener('pointerdown', function(e){ e.preventDefault(); if (recording) return; startRecording(); });
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ micBtn.addEventListener(ev, function(e){ e.preventDefault(); holding = false; if (recording) stopRecording(); }); });
  micBtn.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  window.addEventListener('blur', function(){ holding = false; if(recording) stopRecording(); });
  // 滚动时保持当前行可见（可选）
  fillChars(); render(); updateDock();
})();
</script>
<?php endif; ?>
</body>
</html>
