<?php
/* =========================================================================
 * 神农大战绿豆 · 全服同步 API（v1.1.1 · 第2.5卷）
 * -------------------------------------------------------------------------
 * 数据源：同目录 record.txt（三榜，可读可写，人工可改）
 * 账号：  accounts_data.php（PHP 数组，直接访问不会输出内容）
 * 部署要求：PHP 7.4+，游戏目录可写（record.txt / accounts_data.php / .sg_data.lock）
 * 调用示例：api.php?action=state
 * ========================================================================= */
declare(strict_types=1);
@date_default_timezone_set('Asia/Shanghai');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') { http_response_code(204); exit; }

const SG_RECORD_FILE = __DIR__ . '/record.txt';
const SG_ACCOUNTS_FILE = __DIR__ . '/accounts_data.php';
const SG_LOCK_FILE = __DIR__ . '/.sg_data.lock';

function respond(array $payload, int $code = 200): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(string $message, int $code = 200): void {
    respond(['ok' => false, 'error' => $message], $code);
}
function sg_today(): string { return date('Y-m-d'); }
function sg_post(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}
function sg_pw_hash(string $name, string $pw): string { return hash('sha256', $name . '|' . $pw . '|shennong-sync'); }
function sg_bosses(): array {
    return ['cheche' => '车车菌', 'shenwei_big' => '神威大绿豆', 'huangdou' => '黄豆', 'yangge' => '秧歌S豆', 'jieheniao' => '杰合鸟', 'mung_doctor' => '绿豆博士'];
}
function sg_clean(string $s): string {
    $s = str_replace(["\r", "\n", "\t"], ' ', $s);
    return str_replace('|', '/', trim($s));
}
function sg_lock(bool $exclusive, callable $fn) {
    $fp = @fopen(SG_LOCK_FILE, 'c');
    if (!$fp) return $fn();
    @flock($fp, $exclusive ? LOCK_EX : LOCK_SH);
    try { return $fn(); }
    finally { @flock($fp, LOCK_UN); @fclose($fp); }
}

/* ---------------------------------- 账号 ---------------------------------- */
function sg_load_accounts(): array {
    if (!is_file(SG_ACCOUNTS_FILE)) return [];
    $a = @include SG_ACCOUNTS_FILE;
    return is_array($a) ? $a : [];
}
function sg_save_accounts(array $accounts): void {
    $txt = "<?php\n// 自动生成：全服账号数据（包含密码哈希），请勿直接访问本文件\n// 由 api.php 读写；可用文本编辑器备份\nreturn " . var_export($accounts, true) . ";\n";
    $tmp = SG_ACCOUNTS_FILE . '.tmp';
    if (@file_put_contents($tmp, $txt, LOCK_EX) !== false) { @rename($tmp, SG_ACCOUNTS_FILE); }
    else { @file_put_contents(SG_ACCOUNTS_FILE, $txt, LOCK_EX); }
}
function sg_public_account(array $acc): array {
    return ['name' => $acc['name'], 'seeds' => (int)($acc['seeds'] ?? 0), 'createdAt' => $acc['createdAt'] ?? '', 'lastDaily' => $acc['lastDaily'] ?? ''];
}
function sg_add_token(array &$acc): string {
    $token = bin2hex(random_bytes(24));
    if (!isset($acc['tokens']) || !is_array($acc['tokens'])) $acc['tokens'] = [];
    $acc['tokens'][] = $token;
    if (count($acc['tokens']) > 8) $acc['tokens'] = array_slice($acc['tokens'], -8);
    return $token;
}
function sg_valid_token(array $acc, string $token): bool {
    if ($token === '' || !isset($acc['tokens']) || !is_array($acc['tokens'])) return false;
    return in_array($token, $acc['tokens'], true);
}

