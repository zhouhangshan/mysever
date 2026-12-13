<?php
/* 神农大战绿豆 · 共享排行榜
 * GET  board.php          -> {"ok":true,"board":[...]}
 * POST board.php {name,score,note} -> 追加一条并返回最新榜单
 * 数据落在同目录 record.txt（可读可手改的纯文本）
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const MAX_ROWS = 20;
const MIN_RATE = 5;          // 同 IP 提交间隔（秒）
const MAX_NAME_LEN = 12;
const MAX_SCORE = 9999999;

$file = __DIR__ . '/record.txt';
$lockFile = __DIR__ . '/.board.lock';

function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

/* 读取 record.txt 中的 [排行榜] 段 */
function read_board(string $file): array {
    if (!is_file($file)) return [];
    $lines = preg_split('/\r?\n/', (string)file_get_contents($file));
    $board = [];
    $in = false;
    foreach ($lines as $ln) {
        $t = trim($ln);
        if ($t === '') continue;
        if ($t === '[排行榜]') { $in = true; continue; }
        if (!$in || $t[0] === '#') continue;
        if (preg_match('/^\d+\.\s*(.*?)\s*\|\s*(-?\d+)\s*\|\s*(.*?)\s*\|\s*(.*)$/u', $t, $m)) {
            $board[] = [
                'name'  => $m[1],
                'score' => (int)$m[2],
                'date'  => $m[3],
                'note'  => $m[4],
            ];
        }
    }
    return $board;
}

/* 写回 record.txt，保留头部说明，只重写排行榜段 */
function write_board(string $file, array $board): void {
    $header = [];
    $old = is_file($file) ? preg_split('/\r?\n/', (string)file_get_contents($file)) : [];
    foreach ($old as $ln) {
        if (trim($ln) === '[排行榜]') break;
        $header[] = $ln;
    }
    while ($header && trim(end($header)) === '') array_pop($header);
    if (!$header) {
        $header = [
            '# 神农大战绿豆 · 共享排行榜 record.txt',
            'version=1',
            'best_score=0',
            'best_name=无名神农',
            'best_date=',
        ];
    }
    $out = array_merge($header, ['', '[排行榜]']);
    $i = 0;
    foreach ($board as $b) {
        $i++;
        $out[] = sprintf('%d. %s | %d | %s | %s',
            $i,
            str_replace(['|', "\n", "\r"], ['', '', ''], (string)$b['name']),
            (int)$b['score'],
            str_replace(['|', "\n", "\r"], ['', '', ''], (string)($b['date'] ?? '')),
            str_replace(['|', "\n", "\r"], ['', '', ''], (string)($b['note'] ?? ''))
        );
    }
    file_put_contents($file, implode("\n", $out) . "\n", LOCK_EX);
}

/* 同 IP 提交限速：每个 IP 一个时间戳文件，避免多进程读-改-写丢失 */
function rate_ok(string $lockFile): bool {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $dir = dirname($lockFile);
    $stamp = $dir . '/.rate_' . md5($ip);
    $now = time();
    $fp = @fopen($stamp, 'c+');
    if (!$fp) return true;      // 无法限速时不阻塞正常提交
    if (!flock($fp, LOCK_EX | LOCK_NB)) { fclose($fp); return false; }
    $last = (int)stream_get_contents($fp);
    if ($last && ($now - $last) < MIN_RATE) {
        flock($fp, LOCK_UN);
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, (string)$now);
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $board = read_board($file);
    echo json_encode(['ok' => true, 'board' => $board], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method !== 'POST') fail(405, 'method not allowed');

$raw = file_get_contents('php://input');
$body = json_decode((string)$raw, true);
$name = is_array($body) ? trim((string)($body['name'] ?? '')) : '';
$score = is_array($body) ? (int)($body['score'] ?? -1) : -1;
$note = is_array($body) ? trim((string)($body['note'] ?? '')) : '';

if ($name === '') $name = '无名神农';
if (mb_strlen($name, 'UTF-8') > MAX_NAME_LEN) $name = mb_substr($name, 0, MAX_NAME_LEN, 'UTF-8');
if ($score < 0 || $score > MAX_SCORE) fail(400, 'invalid score');
if (mb_strlen($note, 'UTF-8') > 40) $note = mb_substr($note, 0, 40, 'UTF-8');

if (isset($_SERVER['HTTP_ORIGIN'])) {
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $o = parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
    if ($o !== null && $o !== parse_url('//' . $host, PHP_URL_HOST)) fail(403, 'bad origin');
}

if (!rate_ok($lockFile)) fail(429, 'too many requests');

$board = read_board($file);
$board[] = ['name' => $name, 'score' => $score, 'date' => date('Y-m-d'), 'note' => $note];
usort($board, static fn($a, $b) => $b['score'] <=> $a['score']);
$board = array_slice($board, 0, MAX_ROWS);

write_board($file, $board);
echo json_encode(['ok' => true, 'board' => $board], JSON_UNESCAPED_UNICODE);
