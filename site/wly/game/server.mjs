// 本地服务器：静态文件 + record.txt 排行榜 API
// 运行：node server.mjs   （或双击 启动游戏.bat）
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const RECORD = path.join(ROOT, 'record.txt');
const MAX_RECORDS = 50;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.dj': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function safePath(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p === '/' || p === '') p = '/index.html';
  const abs = path.resolve(ROOT, '.' + p);
  if (!abs.startsWith(ROOT + path.sep) && abs !== ROOT) return null;
  if (abs.split(path.sep).some((seg) => seg.startsWith('.') && seg !== '.')) return null;
  return abs;
}

async function readRecords() {
  try {
    const text = await fs.readFile(RECORD, 'utf8');
    const list = [];
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim() || line.startsWith('#')) continue;
      const [name, score, mode, date] = line.split('\t');
      const n = Number(score);
      if (!name || !Number.isFinite(n)) continue;
      list.push({ name: name.slice(0, 12), score: Math.max(0, Math.round(n)), mode: mode === 'story' ? 'story' : 'endless', date: date || '' });
    }
    return list.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, MAX_RECORDS);
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

async function writeRecords(list) {
  const header = '# 最强神农 · 本地排行榜\n# 格式：昵称\\t分数\\t模式\\t日期\n';
  const body = list.slice(0, MAX_RECORDS).map((r) => `${r.name}\t${r.score}\t${r.mode}\t${r.date}`).join('\n');
  await fs.writeFile(RECORD, header + body + (body ? '\n' : ''), 'utf8');
}

function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readBody(req, limit = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) { reject(new Error('too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (u.pathname === '/api/record') {
      if (req.method === 'GET') {
        const top = await readRecords();
        return json(res, 200, { top, updated: new Date().toISOString(), source: 'record.txt' });
      }
      if (req.method === 'POST') {
        const raw = await readBody(req);
        let body;
        try { body = JSON.parse(raw); } catch { return json(res, 400, { error: 'bad json' }); }
        const name = String(body.name || '').trim().slice(0, 12) || '神秘神农';
        const score = Number(body.score);
        if (!Number.isFinite(score) || score < 0) return json(res, 400, { error: 'bad score' });
        const entry = {
          name, score: Math.round(score),
          mode: body.mode === 'story' ? 'story' : 'endless',
          date: (body.date || new Date().toISOString().slice(0, 10)).slice(0, 10),
        };
        const list = await readRecords();
        list.push(entry);
        const top = list.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, MAX_RECORDS);
        await writeRecords(top);
        const rank = top.findIndex((r) => r.name === entry.name && r.score === entry.score && r.date === entry.date) + 1;
        return json(res, 200, { saved: true, rank, top, source: 'record.txt' });
      }
      return json(res, 405, { error: 'method not allowed' });
    }
    if (u.pathname === '/api/health') {
      return json(res, 200, { ok: true, records: (await readRecords()).length, now: Date.now() });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405); res.end('Method Not Allowed'); return;
    }
    const abs = safePath(u.pathname);
    if (!abs) { res.writeHead(403); res.end('Forbidden'); return; }
    let stat;
    try { stat = await fs.stat(abs); } catch { res.writeHead(404); res.end('Not Found'); return; }
    if (stat.isDirectory()) {
      const idx = path.join(abs, 'index.html');
      try { stat = await fs.stat(idx); } catch { res.writeHead(404); res.end('Not Found'); return; }
      return serveFile(req, res, idx, stat);
    }
    return serveFile(req, res, abs, stat);
  } catch (e) {
    console.error('[server]', e);
    if (!res.headersSent) json(res, 500, { error: String(e.message || e) });
    else res.end();
  }
});

async function serveFile(req, res, abs, stat) {
  const ext = path.extname(abs).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': stat.size,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') { res.end(); return; }
  const data = await fs.readFile(abs);
  res.end(data);
}

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  🌾 神农大战绿豆 · 本地服务器已启动');
  console.log(`  ➜  http://${HOST}:${PORT}/`);
  console.log(`  📄 record.txt: ${RECORD}`);
  console.log('');
});