/* ---------------------------------- 榜单 ---------------------------------- */
function sg_empty_board(): array {
    return ['endless' => [], 'challenge' => [], 'entertainment' => [], 'meta' => ['version' => '3']];
}
function sg_legacy_boss_id(string $s): string {
    $map = sg_bosses();
    if (isset($map[$s])) return $s;
    foreach ($map as $id => $name) { if ($s === $name) return $id; }
    return 'all';
}
/** 解析 record.txt（兼容 v1.1 的新格式与旧的 4 段格式） */
function sg_parse_record(string $text): array {
    $board = sg_empty_board();
    $sec = '';
    foreach (preg_split('/\r?\n/', $text ?: '') as $line) {
        $t = trim($line);
        if ($t === '' || $t[0] === '#') continue;
        if (preg_match('/^\[(.+)\]$/u', $t, $m)) { $sec = trim($m[1]); continue; }
        if ($sec === '') {
            if (preg_match('/^([A-Za-z0-9_]+)\s*=\s*(.*)$/', $t, $m)) $board['meta'][$m[1]] = trim($m[2]);
            continue;
        }
        $t2 = preg_replace('/^\d+\s*[.、]\s*/u', '', $t);
        $p = array_map('trim', explode('|', $t2));
        if (count($p) < 2) continue;
        if ($sec === '无尽榜') {
            $board['endless'][] = ['name' => $p[0], 'score' => (int)($p[1] ?? 0), 'date' => $p[2] ?? '', 'note' => $p[3] ?? ''];
        } elseif ($sec === '挑战榜') {
            if (count($p) >= 5) {
                $board['challenge'][] = ['name' => $p[0], 'boss' => sg_legacy_boss_id($p[1]), 'bossName' => $p[2], 'time' => max(1, (int)$p[3]), 'date' => $p[4] ?? '', 'note' => $p[5] ?? ''];
            } else {
                $bossId = sg_legacy_boss_id($p[1] ?? 'all');
                $name = $p[1] ?? '全部';
                $time = (int)($p[2] ?? 86400); if ($time <= 0) $time = 86400;
                $date = $p[3] ?? '';
                $board['challenge'][] = ['name' => $p[0], 'boss' => $bossId, 'bossName' => ($bossId === 'all' ? '全部' : (sg_bosses()[$bossId] ?? $name)), 'time' => $time, 'date' => $date, 'note' => ''];
            }
        } elseif ($sec === '娱乐榜') {
            if (count($p) >= 5) {
                $board['entertainment'][] = ['name' => $p[0], 'mode' => $p[1], 'modeName' => $p[2], 'stages' => (int)$p[3], 'date' => $p[4] ?? '', 'note' => $p[5] ?? ''];
            } else {
                $board['entertainment'][] = ['name' => $p[0], 'mode' => 'all', 'modeName' => ($p[1] ?? '全部'), 'stages' => (int)($p[2] ?? 0), 'date' => $p[3] ?? '', 'note' => ''];
            }
        }
    }
    return $board;
}
function sg_ensure_baseline(array $b): array {
    foreach (['endless', 'challenge', 'entertainment'] as $k) if (!isset($b[$k]) || !is_array($b[$k])) $b[$k] = [];
    $has = false; foreach ($b['endless'] as $e) if (($e['name'] ?? '') === '王打') $has = true;
    if (!$has) $b['endless'][] = ['name' => '王打', 'score' => 0, 'date' => '', 'note' => '初始最低记录'];
    foreach (sg_bosses() as $id => $name) {
        $has = false; foreach ($b['challenge'] as $e) if (($e['name'] ?? '') === '王打' && ($e['boss'] ?? '') === $id) $has = true;
        if (!$has) $b['challenge'][] = ['name' => '王打', 'boss' => $id, 'bossName' => $name, 'time' => 86400, 'date' => '', 'note' => '初始最低记录'];
    }
    $has = false; foreach ($b['entertainment'] as $e) if (($e['name'] ?? '') === '王打') $has = true;
    if (!$has) $b['entertainment'][] = ['name' => '王打', 'mode' => 'all', 'modeName' => '全部', 'stages' => 0, 'date' => '', 'note' => '初始最低记录'];
    return $b;
}
function sg_sort_board(array &$b): void {
    usort($b['endless'], function ($a, $c) { return ((int)($c['score'] ?? 0)) <=> ((int)($a['score'] ?? 0)); });
    $order = array_keys(sg_bosses());
    usort($b['challenge'], function ($a, $c) use ($order) {
        $ia = array_search($a['boss'] ?? 'all', $order, true); $ic = array_search($c['boss'] ?? 'all', $order, true);
        $ia = $ia === false ? 99 : $ia; $ic = $ic === false ? 99 : $ic;
        if ($ia !== $ic) return $ia <=> $ic;
        return ((int)($a['time'] ?? 86400)) <=> ((int)($c['time'] ?? 86400));
    });
    usort($b['entertainment'], function ($a, $c) { return ((int)($c['stages'] ?? 0)) <=> ((int)($a['stages'] ?? 0)); });
}
function sg_write_record(array $board): string {
    $board = sg_ensure_baseline($board);
    sg_sort_board($board);
    $top = $board['endless'][0] ?? ['name' => '王打', 'score' => 0, 'date' => ''];
    $out = [];
    $out[] = '# 神农大战绿豆 · 全服三榜记录 record.txt（v1.1.1 · 第2.5卷）';
    $out[] = '# ===============================================================';
    $out[] = '# 本文件是网页版全服排行榜的唯一数据源：api.php 读写本文件，所有玩家共享。';
    $out[] = '# 手工修改本文件也会在刷新页面后生效（保持字段顺序即可）。';
    $out[] = '# 无尽榜： 名次. 昵称 | 分数 | 日期 | 备注';
    $out[] = '# 挑战榜： 名次. 昵称 | BossId | Boss名 | 用时(秒) | 日期 | 备注';
    $out[] = '# 娱乐榜： 名次. 昵称 | 模式id | 模式名 | 闯关数 | 日期 | 备注';
    $out[] = '# 同名玩家在同一榜单（挑战榜为同一 Boss）只保留最佳成绩。';
    $out[] = '# ===============================================================';
    $out[] = '';
    $out[] = 'version=3';
    $out[] = 'best_score=' . (int)($top['score'] ?? 0);
    $out[] = 'best_name=' . sg_clean((string)($top['name'] ?? '王打'));
    $out[] = 'best_date=' . sg_clean((string)($top['date'] ?? ''));
    $out[] = '';
    $out[] = '[无尽榜]';
    foreach ($board['endless'] as $i => $e) $out[] = ($i + 1) . '. ' . sg_clean((string)$e['name']) . ' | ' . (int)$e['score'] . ' | ' . sg_clean((string)($e['date'] ?? '')) . ' | ' . sg_clean((string)($e['note'] ?? ''));
    $out[] = '';
    $out[] = '[挑战榜]';
    foreach ($board['challenge'] as $i => $e) $out[] = ($i + 1) . '. ' . sg_clean((string)$e['name']) . ' | ' . sg_clean((string)$e['boss']) . ' | ' . sg_clean((string)($e['bossName'] ?? '')) . ' | ' . (int)($e['time'] ?? 86400) . ' | ' . sg_clean((string)($e['date'] ?? '')) . ' | ' . sg_clean((string)($e['note'] ?? ''));
    $out[] = '';
    $out[] = '[娱乐榜]';
    foreach ($board['entertainment'] as $i => $e) $out[] = ($i + 1) . '. ' . sg_clean((string)$e['name']) . ' | ' . sg_clean((string)($e['mode'] ?? 'all')) . ' | ' . sg_clean((string)($e['modeName'] ?? '全部')) . ' | ' . (int)($e['stages'] ?? 0) . ' | ' . sg_clean((string)($e['date'] ?? '')) . ' | ' . sg_clean((string)($e['note'] ?? ''));
    $text = implode("\n", $out) . "\n";
    if (@file_put_contents(SG_RECORD_FILE, $text, LOCK_EX) === false) fail('服务器无法写入 record.txt，请检查文件权限');
    return $text;
}
function sg_read_record(): string {
    $t = @file_get_contents(SG_RECORD_FILE);
    return $t === false ? '' : $t;
}

