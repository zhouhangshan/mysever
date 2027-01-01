<?php
/* =========================================================================
 * 神农大战绿豆 · 全服同步 API（V2.0.0 · 剧情重置第一季 / 稻三 / 2.0 特殊单位调整）
 * -------------------------------------------------------------------------
 * 数据源：同目录 record.txt（四榜：无尽 / 挑战 / 娱乐 / 屠猪，可读可写，人工可改）
 * 账号：  accounts_data.php（PHP 数组，直接访问不会输出内容）
 * 新增： 拥有水稻 / 水稻商店（兑换、诱导抽卡、复苏）/ 改名改密 / 游客成绩归属
 * V1.3： 屠猪榜 / boss_reward（白蛋、紫黑蛋、野猪王、双蛋奖励）
 * V1.4： 金卡全部进入独立诱导池；默认拥有/兑换移除金卡；清理旧的临时植物入库
 * V1.5： 新增 pool_daosan -> rice_daosan（共 9 个诱导卡池）；接口版本 1.5.0
 * V2.0： 接口版本 2.0.0；卡池/默认拥有/兑换池不变，客户端新增胜喵头像与身份合一、特殊单位调整
 * 部署要求：PHP 7.4+，游戏目录可写（record.txt / accounts_data.php / .sg_data.lock）
 * 调用示例：api.php?action=state
 * ========================================================================= */
declare(strict_types=1);
@date_default_timezone_set('Asia/Shanghai');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') { http_response_code(204); exit; }

const SG_VERSION = '2.0.0';
const SG_RECORD_FILE = __DIR__ . '/record.txt';
const SG_ACCOUNTS_FILE = __DIR__ . '/accounts_data.php';
const SG_LOCK_FILE = __DIR__ . '/.sg_data.lock';
const SG_TASTY_PRICE = 90;
const SG_PITY = 90;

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
    return ['cheche' => '车车菌', 'shenwei_big' => '神威大绿豆', 'huangdou' => '黄豆', 'yangge' => '秧歌S豆', 'jieheniao' => '杰合鸟', 'mung_doctor' => '绿豆博士', 'boar_king' => '野猪王'];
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

/* --------------------------- V1.2 商店 / 拥有数据 --------------------------- */
function sg_default_owned(): array {
    return ['rice_shooter','rice_altar','rice_wall','rice_cannon','ice_tea_vine','rice_mine','mung_lobber','rice_wave','rice_spear','rice_sun','boar_rider','rice_gundam','rice_base','rice_harvest','rice_sky','rice_panda','rice_cat','rice_ergui','rice_eater','rice_charm','rende_shield','rice_big','mung_pet','rice_sniper','rice_twin','rice_frost','rice_thunder','rice_flame','rice_melee','rice_mortar','rice_gravity','rice_bank','rice_lighthouse','rice_armor','rice_spring','rice_stun','rice_poison','rice_root'];
}
function sg_exchange(): array {
    return ['rice_true' => 300, 'rice_reaver' => 1200, 'rice_icy' => 800, 'rice_bomb' => 500];
}
function sg_pools(): array {
    return ['pool_turret' => 'rice_turret', 'pool_spicy' => 'rice_spicy', 'pool_chicken' => 'wangda_chicken', 'pool_kaiji' => 'monster_rice', 'pool_energy' => 'rice_energy', 'pool_barrage' => 'rice_barrage', 'pool_idol' => 'rice_idol', 'pool_overlord' => 'rice_overlord', 'pool_daosan' => 'rice_daosan'];
}
function sg_ensure_account(array $acc): array {
    if (!isset($acc['seeds'])) $acc['seeds'] = 0;
    if (!isset($acc['owned']) || !is_array($acc['owned'])) $acc['owned'] = sg_default_owned();
    $acc['owned'] = array_values(array_unique(array_map('strval', $acc['owned'])));
    // V1.4：战神稻只在局内临时存在，过滤历史上被旧版接口永久写入的库存。
    $acc['owned'] = array_values(array_filter($acc['owned'], function ($id) { return $id !== 'warrior_rice'; }));
    if (!$acc['owned']) $acc['owned'] = sg_default_owned();
    $acc['tasty'] = (int)($acc['tasty'] ?? 0);
    $acc['mutants'] = (int)($acc['mutants'] ?? 0);
    $acc['endlessBonus'] = (int)($acc['endlessBonus'] ?? 0);
    if (!isset($acc['gacha']) || !is_array($acc['gacha'])) $acc['gacha'] = [];
    if (!isset($acc['cleared']) || !is_array($acc['cleared'])) $acc['cleared'] = [];
    return $acc;
}

