/* =========================================================================
 * 神农大战绿豆 · 存档 / 排行榜 / record.txt
 * ========================================================================= */
(function (SG) {
  'use strict';

  const K = {
    record: 'sg_record_v1',       // 无尽最高分
    board: 'sg_board_v1',         // 排行榜
    progress: 'sg_progress_v1',   // 剧情进度
    settings: 'sg_settings_v1',
    codes: 'sg_codes_v1',
    dex: 'sg_dex_v1',
    endless: 'sg_endless_v1',
  };

  function read(key, def) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return def;
      return JSON.parse(raw);
    } catch (e) { return def; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 隐私模式 */ }
  }

  const Store = {
    /* ---------------- 设置 ---------------- */
    settings: null,
    loadSettings() {
      this.settings = Object.assign({
        music: true, sfx: true, speed: 1, showGuides: true,
      }, read(K.settings, {}));
      return this.settings;
    },
    saveSettings() { write(K.settings, this.settings); },

    /* ---------------- 剧情进度 ---------------- */
    progress: null,
    loadProgress() {
      this.progress = Object.assign({ levels: {}, seen: {}, best: {} }, read(K.progress, {}));
      return this.progress;
    },
    saveProgress() { write(K.progress, this.progress); },
    isCleared(id) { return !!(this.progress && this.progress.levels[id]); },
    markCleared(id, score) {
      if (!this.progress) this.loadProgress();
      const p = this.progress.levels[id] || (this.progress.levels[id] = { cleared: true, best: 0, times: 0 });
      p.cleared = true;
      p.best = Math.max(p.best || 0, score || 0);
      p.times = (p.times || 0) + 1;
      this.saveProgress();
    },
    markSeen(key) {
      if (!this.progress) this.loadProgress();
      this.progress.seen[key] = true;
      this.saveProgress();
    },

    /* ---------------- 兑换码 ---------------- */
    codes: null,
    loadCodes() {
      this.codes = Object.assign({ shennong: false, mung: false, die: false }, read(K.codes, {}));
      return this.codes;
    },
    saveCodes() { write(K.codes, this.codes); },
    unlockCode(name) {
      if (!this.codes) this.loadCodes();
      this.codes[name] = true;
      this.saveCodes();
    },

    /* ---------------- 无尽最高分 ---------------- */
    getRecord() { return read(K.record, { score: 0, name: '无名神农', date: '' }); },
    setRecord(score, name) {
      const cur = this.getRecord();
      const rec = { score, name: name || '无名神农', date: new Date().toISOString().slice(0, 10) };
      if (score > cur.score) write(K.record, rec);
      /* 每一局都提交到共享榜单（服务器自己排序、去重截断） */
      this.addBoard(rec);
      return score > cur.score;
    },

    /* ---------------- 排行榜（服务器 record.txt 共享榜单） ---------------- */
    board: null,
    boardUrl: 'board.php',
    /* 先用本地缓存占位，再从服务器同步 */
    loadBoard() {
      if (!this.board) this.board = read(K.board, []);
      return this.board;
    },
    saveBoard() { write(K.board, this.board); },
    /* 从 board.php 拉取共享榜单 */
    async fetchBoard() {
      try {
        const res = await fetch(this.boardUrl + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return this.board || [];
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.board)) {
          this.board = data.board;
          this.saveBoard();
        }
      } catch (e) { /* 离线或静态托管时保留本地缓存 */ }
      return this.board || [];
    },
    /* 提交一条成绩到共享榜单 */
    async addBoard(rec) {
      try {
        const res = await fetch(this.boardUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: rec.name, score: rec.score, note: rec.note || '' }),
        });
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.board)) {
          this.board = data.board;
          this.saveBoard();
          return true;
        }
      } catch (e) { /* 掉线时静默失败 */ }
      return false;
    },

    /* ---------------- 图鉴 ---------------- */
    dex: null,
    loadDex() {
      this.dex = Object.assign({ seen: {} }, read(K.dex, {}));
      return this.dex;
    },
    see(id) {
      if (!this.dex) this.loadDex();
      if (!this.dex.seen[id]) { this.dex.seen[id] = true; write(K.dex, this.dex); }
    },
    saveDex() { write(K.dex, this.dex); },

    /* ---------------- record.txt 导入导出 ---------------- */
    exportRecord() {
      const rec = this.getRecord();
      const board = this.loadBoard();
      const lines = [];
      lines.push('# 神农大战绿豆 · 最高分存档 record.txt');
      lines.push('# 格式：key=value，一行一条，可用 # 注释');
      lines.push('# 把本文件放回游戏根目录即可被网页读取（需用 http 打开或重新构建）');
      lines.push('version=1');
      lines.push('best_score=' + (rec.score || 0));
      lines.push('best_name=' + (rec.name || '无名神农'));
      lines.push('best_date=' + (rec.date || ''));
      lines.push('');
      lines.push('[排行榜]');
      board.slice(0, 10).forEach((b, i) => {
        lines.push(`${i + 1}. ${b.name} | ${b.score} | ${b.date || ''} | ${b.note || ''}`);
      });
      return lines.join('\n');
    },

    downloadRecord() {
      const txt = this.exportRecord();
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'record.txt';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    },

    importRecord(text) {
      const lines = String(text || '').split(/\r?\n/);
      const out = {};
      for (const ln of lines) {
        const t = ln.trim();
        if (!t || t.startsWith('#')) continue;
        const m = t.match(/^(\w+)\s*=\s*(.*)$/);
        if (m) out[m[1]] = m[2].trim();
      }
      if (out.best_score != null) {
        const cur = this.getRecord();
        const score = parseInt(out.best_score, 10) || 0;
        if (score > cur.score) {
          write(K.record, { score, name: out.best_name || '无名神农', date: out.best_date || '' });
        }
      }
      return true;
    },

    /* 尝试读取同目录 record.txt（file:// 下会失败，静默忽略） */
    async tryLoadRecordFile() {
      try {
        const res = await fetch('record.txt?t=' + Date.now());
        if (!res.ok) return false;
        const text = await res.text();
        const cur = this.getRecord();
        const m = text.match(/best_score\s*=\s*(\d+)/);
        if (m) {
          const score = parseInt(m[1], 10);
          if (score > cur.score) {
            const nm = text.match(/best_name\s*=\s*(.*)/);
            const dt = text.match(/best_date\s*=\s*(.*)/);
            write(K.record, {
              score, name: (nm && nm[1].trim()) || cur.name, date: (dt && dt[1].trim()) || '',
            });
          }
        }
        return true;
      } catch (e) { return false; }
    },

    reset() {
      [K.record, K.board, K.progress, K.codes, K.dex].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      this.loadProgress(); this.loadCodes(); this.loadBoard(); this.loadDex();
    },
  };

  SG.Store = Store;
})(window.SG);