/* ------------------------------- 榜单/名次计算 ------------------------------- */
function sg_best_rank(array $board, string $name): int {
    $best = 0;
    $list = $board['endless']; usort($list, function ($a, $c) { return ((int)($c['score'] ?? 0)) <=> ((int)($a['score'] ?? 0)); });
    foreach ($list as $i => $e) { if (($e['name'] ?? '') === $name) { $best = $i + 1; break; } }
    foreach (sg_bosses() as $id => $bossName) {
        $sub = array_values(array_filter($board['challenge'], function ($e) use ($id) { return ($e['boss'] ?? '') === $id; }));
        usort($sub, function ($a, $c) { return ((int)($a['time'] ?? 86400)) <=> ((int)($c['time'] ?? 86400)); });
        foreach ($sub as $i => $e) { if (($e['name'] ?? '') === $name) { if ($best === 0 || $i + 1 < $best) $best = $i + 1; break; } }
    }
    $ent = $board['entertainment']; usort($ent, function ($a, $c) { return ((int)($c['stages'] ?? 0)) <=> ((int)($a['stages'] ?? 0)); });
    foreach ($ent as $i => $e) { if (($e['name'] ?? '') === $name) { if ($best === 0 || $i + 1 < $best) $best = $i + 1; break; } }
    return $best;
}
function sg_daily(array &$acc, array $board): array {
    if (($acc['lastDaily'] ?? '') === sg_today()) return ['ok' => false, 'amount' => 0, 'rank' => 0];
    $acc['lastDaily'] = sg_today();
    $rank = sg_best_rank($board, (string)$acc['name']);
    if ($rank === 1) $amount = 50; elseif ($rank === 2) $amount = 40; elseif ($rank === 3) $amount = 30; elseif ($rank > 0) $amount = 25; else $amount = 20;
    $acc['seeds'] = (int)($acc['seeds'] ?? 0) + $amount;
    return ['ok' => true, 'amount' => $amount, 'rank' => $rank];
}