/* ---------------------------------- 账号 ---------------------------------- */
function sg_load_accounts(): array {
    if (!is_file(SG_ACCOUNTS_FILE)) return [];
    $a = @include SG_ACCOUNTS_FILE;
    if (!is_array($a)) return [];
    foreach ($a as $k => $acc) { if (is_array($acc)) $a[$k] = sg_ensure_account($acc); }
    return $a;
}
function sg_save_accounts(array $accounts): void {
    $txt = "<?php\n// 自动生成：全服账号数据（包含密码哈希与水稻拥有数据），请勿直接访问本文件\n// 由 api.php 读写；可用文本编辑器备份\nreturn " . var_export($accounts, true) . ";\n";
    $tmp = SG_ACCOUNTS_FILE . '.tmp';
    if (@file_put_contents($tmp, $txt, LOCK_EX) !== false) { @rename($tmp, SG_ACCOUNTS_FILE); }
    else { @file_put_contents(SG_ACCOUNTS_FILE, $txt, LOCK_EX); }
}
function sg_public_account(array $acc): array {
    $acc = sg_ensure_account($acc);
    return [
        'name' => $acc['name'], 'seeds' => (int)($acc['seeds'] ?? 0),
        'createdAt' => $acc['createdAt'] ?? '', 'lastDaily' => $acc['lastDaily'] ?? '',
        'owned' => array_values($acc['owned']), 'tasty' => (int)$acc['tasty'],
        'mutants' => (int)$acc['mutants'], 'endlessBonus' => (int)$acc['endlessBonus'],
        'gacha' => $acc['gacha'], 'cleared' => array_keys($acc['cleared']),
    ];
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
/** 校验登录并返回账号名（失败直接 fail） */
function sg_require_account(array $accounts, array $d): string {
    $name = trim((string)($d['name'] ?? ''));
    $token = (string)($d['token'] ?? '');
    if ($name === '' || !isset($accounts[$name]) || !sg_valid_token($accounts[$name], $token)) fail('登录状态已失效，请重新登录');
    return $name;
}

/* ---------------------------------- 榜单 ---------------------------------- */
function sg_empty_board(): array {
    return ['endless' => [], 'challenge' => [], 'entertainment' => [], 'boar' => [], 'meta' => ['version' => '4']];
}
function sg_legacy_boss_id(string $s): string {
    $map = sg_bosses();
    if (isset($map[$s])) return $s;
    foreach ($map as $id => $name) { if ($s === $name) return $id; }
    return 'all';
}
/** 解析 record.txt（兼容旧格式） */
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
        } elseif ($sec === '屠猪榜') {
            $board['boar'][] = ['name' => $p[0], 'time' => max(1, (int)($p[1] ?? 86400)), 'date' => $p[2] ?? '', 'note' => $p[3] ?? ''];
        }
    }
    return $board;
}
function sg_ensure_baseline(array $b): array {
    foreach (['endless', 'challenge', 'entertainment', 'boar'] as $k) if (!isset($b[$k]) || !is_array($b[$k])) $b[$k] = [];
    $has = false; foreach ($b['endless'] as $e) if (($e['name'] ?? '') === '王打') $has = true;
    if (!$has) $b['endless'][] = ['name' => '王打', 'score' => 0, 'date' => '', 'note' => '初始最低记录'];
    foreach (sg_bosses() as $id => $name) {
        $has = false; foreach ($b['challenge'] as $e) if (($e['name'] ?? '') === '王打' && ($e['boss'] ?? '') === $id) $has = true;
        if (!$has) $b['challenge'][] = ['name' => '王打', 'boss' => $id, 'bossName' => $name, 'time' => 86400, 'date' => '', 'note' => '初始最低记录'];
    }
    $has = false; foreach ($b['entertainment'] as $e) if (($e['name'] ?? '') === '王打') $has = true;
    if (!$has) $b['entertainment'][] = ['name' => '王打', 'mode' => 'all', 'modeName' => '全部', 'stages' => 0, 'date' => '', 'note' => '初始最低记录'];
    $has = false; foreach ($b['boar'] as $e) if (($e['name'] ?? '') === '王打') $has = true;
    if (!$has) $b['boar'][] = ['name' => '王打', 'time' => 86400, 'date' => '', 'note' => '初始最低记录'];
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
    usort($b['boar'], function ($a, $c) { return ((int)($a['time'] ?? 86400)) <=> ((int)($c['time'] ?? 86400)); });
}
/** 同名合并：无尽取最高、挑战同 Boss 取最快、娱乐取最多 */
function sg_dedupe_board(array $b): array {
    $end = [];
    foreach ($b['endless'] as $e) {
        $n = (string)($e['name'] ?? ''); if ($n === '') continue;
        if (!isset($end[$n]) || (int)($e['score'] ?? 0) > (int)($end[$n]['score'] ?? 0)) $end[$n] = $e;
    }
    $b['endless'] = array_values($end);
    $ch = [];
    foreach ($b['challenge'] as $e) {
        $n = (string)($e['name'] ?? ''); $boss = (string)($e['boss'] ?? 'all'); $k = $n . '|' . $boss;
        if (!isset($ch[$k]) || (int)($e['time'] ?? 86400) < (int)($ch[$k]['time'] ?? 86400)) $ch[$k] = $e;
    }
    $b['challenge'] = array_values($ch);
    $ent = [];
    foreach ($b['entertainment'] as $e) {
        $n = (string)($e['name'] ?? '');
        if (!isset($ent[$n]) || (int)($e['stages'] ?? 0) > (int)($ent[$n]['stages'] ?? 0)) $ent[$n] = $e;
    }
    $b['entertainment'] = array_values($ent);
    $boar = [];
    foreach ($b['boar'] as $e) {
        $n = (string)($e['name'] ?? ''); if ($n === '') continue;
        if (!isset($boar[$n]) || (int)($e['time'] ?? 86400) < (int)($boar[$n]['time'] ?? 86400)) $boar[$n] = $e;
    }
    $b['boar'] = array_values($boar);
    return sg_ensure_baseline($b);
}
function sg_write_record(array $board): string {
    $board = sg_dedupe_board($board);
    sg_sort_board($board);
    $top = $board['endless'][0] ?? ['name' => '王打', 'score' => 0, 'date' => ''];
    $out = [];
    $out[] = '# 神农大战绿豆 · 全服四榜记录 record.txt（v1.4.0 · 数值重定标 / 屠猪勇士）';
    $out[] = '# ===============================================================';
    $out[] = '# 本文件是网页版全服排行榜的唯一数据源：api.php 读写本文件，所有玩家共享。';
    $out[] = '# 手工修改本文件也会在刷新页面后生效（保持字段顺序即可）。';
    $out[] = '# 无尽榜： 名次. 昵称 | 分数（含无尽积分加成） | 日期 | 备注';
    $out[] = '# 挑战榜： 名次. 昵称 | BossId | Boss名 | 用时(秒) | 日期 | 备注';
    $out[] = '# 娱乐榜： 名次. 昵称 | 模式id | 模式名 | 闯关数 | 日期 | 备注';
    $out[] = '# 屠猪榜： 名次. 昵称 | 击败野猪王用时(秒) | 日期 | 备注';
    $out[] = '# 同名玩家在同一榜单（挑战榜为同一 Boss）只保留最佳成绩。';
    $out[] = '# ===============================================================';
    $out[] = '';
    $out[] = 'version=4';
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
    $out[] = '';
    $out[] = '[屠猪榜]';
    foreach ($board['boar'] as $i => $e) $out[] = ($i + 1) . '. ' . sg_clean((string)$e['name']) . ' | ' . (int)($e['time'] ?? 86400) . ' | ' . sg_clean((string)($e['date'] ?? '')) . ' | ' . sg_clean((string)($e['note'] ?? ''));
    $out[] = '';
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
function sg_seed_rate(array $acc): int {
    $n = isset($acc['cleared']) && is_array($acc['cleared']) ? count($acc['cleared']) : 0;
    return max(1, min(10, 1 + $n));
}
/** 从一个排行榜中移除一条“无名神农”记录（登录归属时，只移除当前这一局对应的那条） */
function sg_claim_guest(array &$board, string $type, array $d): bool {
    $removed = false;
    if ($type === 'endless') {
        $score = (int)($d['guestScore'] ?? ($d['score'] ?? 0));
        foreach ($board['endless'] as $i => $e) {
            if (($e['name'] ?? '') === '无名神农' && (int)($e['score'] ?? 0) === $score) { unset($board['endless'][$i]); $removed = true; break; }
        }
    } elseif ($type === 'challenge') {
        $bossId = (string)($d['bossId'] ?? '');
        $time = (int)($d['guestTime'] ?? ($d['time'] ?? 0));
        foreach ($board['challenge'] as $i => $e) {
            if (($e['name'] ?? '') === '无名神农' && ($e['boss'] ?? '') === $bossId && (int)($e['time'] ?? 0) === $time) { unset($board['challenge'][$i]); $removed = true; break; }
        }
    } elseif ($type === 'entertainment') {
        $stages = (int)($d['guestStages'] ?? ($d['stages'] ?? 0));
        foreach ($board['entertainment'] as $i => $e) {
            if (($e['name'] ?? '') === '无名神农' && (int)($e['stages'] ?? 0) === $stages) { unset($board['entertainment'][$i]); $removed = true; break; }
        }
    } elseif ($type === 'boar') {
        $time = (int)($d['guestTime'] ?? ($d['time'] ?? 0));
        foreach ($board['boar'] as $i => $e) {
            if (($e['name'] ?? '') === '无名神农' && (int)($e['time'] ?? 0) === $time) { unset($board['boar'][$i]); $removed = true; break; }
        }
    }
    if ($removed) {
        foreach (['endless', 'challenge', 'entertainment', 'boar'] as $k) $board[$k] = array_values($board[$k]);
    }
    return $removed;
}
function sg_valid_name(string $name, array $accounts, string $self = ''): void {
    if ($name === '') fail('昵称不能为空');
    if (mb_strlen($name) > 12) fail('昵称最多 12 个字');
    if ($name === '无名神农') fail('“无名神农”是游客保留名，请换一个昵称');
    if (preg_match('/[|\r\n\t<>]/u', $name)) fail('昵称不能包含 | < > 或换行');
    if (isset($accounts[$name]) && $name !== $self) fail('这个昵称已经被注册了');
}
/** 账号改名：排行榜中的旧名字同步改为新名字（并合并可能产生的重复） */
function sg_rename_in_board(array &$board, string $old, string $new): void {
    foreach (['endless', 'challenge', 'entertainment', 'boar'] as $k) {
        foreach ($board[$k] as $i => $e) { if (($e['name'] ?? '') === $old) $board[$k][$i]['name'] = $new; }
    }
}

/* --------------------------------- 路由 ---------------------------------- */
$action = isset($_GET['action']) ? (string)$_GET['action'] : '';

if ($action === 'state') {
    respond(sg_lock(false, function () {
        $accs = sg_load_accounts();
        return ['ok' => true, 'version' => SG_VERSION, 'record' => sg_read_record(), 'accountNames' => array_keys($accs), 'serverTime' => date('c'), 'today' => sg_today()];
    }));
}

if ($action === 'ping') respond(['ok' => true, 'version' => SG_VERSION, 'time' => date('c')]);

if ($action === 'register' || $action === 'login' || $action === 'token_login') {
    $d = sg_post();
    $name = trim((string)($d['name'] ?? ''));
    $pw = (string)($d['password'] ?? '');
    respond(sg_lock(true, function () use ($action, $d, $name, $pw) {
        $accounts = sg_load_accounts();
        $board = sg_ensure_baseline(sg_parse_record(sg_read_record()));
        if ($action === 'register') {
            sg_valid_name($name, $accounts);
            if (mb_strlen($pw) < 4) fail('密码至少 4 位');
            $acc = sg_ensure_account(['name' => $name, 'passwordHash' => sg_pw_hash($name, $pw), 'seeds' => 0, 'createdAt' => date('c'), 'lastDaily' => '', 'cleared' => [], 'tokens' => []]);
            $daily = sg_daily($acc, $board);
            $token = sg_add_token($acc);
            $accounts[$name] = $acc;
            sg_save_accounts($accounts);
            respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($acc), 'daily' => $daily]);
        }
        if ($action === 'token_login') {
            $token = (string)($d['token'] ?? '');
            if ($name === '' || !isset($accounts[$name]) || !sg_valid_token($accounts[$name], $token)) fail('登录状态已失效，请重新登录');
            $accounts[$name] = sg_ensure_account($accounts[$name]);
            $daily = sg_daily($accounts[$name], $board);
            sg_save_accounts($accounts);
            respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($accounts[$name]), 'daily' => $daily]);
        }
        // login
        if ($name === '' || !isset($accounts[$name])) fail('昵称或密码不正确');
        if (!hash_equals((string)($accounts[$name]['passwordHash'] ?? ''), sg_pw_hash($name, $pw))) fail('昵称或密码不正确');
        $accounts[$name] = sg_ensure_account($accounts[$name]);
        $daily = sg_daily($accounts[$name], $board);
        $token = sg_add_token($accounts[$name]);
        sg_save_accounts($accounts);
        respond(['ok' => true, 'name' => $name, 'token' => $token, 'account' => sg_public_account($accounts[$name]), 'daily' => $daily]);
    }));
}

