<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');
?><!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>wly 文件管理后台</title>
<style>
:root{
  --blue:#1e5fd8; --blue-d:#164aa8; --blue-l:#e8f0ff;
  --gray:#5b6472; --line:#dde3ec; --bg:#f4f6fa;
  --red:#d92d20; --red-l:#fdecea; --green:#0f9d58; --green-l:#e7f7ee;
  --amber:#b25e09; --amber-l:#fff5e6;
}
*{box-sizing:border-box}
body{margin:0;font:14px/1.6 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;background:var(--bg);color:#1f2733}
button{font:inherit;cursor:pointer;border-radius:6px;border:1px solid transparent;padding:7px 14px;transition:.15s}
button:disabled{opacity:.45;cursor:not-allowed}
.btn-p{background:var(--blue);color:#fff}
.btn-p:hover:not(:disabled){background:var(--blue-d)}
.btn-g{background:#fff;color:var(--gray);border-color:var(--line)}
.btn-g:hover:not(:disabled){border-color:var(--blue);color:var(--blue)}
.btn-d{background:var(--red);color:#fff}
.btn-d:hover:not(:disabled){background:#b42318}
input[type=text],input[type=password]{width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:6px;font:inherit}
input:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 3px var(--blue-l)}
/* 登录 */
#login{min-height:100vh;display:flex;align-items:center;justify-content:center}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 28px rgba(30,95,216,.08);padding:28px;width:340px}
.card h1{margin:0 0 4px;font-size:19px;color:var(--blue)}
.card .sub{color:var(--gray);font-size:12px;margin-bottom:18px}
.card label{display:block;font-size:12px;color:var(--gray);margin:0 0 6px}
.card button{width:100%;margin-top:16px;padding:9px}
.msg{font-size:12.5px;margin-top:10px;min-height:18px}
.msg.err{color:var(--red)}
/* 主界面 */
#app{display:none;flex-direction:column;min-height:100vh}
header{background:var(--blue);color:#fff;padding:10px 18px;display:flex;align-items:center;gap:14px}
header .logo{font-weight:700;font-size:16px;letter-spacing:.5px}
header .spacer{flex:1}
header .stat{font-size:12.5px;background:rgba(255,255,255,.16);padding:3px 10px;border-radius:20px}
header .stat.warn{background:var(--amber)}
header button{background:rgba(255,255,255,.16);color:#fff;border:0;padding:5px 12px}
header button:hover{background:rgba(255,255,255,.3)}
.banner{margin:12px 18px 0;padding:10px 14px;border-radius:8px;font-size:13px}
.banner.warn{background:var(--amber-l);border:1px solid #f2c98a;color:var(--amber)}
.banner.danger{background:var(--red-l);border:1px solid #f5b5b0;color:var(--red)}
.toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 18px;background:#fff;border-bottom:1px solid var(--line);margin-top:12px}
.crumbs{background:#fff;padding:10px 18px;border-bottom:1px solid var(--line);font-size:13px}
.crumbs a{color:var(--blue);text-decoration:none;cursor:pointer}
.crumbs a:hover{text-decoration:underline}
.crumbs span.sep{color:#aab2bf;margin:0 6px}
main{padding:0 18px 24px;flex:1}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:8px;overflow:hidden}
th,td{padding:9px 12px;text-align:left;border-bottom:1px solid var(--line);font-size:13px;vertical-align:middle}
th{background:#eef2f8;color:var(--gray);font-weight:600;font-size:12px}
tbody tr:hover{background:#f8faff}
tbody tr:last-child td{border-bottom:0}
td.nm{font-weight:500;word-break:break-all}
td.nm a{color:#1f2733;text-decoration:none;cursor:pointer}
td.nm a:hover{color:var(--blue)}
.ico{display:inline-block;width:22px;text-align:center;margin-right:6px;font-size:15px}
.ico.dir{color:var(--blue)}
.ico.file{color:var(--gray)}
.tag{display:inline-block;font-size:11px;padding:1px 6px;border-radius:4px;margin-left:6px;background:var(--blue-l);color:var(--blue)}
.tag.link{background:var(--amber-l);color:var(--amber)}
.ops{white-space:nowrap;text-align:right}
.ops button{padding:4px 9px;font-size:12px;margin-left:4px}
.empty{padding:40px;text-align:center;color:#9aa3b1;background:#fff;border:1px solid var(--line);border-radius:8px}
/* 弹窗 */
.mask{position:fixed;inset:0;background:rgba(17,24,39,.5);display:none;align-items:center;justify-content:center;z-index:50;padding:20px}
.mask.on{display:flex}
.modal{background:#fff;border-radius:10px;width:min(860px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 16px 40px rgba(0,0,0,.25)}
.modal .hd{padding:13px 18px;border-bottom:1px solid var(--line);font-weight:600;color:var(--blue);display:flex;align-items:center}
.modal .hd .x{margin-left:auto;border:0;background:none;color:var(--gray);font-size:18px;padding:0 4px}
.modal .bd{padding:16px 18px;overflow:auto}
.modal .ft{padding:12px 18px;border-top:1px solid var(--line);display:flex;justify-content:flex-end;gap:8px}
.modal.sm{width:min(420px,100%)}
.modal p{margin:0 0 12px}
textarea#editor{width:100%;height:52vh;padding:10px;border:1px solid var(--line);border-radius:6px;font:13px/1.6 ui-monospace,Consolas,monospace;resize:vertical}
.tip{font-size:12px;color:var(--gray);margin-top:8px}
.toast{position:fixed;right:20px;bottom:20px;background:#1f2733;color:#fff;padding:10px 16px;border-radius:8px;font-size:13px;opacity:0;transform:translateY(8px);transition:.2s;z-index:99;max-width:70vw}
.toast.on{opacity:1;transform:none}
.toast.ok{background:var(--green)}
.toast.err{background:var(--red)}
</style>
</head>
<body>

<div id="login">
  <form class="card" id="loginForm" autocomplete="off">
    <h1>wly 文件管理后台</h1>
    <div class="sub">受保护区域，仅限授权管理员访问</div>
    <label for="pwd">访问密码</label>
    <input type="password" id="pwd" name="password" maxlength="200" required autofocus>
    <button class="btn-p" type="submit" id="loginBtn">登 录</button>
    <div class="msg err" id="loginMsg"></div>
  </form>
</div>

<div id="app">
  <header>
    <div class="logo">wly 文件管理后台</div>
    <div class="stat" id="statSize">--</div>
    <div class="spacer"></div>
    <button type="button" id="btnLogout">退出登录</button>
  </header>
  <div id="banners"></div>
  <div class="toolbar">
    <button class="btn-p" id="btnUpPick" type="button">上传文件</button>
    <button class="btn-g" id="btnMkdir" type="button">新建文件夹</button>
    <button class="btn-g" id="btnNewFile" type="button">新建文件</button>
    <button class="btn-g" id="btnMove" type="button">移动</button>
    <button class="btn-g" id="btnZip" type="button">压缩为 ZIP</button>
    <button class="btn-g" id="btnRefresh" type="button">刷新</button>
    <input type="file" id="fileInput" multiple hidden>
    <span class="tip" id="limitTip"></span>
  </div>
  <div class="crumbs" id="crumbs"></div>
  <main>
    <div id="listWrap"><div class="empty">加载中…</div></div>
  </main>
</div>

<!-- 编辑 -->
<div class="mask" id="mEdit">
  <div class="modal">
    <div class="hd"><span id="editTitle">编辑文件</span><button class="x" data-close="mEdit" type="button">×</button></div>
    <div class="bd"><textarea id="editor" spellcheck="false"></textarea><div class="tip" id="editTip"></div></div>
    <div class="ft"><button class="btn-g" data-close="mEdit" type="button">取消</button><button class="btn-p" id="btnSave" type="button">保存</button></div>
  </div>
</div>

<!-- 输入 -->
<div class="mask" id="mInput">
  <div class="modal sm">
    <div class="hd"><span id="inputTitle">新建</span><button class="x" data-close="mInput" type="button">×</button></div>
    <div class="bd"><input type="text" id="inputName" maxlength="200" placeholder="请输入名称"></div>
    <div class="ft"><button class="btn-g" data-close="mInput" type="button">取消</button><button class="btn-p" id="btnInputOk" type="button">确定</button></div>
  </div>
</div>

<!-- 确认 -->
<div class="mask" id="mConfirm">
  <div class="modal sm">
    <div class="hd"><span>请确认</span><button class="x" data-close="mConfirm" type="button">×</button></div>
    <div class="bd"><p id="confirmText"></p><div class="tip" id="confirmSub"></div></div>
    <div class="ft"><button class="btn-g" data-close="mConfirm" type="button">取消</button><button class="btn-d" id="btnConfirmOk" type="button">确认删除</button></div>
  </div>
</div>

<!-- 移动 -->
<div class="mask" id="mMove">
  <div class="modal sm">
    <div class="hd"><span>移动到…</span><button class="x" data-close="mMove" type="button">×</button></div>
    <div class="bd">
      <p id="moveInfo"></p>
      <label for="moveDst">目标目录（相对 wly 根目录）</label>
      <input type="text" id="moveDst" maxlength="400" placeholder="例如：subdir 或留空为根目录">
      <div class="tip">输入相对路径，如 <code>folder/sub</code>；留空表示移动到 wly 根目录</div>
    </div>
    <div class="ft"><button class="btn-g" data-close="mMove" type="button">取消</button><button class="btn-p" id="btnMoveOk" type="button">移动</button></div>
  </div>
</div>

<!-- 解压 -->
<div class="mask" id="mExtract">
  <div class="modal sm">
    <div class="hd"><span>解压</span><button class="x" data-close="mExtract" type="button">×</button></div>
    <div class="bd">
      <p id="extractInfo"></p>
      <label for="extractDst">解压到（相对 wly 根目录，留空为当前目录）</label>
      <input type="text" id="extractDst" maxlength="400" placeholder="例如：extracted_folder 或留空">
      <div class="tip">支持 .zip、.tar.gz、.tgz、.tar 格式</div>
    </div>
    <div class="ft"><button class="btn-g" data-close="mExtract" type="button">取消</button><button class="btn-p" id="btnExtractOk" type="button">解压</button></div>
  </div>
</div>

<!-- 压缩为 ZIP -->
<div class="mask" id="mZip">
  <div class="modal sm">
    <div class="hd"><span>压缩为 ZIP</span><button class="x" data-close="mZip" type="button">×</button></div>
    <div class="bd">
      <p id="zipInfo"></p>
      <label for="zipName">压缩包名称（含 .zip 后缀）</label>
      <input type="text" id="zipName" maxlength="200" placeholder="例如：backup.zip">
      <div class="tip">将在当前目录创建压缩包；文件夹会递归包含</div>
    </div>
    <div class="ft"><button class="btn-g" data-close="mZip" type="button">取消</button><button class="btn-p" id="btnZipOk" type="button">创建</button></div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
(function(){
"use strict";
var API = 'api.php';
var csrf = '';
var curPath = '';
var state = {locked:false, size:0, maxUpload:9007199254740991, maxUploadText:'不限'};
var editing = null;
var selectedPaths = [];
var chain = Promise.resolve();

function $(id){ return document.getElementById(id); }
function esc(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function toast(msg, type){
  var t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast on ' + (type || '');
  clearTimeout(toast._t);
  toast._t = setTimeout(function(){ t.className = 'toast'; }, 2600);
}
function fmt(b){
  if (b === null || b === undefined) return '—';
  if (b >= 1048576) return (b/1048576).toFixed(2) + ' MB';
  if (b >= 1024) return (b/1024).toFixed(1) + ' KB';
  return b + ' B';
}
function fmtTime(ts){
  if (!ts) return '—';
  var d = new Date(ts*1000), p = function(n){ return (n<10?'0':'')+n; };
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
}
function openM(id){ $(id).classList.add('on'); }
function closeM(id){ $(id).classList.remove('on'); }
function needLogin(){
  $('app').style.display = 'none';
  $('login').style.display = 'flex';
  $('pwd').value = '';
}

function post(action, data, files){
  var fd = new FormData();
  fd.append('action', action);
  if (csrf) fd.append('csrf', csrf);
  for (var k in (data||{})) fd.append(k, data[k]);
  if (files) for (var i=0;i<files.length;i++) fd.append('files[]', files[i]);
  return fetch(API, {
    method:'POST', body:fd, credentials:'same-origin',
    headers: {'X-CSRF-Token': csrf}
  }).then(function(r){
    return r.json().catch(function(){ throw new Error('服务器返回异常（HTTP '+r.status+'）'); });
  }).then(function(j){
    if (!j.ok && j.need_login) { needLogin(); }
    return j;
  });
}

/* ---------- 登录 ---------- */
$('loginForm').addEventListener('submit', function(e){
  e.preventDefault();
  var pwd = $('pwd').value;
  if (!pwd) return;
  $('loginBtn').disabled = true;
  $('loginMsg').textContent = '';
  post('login', {password: pwd}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '登录失败');
    csrf = j.csrf;
    $('login').style.display = 'none';
    $('app').style.display = 'flex';
    if (j.data.wiped){
      var w = j.data.wiped;
      toast('wly 体积超过 60 MB，已清空 ' + w.deleted + ' 项（释放 ' + fmt(w.bytes) + '），管理页已保留', 'err');
    }
    applyState({size:j.data.size, locked:j.data.size > j.data.limit_lock});
    return refreshState().then(function(){ return loadList(''); });
  }).catch(function(err){
    $('loginMsg').textContent = err.message;
  }).then(function(){ $('loginBtn').disabled = false; });
});

$('btnLogout').addEventListener('click', function(){
  post('logout', {}).catch(function(){}).then(function(){
    csrf = '';
    needLogin();
  });
});

/* ---------- 状态 ---------- */
function applyState(s){
  if (s.size !== undefined) state.size = s.size;
  state.locked = !!s.locked;
  if (s.max_upload) { state.maxUpload = s.max_upload; state.maxUploadText = state.maxUpload >= Number.MAX_SAFE_INTEGER ? '不限' : fmt(s.max_upload); }
  var statEl = $('statSize');
  if (statEl) {
    statEl.textContent = '当前占用 ' + fmt(state.size);
    statEl.className = 'stat' + (state.locked ? ' warn' : '');
  }
  var b = $('banners');
  if (b) {
    b.innerHTML = state.locked
      ? '<div class="banner danger">容量已达 ' + fmt(state.size) + '，超过 50 MB 上限：<strong>上传、新建、移动、压缩功能已关闭</strong>，可删除文件后恢复。</div>'
      : '';
  }
  var btnUpPick = $('btnUpPick');
  if (btnUpPick) btnUpPick.disabled = state.locked;
  var btnMkdir = $('btnMkdir');
  if (btnMkdir) btnMkdir.disabled = state.locked;
  var btnNewFile = $('btnNewFile');
  if (btnNewFile) btnNewFile.disabled = state.locked;
  var btnMove = $('btnMove');
  if (btnMove) btnMove.disabled = state.locked || !selectedPaths.length;
  var btnZip = $('btnZip');
  if (btnZip) btnZip.disabled = state.locked || !selectedPaths.length;
  var limitTip = $('limitTip');
  if (limitTip) limitTip.textContent = '单文件上限 ' + state.maxUploadText + (state.locked ? '' : '；上传/新建/移动/压缩已启用');
}

function refreshState(){
  return post('state', {}).then(function(j){
    if (!j.ok) { if (!j.need_login) toast(j.msg, 'err'); return null; }
    var d = j.data;
    applyState({size:d.size, locked:d.locked, max_upload:d.max_upload});
    if (d.wipe_notice){
      toast('wly 体积超过 60 MB，已清空 ' + d.wipe_notice.deleted + ' 项', 'err');
    }
    return d;
  }).catch(function(e){ toast(e.message, 'err'); return null; });
}

/* ---------- 列表 ---------- */
function loadList(path){
  curPath = path;
  selectedPaths = []; // 切换目录时清空选择
  $('listWrap').innerHTML = '<div class="empty">加载中…</div>';
  return post('list', {path: path}).then(function(j){
    if (!j.ok) { throw new Error(j.msg || '加载失败'); }
    renderCrumbs(j.data.crumbs);
    renderList(j.data.items);
    return refreshState();
  }).catch(function(e){
    $('listWrap').innerHTML = '<div class="empty">' + esc(e.message) + '</div>';
  });
}

function renderCrumbs(crumbs){
  var h = '<a data-go="">wly</a>';
  for (var i=0;i<crumbs.length;i++){
    h += '<span class="sep">/</span><a data-go="' + esc(crumbs[i].path) + '">' + esc(crumbs[i].name) + '</a>';
  }
  $('crumbs').innerHTML = h;
}

function renderList(items){
  if (!items.length){
    $('listWrap').innerHTML = '<div class="empty">此目录为空，可上传文件或新建文件夹</div>';
    updateSelectionUI();
    return;
  }
  var h = '<table><thead><tr><th style="width:40px"><input type="checkbox" id="chkAll" onchange="toggleAll(this)"></th><th style="width:46%">名称</th><th style="width:13%">大小</th><th style="width:18%">修改时间</th><th style="width:10%">权限</th><th style="width:13%"></th></tr></thead><tbody>';
  items.forEach(function(it){
    var isDir = it.type === 'dir';
    var icon = isDir ? '<span class="ico dir">▣</span>' : '<span class="ico file">▤</span>';
    var name = esc(it.name) + (it.link ? '<span class="tag link">链接</span>' : '');
    var linkOpen = isDir ? '<a data-open="' + esc(it.path) + '">' + name + '</a>' : '<a data-edit="' + esc(it.path) + '">' + name + '</a>';
    var ops = isDir
      ? '<span class="tag">文件夹</span>'
      : '<button class="btn-g" data-dl="' + esc(it.path) + '" type="button">下载</button><button class="btn-g" data-edit="' + esc(it.path) + '" type="button">编辑</button>';
    // 解压按钮：仅对压缩包文件显示
    if (!isDir && (it.ext === 'zip' || it.ext === 'gz' || it.ext === 'tgz' || it.ext === 'tar' || it.name.endsWith('.tar.gz'))) {
      ops += '<button class="btn-g" data-extract="' + esc(it.path) + '" type="button">解压</button>';
    }
    ops += '<button class="btn-g" data-ren="' + esc(it.path) + '" data-name="' + esc(it.name) + '" type="button">重命名</button>';
    ops += '<button class="btn-d" data-del="' + esc(it.path) + '" data-name="' + esc(it.name) + '" type="button">删除</button>';
    var checked = selectedPaths.includes(it.path) ? ' checked' : '';
    h += '<tr data-path="' + esc(it.path) + '"><td><input type="checkbox" class="row-chk" value="' + esc(it.path) + '"' + checked + '></td><td class="nm">' + icon + linkOpen + '</td><td>' + (isDir ? '—' : fmt(it.size)) + '</td>'
      + '<td>' + fmtTime(it.mtime) + '</td><td>' + esc(it.perm || '') + '</td>'
      + '<td class="ops">' + ops + '</td></tr>';
  });
  h += '</tbody></table>';
  $('listWrap').innerHTML = h;
  updateSelectionUI();
}

function toggleAll(chk){
  document.querySelectorAll('.row-chk').forEach(function(c){
    c.checked = chk.checked;
  });
  updateSelectionUI();
}

function updateSelectionUI(){
  selectedPaths = Array.from(document.querySelectorAll('.row-chk:checked')).map(function(c){ return c.value; });
  var hasSel = selectedPaths.length > 0;
  var btnMove = $('btnMove');
  if (btnMove) btnMove.disabled = !hasSel || state.locked;
  var btnZip = $('btnZip');
  if (btnZip) btnZip.disabled = !hasSel || state.locked;
  var chkAll = $('chkAll');
  if (chkAll) {
    var chks = document.querySelectorAll('.row-chk');
    chkAll.checked = chks.length > 0 && selectedPaths.length === chks.length;
    chkAll.indeterminate = selectedPaths.length > 0 && selectedPaths.length < chks.length;
  }
}

/* 事件委托 */
document.addEventListener('click', function(e){
  var el = e.target.closest ? e.target.closest('[data-go],[data-open],[data-edit],[data-dl],[data-ren],[data-del],[data-close],[data-extract]') : null;
  if (!el) return;
  if (el.hasAttribute('data-close')) { closeM(el.getAttribute('data-close')); return; }
  if (el.hasAttribute('data-go')) { loadList(el.getAttribute('data-go')); return; }
  if (el.hasAttribute('data-open')) { loadList(el.getAttribute('data-open')); return; }
  if (el.hasAttribute('data-edit')) { openEdit(el.getAttribute('data-edit')); return; }
  if (el.hasAttribute('data-dl')) { location.href = API + '?action=download&path=' + encodeURIComponent(el.getAttribute('data-dl')); return; }
  if (el.hasAttribute('data-ren')) { doRename(el.getAttribute('data-ren'), el.getAttribute('data-name') || ''); return; }
  if (el.hasAttribute('data-del')) { doDelete(el.getAttribute('data-del'), el.getAttribute('data-name') || ''); return; }
  if (el.hasAttribute('data-extract')) { openExtract(el.getAttribute('data-extract')); return; }
});

/* 复选框变更更新选择状态 */
document.addEventListener('change', function(e){
  if (e.target.matches('.row-chk, #chkAll')) {
    updateSelectionUI();
  }
});

/* ---------- 编辑 ---------- */
function openEdit(path){
  post('read', {path: path}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '读取失败');
    editing = path;
    $('editTitle').textContent = '编辑：' + path;
    $('editor').value = j.data.content;
    $('editTip').textContent = '大小 ' + fmt(j.data.size) + ' · 修改时间 ' + fmtTime(j.data.mtime);
    openM('mEdit');
  }).catch(function(err){ toast(err.message, 'err'); });
}

$('btnSave').addEventListener('click', function(){
  if (!editing) return;
  var btn = this;
  btn.disabled = true;
  post('save', {path: editing, content: $('editor').value}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '保存失败');
    toast('已保存', 'ok');
    closeM('mEdit');
    return loadList(curPath);
  }).catch(function(err){ toast(err.message, 'err'); })
    .then(function(){ btn.disabled = false; });
});

/* ---------- 输入弹窗（新建/重命名） ---------- */
var inputMode = null, inputTarget = null;
function askInput(title, placeholder, value, onOk){
  inputMode = onOk; inputTarget = null;
  $('inputTitle').textContent = title;
  $('inputName').placeholder = placeholder;
  $('inputName').value = value || '';
  openM('mInput');
  setTimeout(function(){ $('inputName').focus(); $('inputName').select(); }, 50);
}

$('btnInputOk').addEventListener('click', function(){
  var v = $('inputName').value.trim();
  if (!v) { toast('请输入名称', 'err'); return; }
  var fn = inputMode;
  closeM('mInput');
  if (typeof fn === 'function') fn(v);
});
$('inputName').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); $('btnInputOk').click(); } });

$('btnMkdir').addEventListener('click', function(){
  askInput('新建文件夹', '文件夹名称', '', function(name){
    post('mkdir', {path: curPath, name: name}).then(function(j){
      if (!j.ok) throw new Error(j.msg || '创建失败');
      toast('已创建文件夹', 'ok');
      return loadList(curPath);
    }).catch(function(err){ toast(err.message, 'err'); });
  });
});

$('btnNewFile').addEventListener('click', function(){
  askInput('新建文件', '例如 note.txt', '', function(name){
    post('newfile', {path: curPath, name: name}).then(function(j){
      if (!j.ok) throw new Error(j.msg || '创建失败');
      toast('已创建文件', 'ok');
      return loadList(curPath).then(function(){ openEdit(j.data.path); });
    }).catch(function(err){ toast(err.message, 'err'); });
  });
});

function doRename(path, oldName){
  askInput('重命名', '新名称', oldName, function(name){
    post('rename', {path: path, name: name}).then(function(j){
      if (!j.ok) throw new Error(j.msg || '重命名失败');
      toast('已重命名', 'ok');
      return loadList(curPath);
    }).catch(function(err){ toast(err.message, 'err'); });
  });
}

/* ---------- 删除确认 ---------- */
var confirmCb = null;
function doDelete(path, name){
  $('confirmText').textContent = '确定删除「' + name + '」吗？';
  $('confirmSub').textContent = '删除后不可恢复，目录将连同其中全部内容一并删除。';
  confirmCb = function(){
    post('delete', {paths: JSON.stringify([path])}).then(function(j){
      if (!j.ok) throw new Error(j.msg || '删除失败');
      toast(j.msg, 'ok');
      return loadList(curPath);
    }).catch(function(err){ toast(err.message, 'err'); });
  };
  openM('mConfirm');
}
$('btnConfirmOk').addEventListener('click', function(){
  closeM('mConfirm');
  if (typeof confirmCb === 'function') confirmCb();
  confirmCb = null;
});

/* ---------- 移动 ---------- */
var movePaths = [];
$('btnMove').addEventListener('click', function(){
  if (!selectedPaths.length) { toast('请先选择要移动的项目', 'err'); return; }
  if (state.locked) { toast('容量超限，移动功能已关闭', 'err'); return; }
  movePaths = selectedPaths.slice();
  var names = movePaths.map(function(p){ return p.split('/').pop(); }).join('、');
  $('moveInfo').textContent = '将移动 ' + movePaths.length + ' 个项目：' + names;
  $('moveDst').value = '';
  openM('mMove');
});
$('btnMoveOk').addEventListener('click', function(){
  var dst = $('moveDst').value.trim();
  var btn = this;
  btn.disabled = true;
  post('move', {src_paths: JSON.stringify(movePaths), dst_path: dst}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '移动失败');
    toast(j.msg, 'ok');
    closeM('mMove');
    movePaths = [];
    return loadList(curPath);
  }).catch(function(err){ toast(err.message, 'err'); })
    .then(function(){ btn.disabled = false; });
});

/* ---------- 解压 ---------- */
var extractPath = '';
function openExtract(path){
  extractPath = path;
  var name = path.split('/').pop();
  $('extractInfo').textContent = '解压文件：' + name;
  $('extractDst').value = '';
  openM('mExtract');
}
$('btnExtractOk').addEventListener('click', function(){
  var dst = $('extractDst').value.trim();
  var btn = this;
  btn.disabled = true;
  post('extract', {path: extractPath, dst_path: dst}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '解压失败');
    toast(j.msg, 'ok');
    closeM('mExtract');
    extractPath = '';
    return loadList(curPath);
  }).catch(function(err){ toast(err.message, 'err'); })
    .then(function(){ btn.disabled = false; });
});

/* ---------- 压缩为 ZIP ---------- */
var zipPaths = [];
$('btnZip').addEventListener('click', function(){
  if (!selectedPaths.length) { toast('请先选择要压缩的项目', 'err'); return; }
  if (state.locked) { toast('容量超限，压缩功能已关闭', 'err'); return; }
  zipPaths = selectedPaths.slice();
  var names = zipPaths.map(function(p){ return p.split('/').pop(); }).join('、');
  $('zipInfo').textContent = '将压缩 ' + zipPaths.length + ' 个项目：' + names;
  $('zipName').value = 'archive.zip';
  openM('mZip');
});
$('btnZipOk').addEventListener('click', function(){
  var name = $('zipName').value.trim();
  if (!name) { toast('请输入压缩包名称', 'err'); return; }
  if (!name.toLowerCase().endsWith('.zip')) name += '.zip';
  var btn = this;
  btn.disabled = true;
  // zip_path 相对于当前目录
  var zipRel = curPath === '' ? name : curPath + '/' + name;
  post('zip', {src_paths: JSON.stringify(zipPaths), zip_path: zipRel}).then(function(j){
    if (!j.ok) throw new Error(j.msg || '压缩失败');
    toast(j.msg, 'ok');
    closeM('mZip');
    zipPaths = [];
    return loadList(curPath);
  }).catch(function(err){ toast(err.message, 'err'); })
    .then(function(){ btn.disabled = false; });
});

/* ---------- 上传 ---------- */
$('btnUpPick').addEventListener('click', function(){
  if (state.locked) { toast('容量超限，上传已关闭', 'err'); return; }
  $('fileInput').value = '';
  $('fileInput').click();
});

$('fileInput').addEventListener('change', function(){
  var files = Array.prototype.slice.call(this.files || []);
  if (!files.length) return;
  var ok = [], bad = [];
  files.forEach(function(f){
    if (f.size > state.maxUpload) bad.push(f.name + '（' + fmt(f.size) + '，超过 ' + state.maxUploadText + '）');
    else ok.push(f);
  });
  if (bad.length) toast('已跳过 ' + bad.length + ' 个超限文件：' + bad.slice(0,2).join('、'), 'err');
  if (!ok.length) return;

  var i = 0;
  function next(){
    if (i >= ok.length) { loadList(curPath); return; }
    var f = ok[i++];
    toast('正在上传 ' + f.name + '（' + i + '/' + ok.length + '）…');
    post('upload', {path: curPath}, [f]).then(function(j){
      if (j.data && j.data.locked){
        applyState({locked:true, size:j.data.size});
        toast('存储已达 50 MB，上传已关闭', 'err');
        return loadList(curPath);
      }
      var errs = (j.data && j.data.errors) || [];
      if (errs.length) toast(errs[0], 'err');
      else if (j.ok) toast('已上传 ' + f.name, 'ok');
      return refreshState().then(next);
    }).catch(function(e){
      toast(e.message, 'err');
      return refreshState().then(next);
    });
  }
  next();
});

$('btnRefresh').addEventListener('click', function(){ loadList(curPath); });

/* 弹窗关闭：点击遮罩 */
document.querySelectorAll('.mask').forEach(function(m){
  m.addEventListener('mousedown', function(e){ if (e.target === m) m.classList.remove('on'); });
});
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape'){ document.querySelectorAll('.mask.on').forEach(function(m){ m.classList.remove('on'); }); }
});

/* 初始：尝试恢复已登录会话，否则显示登录框 */
(function(){
  var f = new FormData(); f.append('action', 'resume');
  fetch(API, {method:'POST', body:f, credentials:'same-origin'})
    .then(function(r){ return r.json(); })
    .then(function(j){
      if (j.ok && j.data && j.data.auth){
        csrf = j.data.csrf;
        $('login').style.display = 'none';
        $('app').style.display = 'flex';
        applyState({size:j.data.size, locked:j.data.size > j.data.limit_lock, max_upload:j.data.max_upload});
        return loadList('');
      }
      needLogin();
    })
    .catch(function(){ needLogin(); });
})();
})();
</script>
</body>
</html>