/* --------------------------------- 路由 ---------------------------------- */
$action = isset($_GET['action']) ? (string)$_GET['action'] : '';

if ($action === 'state') {
    respond(sg_lock(false, function () {
        $accs = sg_load_accounts();
        return ['ok' => true, 'record' => sg_read_record(), 'accountNames' => array_keys($accs), 'serverTime' => date('c'), 'today' => sg_today()];
    }));
}

if ($action === 'ping') respond(['ok' => true, 'version' => '1.1.1', 'time' => date('c')]);

if ($action === 'register' || $action === 'login' || $action === 'token_login') {
    $d = sg_post();
    $name = trim((string)($d['name'] ?? ''));
    $pw = (string)($d['password'] ?? '');
    respond(sg_lock(true, function () use ($action, $d, $name, $pw) {
        $accounts = sg_load_accounts();
        $board = sg_ensure_baseline(sg_parse_record(sg_read_record()));
        if ($action === 'register') {
            if ($name === '') fail('昵称不能为空');
            if (mb_strlen($name) > 12) fail('昵称最多 12 个字');
            if ($name === '无名神农') fail('“无名神农”是游客保留名，请换一个昵称');
            if (preg_match('/[|\r\n\t<>]/u', $name)) fail('昵称不能包含 | < > 或换行');
            if (mb_strlen($pw) < 4) fail('密码至少 4 位');
            if (isset($accounts[$name])) fail('这个昵称已经被注册了，直接登录即可');
            $acc = ['name' => $name, 'passwordHash' => sg_pw_hash($name, $pw), 'seeds' => 0, 'createdAt' => date('c'), 'lastDaily' => '', 'cleared' => [], 'tokens' => []];
            $daily = sg_daily($acc, $board);
            $token = sg_add_token($acc);
            $accounts[$name] = $acc;
            sg_save_accounts($accounts);
            respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($acc), 'daily' => $daily]);
        }
        if ($action === 'token_login') {
            $token = (string)($d['token'] ?? '');
            if ($name === '' || !isset($accounts[$name]) || !sg_valid_token($accounts[$name], $token)) fail('登录状态已失效，请重新登录');
            $daily = sg_daily($accounts[$name], $board);
            sg_save_accounts($accounts);
            respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($accounts[$name]), 'daily' => $daily]);
        }
        // login
        if ($name === '' || !isset($accounts[$name])) fail('昵称或密码不正确');
        if (!hash_equals((string)($accounts[$name]['passwordHash'] ?? ''), sg_pw_hash($name, $pw))) fail('昵称或密码不正确');
        $daily = sg_daily($accounts[$name], $board);
        $token = sg_add_token($accounts[$name]);
        sg_save_accounts($accounts);
        respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($accounts[$name]), 'daily' => $daily]);
    }));
}