/* ------------------------------- 成绩提交 ------------------------------- */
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
        $seedsAdded = 0; $rank = 0; $first = false; $finalScore = null; $recordText = null;
        $claim = !empty($d['claimGuest']);
        if ($type === 'endless') {
            $baseScore = max(0, (int)($d['score'] ?? 0));
            $bonus = $isAccount ? (int)($accounts[$name]['endlessBonus'] ?? 0) : 0;
            $score = $baseScore + $bonus;
            if ($score > 1000000000) fail('分数超出允许范围');
            $finalScore = $score;
            $found = false;
            foreach ($board['endless'] as $i => $e) {
                if (($e['name'] ?? '') === $name) { $found = true; if ($score > (int)($e['score'] ?? 0)) { $board['endless'][$i]['score'] = $score; $board['endless'][$i]['date'] = sg_today(); } break; }
            }
            if (!$found) $board['endless'][] = ['name' => $name, 'score' => $score, 'date' => sg_today(), 'note' => ''];
            if ($isAccount && $claim) sg_claim_guest($board, 'endless', $d);
            sg_sort_board($board);
            foreach ($board['endless'] as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
            if ($isAccount) {
                $seedsAdded = intdiv($score, 1000) * sg_seed_rate($accounts[$name]);
                $accounts[$name]['seeds'] = (int)($accounts[$name]['seeds'] ?? 0) + $seedsAdded;
            }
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
            if ($isAccount && $claim) sg_claim_guest($board, 'challenge', $d);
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
            if ($isAccount && $claim) sg_claim_guest($board, 'entertainment', $d);
            sg_sort_board($board);
            foreach ($board['entertainment'] as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
        } elseif ($type === 'boar') {
            // 屠猪榜：击败野猪王的用时（同名取最快）。游客可提交为“无名神农”。
            $time = max(1, min(86400, (int)($d['time'] ?? 86400)));
            $found = false;
            foreach ($board['boar'] as $i => $e) {
                if (($e['name'] ?? '') === $name) {
                    $found = true;
                    if ($time < (int)($e['time'] ?? 86400)) {
                        $board['boar'][$i]['time'] = $time;
                        $board['boar'][$i]['date'] = sg_today();
                        $board['boar'][$i]['note'] = '屠猪勇士';
                    }
                    break;
                }
            }
            if (!$found) $board['boar'][] = ['name' => $name, 'time' => $time, 'date' => sg_today(), 'note' => '屠猪勇士'];
            if ($isAccount && $claim) sg_claim_guest($board, 'boar', $d);
            sg_sort_board($board);
            foreach ($board['boar'] as $i => $e) if (($e['name'] ?? '') === $name) { $rank = $i + 1; break; }
        } elseif ($type === 'story') {
            if (!$isAccount) fail('登录后才能同步剧情首通奖励');
            $levelId = (string)($d['levelId'] ?? '');
            if (!preg_match('/^L\d{2}$/', $levelId)) fail('关卡编号无效');
            if (!isset($accounts[$name]['cleared']) || !is_array($accounts[$name]['cleared'])) $accounts[$name]['cleared'] = [];
            if (empty($accounts[$name]['cleared'][$levelId])) {
                $accounts[$name]['cleared'][$levelId] = 1;
                $first = true; $seedsAdded = 500;
                $accounts[$name]['seeds'] = (int)($accounts[$name]['seeds'] ?? 0) + 500;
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
        respond(['ok' => true, 'type' => $type, 'rank' => $rank, 'seedsAdded' => $seedsAdded, 'finalScore' => $finalScore, 'account' => $accOut, 'record' => $recordText]);
    }));
}