if ($action === 'submit') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $type = (string)($d['type'] ?? '');
        $name = trim((string)($d['name'] ?? ''));
        if ($name === '') $name = '无名神农';
        $token = (string)($d['token'] ?? '');
        $accounts = sg_load_accounts();
        $board = sg_ensure_baseline(sg_parse_record(sg_read_record()));
        $isAccount = false;
        if ($name !== '无名神农') {
            if (!isset($accounts[$name]) || !sg_valid_token($accounts[$name], $token)) fail('登录状态已失效，请重新登录后再提交');
            $isAccount = true;
        }
        $seedsAdded = 0; $rank = 0; $first = false;
        if ($type === 'endless') {
            $score = max(0, (int)($d['score'] ?? 0));
            if ($score > 1000000000) fail('分数超出允许范围');
            $found = false;
            foreach ($board['endless'] as $i => $e) {
                if (($e['name'] ?? '') === $name) { $found = true; if ($score > (int)($e['score'] ?? 0)) { $board['endless'][$i]['score'] = $score; $board['endless'][$i]['date'] = sg_today(); } break; }
            }
            if (!$found) $board['endless'][] = ['name' => $name, 'score' => $score, 'date' => sg_today(), 'note' => ''];
            sg_sort_board($board);
            foreach ($board['endless'] as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
            if ($isAccount) { $seedsAdded = intdiv($score, 1000) * 10; $accounts[$name]['seeds'] = (int)($accounts[$name]['seeds'] ?? 0) + $seedsAdded; }
        } elseif ($type === 'challenge') {
            $bossId = (string)($d['bossId'] ?? '');
            $bosses = sg_bosses();
            if (!isset($bosses[$bossId])) fail('未知的挑战 Boss');
            $time = max(1, min(86400, (int)($d['time'] ?? 86400)));
            $found = false;
            foreach ($board['challenge'] as $i => $e) {
                if (($e['name'] ?? '') === $name && ($e['boss'] ?? '') === $bossId) { $found = true; if ($time < (int)($e['time'] ?? 86400)) { $board['challenge'][$i]['time'] = $time; $board['challenge'][$i]['bossName'] = $bosses[$bossId]; $board['challenge'][$i]['date'] = sg_today(); } break; }
            }
            if (!$found) $board['challenge'][] = ['name' => $name, 'boss' => $bossId, 'bossName' => $bosses[$bossId], 'time' => $time, 'date' => sg_today(), 'note' => ''];
            sg_sort_board($board);
            $sub = []; foreach ($board['challenge'] as $e) if (($e['boss'] ?? '') === $bossId) $sub[] = $e;
            usort($sub, function ($a, $c) { return ((int)$a['time']) <=> ((int)$c['time']); });
            foreach ($sub as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
            if ($isAccount) { $seedsAdded = 50; $accounts[$name]['seeds'] = (int)($accounts[$name]['seeds'] ?? 0) + 50; }
        } elseif ($type === 'entertainment') {
            $mode = substr(sg_clean((string)($d['mode'] ?? 'all')), 0, 30);
            $modeName = substr(sg_clean((string)($d['modeName'] ?? $mode)), 0, 30);
            $stages = max(0, min(9999, (int)($d['stages'] ?? 0)));
            $found = false;
            foreach ($board['entertainment'] as $i => $e) {
                if (($e['name'] ?? '') === $name) { $found = true; if ($stages > (int)($e['stages'] ?? 0)) { $board['entertainment'][$i]['stages'] = $stages; $board['entertainment'][$i]['mode'] = $mode; $board['entertainment'][$i]['modeName'] = $modeName; $board['entertainment'][$i]['date'] = sg_today(); } break; }
            }
            if (!$found) $board['entertainment'][] = ['name' => $name, 'mode' => $mode, 'modeName' => $modeName, 'stages' => $stages, 'date' => sg_today(), 'note' => ''];
            sg_sort_board($board);
            foreach ($board['entertainment'] as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
        } elseif ($type === 'story') {
            if (!$isAccount) fail('登录后才能同步剧情首通奖励');
            $levelId = (string)($d['levelId'] ?? '');
            if (!preg_match('/^L\d{2}$/', $levelId)) fail('关卡编号无效');
            if (!isset($accounts[$name]['cleared']) || !is_array($accounts[$name]['cleared'])) $accounts[$name]['cleared'] = [];
            if (empty($accounts[$name]['cleared'][$levelId])) {
                $accounts[$name]['cleared'][$levelId] = 1;
                $first = true; $seedsAdded = 180;
                $accounts[$name]['seeds'] = (int)($accounts[$name]['seeds'] ?? 0) + 180;
            }
            $accOut = $accounts[$name];
            sg_save_accounts($accounts);
            respond(['ok' => true, 'type' => 'story', 'first' => $first, 'seedsAdded' => $seedsAdded, 'account' => sg_public_account($accOut)]);
        } else {
            fail('未知的成绩类型');
        }
        $recordText = sg_write_record($board);
        $accOut = null;
        if ($isAccount) { sg_save_accounts($accounts); $accOut = sg_public_account($accounts[$name]); }
        respond(['ok' => true, 'type' => $type, 'rank' => $rank, 'seedsAdded' => $seedsAdded, 'account' => $accOut, 'record' => $recordText]);
    }));
}

fail('未知的 action', 404);