/* ------------------------------- 改名 / 改密 ------------------------------- */
if ($action === 'rename') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $newName = trim((string)($d['newName'] ?? ''));
        $pw = (string)($d['password'] ?? '');
        if (!hash_equals((string)($accounts[$name]['passwordHash'] ?? ''), sg_pw_hash($name, $pw))) fail('当前密码不正确');
        sg_valid_name($newName, $accounts, $name);
        if ($newName === $name) fail('新用户名与当前用户名相同');
        $acc = sg_ensure_account($accounts[$name]);
        $acc['name'] = $newName;
        $acc['passwordHash'] = sg_pw_hash($newName, $pw);
        $accounts[$newName] = $acc;
        unset($accounts[$name]);
        $board = sg_ensure_baseline(sg_parse_record(sg_read_record()));
        sg_rename_in_board($board, $name, $newName);
        $recordText = sg_write_record($board);
        sg_save_accounts($accounts);
        respond(['ok' => true, 'name' => $newName, 'account' => sg_public_account($acc), 'record' => $recordText, 'oldName' => $name]);
    }));
}
if ($action === 'change_password') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $old = (string)($d['oldPassword'] ?? '');
        $new = (string)($d['newPassword'] ?? '');
        if (!hash_equals((string)($accounts[$name]['passwordHash'] ?? ''), sg_pw_hash($name, $old))) fail('当前密码不正确');
        if (mb_strlen($new) < 4) fail('新密码至少 4 位');
        $accounts[$name]['passwordHash'] = sg_pw_hash($name, $new);
        sg_save_accounts($accounts);
        respond(['ok' => true, 'account' => sg_public_account($accounts[$name])]);
    }));
}

/* --------------------------- 水稻商店：兑换 / 烤鸡 --------------------------- */
if ($action === 'exchange') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $plantId = (string)($d['plantId'] ?? '');
        $ex = sg_exchange();
        if (!isset($ex[$plantId])) fail('这个水稻不在兑换池中');
        $acc = sg_ensure_account($accounts[$name]);
        if (in_array($plantId, $acc['owned'], true)) fail('你已经拥有这种水稻了');
        if ((int)$acc['seeds'] < $ex[$plantId]) fail('水稻种子不足（需要 ' . $ex[$plantId] . ' 颗）');
        $acc['seeds'] = (int)$acc['seeds'] - $ex[$plantId];
        $acc['owned'][] = $plantId;
        $accounts[$name] = $acc;
        sg_save_accounts($accounts);
        respond(['ok' => true, 'plantId' => $plantId, 'account' => sg_public_account($acc)]);
    }));
}
if ($action === 'buy_tasty') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $n = (int)($d['n'] ?? 1);
        if ($n < 1 || $n > 100) fail('兑换数量无效');
        $cost = $n * SG_TASTY_PRICE;
        $acc = sg_ensure_account($accounts[$name]);
        if ((int)$acc['seeds'] < $cost) fail('水稻种子不足（需要 ' . $cost . ' 颗）');
        $acc['seeds'] = (int)$acc['seeds'] - $cost;
        $acc['tasty'] = (int)$acc['tasty'] + $n;
        $accounts[$name] = $acc;
        sg_save_accounts($accounts);
        respond(['ok' => true, 'account' => sg_public_account($acc)]);
    }));
}

/* ------------------------------- 水稻诱导（抽卡） ------------------------------- */
if ($action === 'gacha') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $poolId = (string)($d['pool'] ?? '');
        $pools = sg_pools();
        if (!isset($pools[$poolId])) fail('没有这个诱导卡池');
        $times = ((int)($d['times'] ?? 1)) === 10 ? 10 : 1;
        $target = $pools[$poolId];
        $acc = sg_ensure_account($accounts[$name]);
        if ((int)$acc['tasty'] < $times) fail('美味烤鸡不足（需要 ' . $times . ' 个）');
        if ((int)$acc['seeds'] < $times) fail('水稻种子不足（每抽还需 1 颗种子）');
        $acc['tasty'] = (int)$acc['tasty'] - $times;
        $acc['seeds'] = (int)$acc['seeds'] - $times;
        if (!isset($acc['gacha'][$poolId]) || !is_array($acc['gacha'][$poolId])) $acc['gacha'][$poolId] = ['pulls' => 0];
        $rewards = [];
        $bonusAdded = 0;
        for ($i = 0; $i < $times; $i++) {
            $g = &$acc['gacha'][$poolId];
            $g['pulls'] = (int)($g['pulls'] ?? 0) + 1;
            $targetOwned = in_array($target, $acc['owned'], true);
            // 90 抽大保底
            if (!$targetOwned && $g['pulls'] >= SG_PITY) {
                $acc['owned'][] = $target;
                $g['pulls'] = 0;
                $rewards[] = ['kind' => 'target', 'id' => $target];
                unset($g);
                continue;
            }
            $ex = sg_exchange();
            $unownedEx = [];
            foreach ($ex as $id => $price) { if (!in_array($id, $acc['owned'], true)) $unownedEx[] = $id; }
            $pTarget = $targetOwned ? 0.0 : 1.2;
            $pEx = count($unownedEx) ? 3.3 : 0.0;
            $pEndless = 10.0 + ($targetOwned ? 1.2 : 0.0) + (count($unownedEx) ? 0.0 : 3.3);
            $pSeeds = 20.0;
            $r = (mt_rand() / mt_getrandmax()) * 100.0;
            if ($r < $pTarget) {
                $acc['owned'][] = $target; $g['pulls'] = 0;
                $rewards[] = ['kind' => 'target', 'id' => $target];
            } elseif ($r < $pTarget + $pEx) {
                $id = $unownedEx[mt_rand(0, count($unownedEx) - 1)];
                $acc['owned'][] = $id;
                $rewards[] = ['kind' => 'exchange', 'id' => $id];
            } elseif ($r < $pTarget + $pEx + $pEndless) {
                $acc['endlessBonus'] = (int)$acc['endlessBonus'] + 999;
                $bonusAdded += 999;
                $rewards[] = ['kind' => 'endless', 'amount' => 999];
            } elseif ($r < $pTarget + $pEx + $pEndless + $pSeeds) {
                $acc['seeds'] = (int)$acc['seeds'] + 10;
                $rewards[] = ['kind' => 'seeds', 'amount' => 10];
            } else {
                $acc['mutants'] = (int)$acc['mutants'] + 1;
                $rewards[] = ['kind' => 'mutant', 'amount' => 1];
            }
            unset($g);
        }
        $acc['owned'] = array_values(array_unique($acc['owned']));
        $accounts[$name] = $acc;
        $recordText = null;
        if ($bonusAdded > 0) {
            // 999 无尽积分：直接加到当前无尽最高分（已有记录时）与之后的无尽结算分
            $board = sg_ensure_baseline(sg_parse_record(sg_read_record()));
            $bumped = false;
            foreach ($board['endless'] as $i => $e) {
                if (($e['name'] ?? '') === $name) { $board['endless'][$i]['score'] = (int)($e['score'] ?? 0) + $bonusAdded; $bumped = true; break; }
            }
            if ($bumped) $recordText = sg_write_record($board);
        }
        sg_save_accounts($accounts);
        respond(['ok' => true, 'rewards' => $rewards, 'account' => sg_public_account($acc), 'record' => $recordText, 'pity' => (int)($acc['gacha'][$poolId]['pulls'] ?? 0)]);
    }));
}

/* ------------------------------- 水稻复苏 ------------------------------- */
if ($action === 'recover') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $kind = (string)($d['kind'] ?? '');
        $acc = sg_ensure_account($accounts[$name]);
        if ($kind === 'tasty') {
            if ((int)$acc['mutants'] < 3) fail('突变种子不足（需要 3 个）');
            $acc['mutants'] = (int)$acc['mutants'] - 3;
            $acc['tasty'] = (int)$acc['tasty'] + 1;
        } elseif ($kind === 'rice') {
            $plantId = (string)($d['plantId'] ?? '');
            $pools = sg_pools();
            if (!in_array($plantId, array_values($pools), true)) fail('只能兑换诱导卡池中的水稻');
            if (in_array($plantId, $acc['owned'], true)) fail('你已经拥有这种水稻了');
            if ((int)$acc['mutants'] < 40) fail('突变种子不足（需要 40 个）');
            $acc['mutants'] = (int)$acc['mutants'] - 40;
            $acc['owned'][] = $plantId;
            $acc['owned'] = array_values(array_unique($acc['owned']));
        } else {
            fail('未知的复苏方式');
        }
        $accounts[$name] = $acc;
        sg_save_accounts($accounts);
        respond(['ok' => true, 'account' => sg_public_account($acc)]);
    }));
}

/* --------------------- V1.3 Boss 击败奖励（账号种子） --------------------- */
if ($action === 'boss_reward') {
    $d = sg_post();
    respond(sg_lock(true, function () use ($d) {
        $accounts = sg_load_accounts();
        $name = sg_require_account($accounts, $d);
        $boss = (string)($d['boss'] ?? '');
        $seeds = 0; $mutants = 0;
        if ($boss === 'protein_egg') {
            $seeds = 10;
        } elseif ($boss === 'violet_egg') {
            $seeds = 15;
            if (mt_rand(0, 99) < 35) $mutants = 1;
        } elseif ($boss === 'boar_king') {
            $seeds = 50; $mutants = 1;
        } elseif ($boss === 'twin_eggs') {
            $seeds = 50;
        } else {
            fail('未知的 Boss 奖励');
        }
        $acc = sg_ensure_account($accounts[$name]);
        $acc['seeds'] = (int)($acc['seeds'] ?? 0) + $seeds;
        $acc['mutants'] = (int)($acc['mutants'] ?? 0) + $mutants;
        $accounts[$name] = $acc;
        sg_save_accounts($accounts);
        respond(['ok' => true, 'boss' => $boss, 'seeds' => $seeds, 'mutants' => $mutants, 'account' => sg_public_account($acc)]);
    }));
}

/* --------------------------- 旧版临时植物接口：已停用 --------------------------- */
if ($action === 'grant_code') {
    fail('该接口已停用');
}

fail('未知的 action', 404);
