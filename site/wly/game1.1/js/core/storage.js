/* =========================================================================
 * 神农大战绿豆 · 存档 / 账号 / 水稻种子 / 三类排行榜 / record.txt
 * v2.0
 * ========================================================================= */
(function (SG) {
  'use strict';

  const K = {
    record: 'sg2_record',          // 兼容旧版最高分
    board: 'sg2_board',            // 三类榜单
    progress: 'sg2_progress',      // 剧情进度
    settings: 'sg2_settings',
    dex: 'sg2_dex',
    account: 'sg2_account',        // 当前登录账号
    accounts: 'sg2_accounts',      // 已注册账号（昵称 -> 信息）
    meta: 'sg2_meta',              // 公告已读、每日奖励等
    voice: 'sg2_voice',            // 本地导入的配音清单
    lineups: 'sg2_lineups',        // 每个关卡上次使用的自选出战阵容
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
  function today() { return new Date().toISOString().slice(0, 10); }
  function nowISO() { return new Date().toISOString(); }

  const INIT_BOARDS = () => ({
    endless: [{ name: '王打', score: 0, date: '', note: '初始最低记录' }],
    challenge: [{ name: '王打', boss: '全部', bossName: '全部', time: 86400, date: '', note: '初始最低记录' }],
    entertainment: [{ name: '王打', mode: 'gift_random', modeName: '全部', stages: 0, date: '', note: '初始最低记录' }],
  });

  const Store = {
    /* =============================== 设置 =============================== */
    settings: null,
    loadSettings() {
      this.settings = Object.assign({
        music: true, sfx: true, speed: 1, showGuides: true, quality: 'auto', voice: true,
      }, read(K.settings, {}));
      return this.settings;
    },
    saveSettings() { write(K.settings, this.settings); },

    /* =============================== 剧情进度 =============================== */
    progress: null,
    loadProgress() {
      this.progress = Object.assign({ levels: {}, seen: {}, best: {} }, read(K.progress, {}));
      return this.progress;
    },
    saveProgress() { write(K.progress, this.progress); },
    isCleared(id) { return !!(this.progress && this.progress.levels[id]); },
    /** 通关记录；返回 { first: 是否首次通关, seeds: 获得的种子 } */
    markCleared(id, score) {
      if (!this.progress) this.loadProgress();
      const p = this.progress.levels[id] || (this.progress.levels[id] = { cleared: false, best: 0, times: 0 });
      const first = !p.cleared;
      p.cleared = true;
      p.best = Math.max(p.best || 0, score || 0);
      p.times = (p.times || 0) + 1;
      this.saveProgress();
      let seeds = 0;
      // 已注册玩家首次通过一个剧情关卡：+180 水稻种子
      if (first && this.account && id && /^L\d/.test(id)) {
        seeds = this.addSeeds(180, '首次通关 ' + id);
      }
      return { first, seeds };
    },
    markSeen(key) {
      if (!this.progress) this.loadProgress();
      this.progress.seen[key] = true;
      this.saveProgress();
    },

    /* =============================== 账号 =============================== */
    account: null,
    accounts: null,
    meta: null,
    loadAccounts() {
      this.accounts = read(K.accounts, {});
      this.meta = Object.assign({ lastVersion: '', daily: {}, code: {} }, read(K.meta, {}));
      const cur = read(K.account, null);
      this.account = cur && this.accounts[cur.name] ? cur : null;
      return this.accounts;
    },
    saveAccounts() { write(K.accounts, this.accounts); },
    saveMeta() { write(K.meta, this.meta); },
    saveAccountFile() {
      write(K.account, this.account ? { name: this.account.name } : null);
    },
    isRegistered(name) { return !!(this.accounts && this.accounts[name]); },
    register(name, password) {
      name = String(name || '').trim();
      if (!name) return { ok: false, msg: '昵称不能为空' };
      if (name.length > 12) return { ok: false, msg: '昵称最多 12 个字' };
      if (!this.accounts) this.loadAccounts();
      if (this.accounts[name]) return { ok: false, msg: '这个昵称已经被注册了，直接登录即可' };
      this.accounts[name] = {
        name, createdAt: nowISO(), seeds: 0, lastDaily: '', totalEndless: 0,
      };
      this.account = { name };
      this.saveAccounts(); this.saveAccountFile();
      const d = this.claimDaily();
      return { ok: true, msg: '注册成功，欢迎 ' + name + (d.ok ? '（每日登录 +' + d.amount + ' 种子）' : ''), daily: d };
    },
    login(name, password) {
      name = String(name || '').trim();
      if (!name) return { ok: false, msg: '请输入昵称' };
      if (!this.accounts) this.loadAccounts();
      if (!this.accounts[name]) return { ok: false, msg: '没有这个账号，请先注册（密码随意填）' };
      this.account = { name };
      this.saveAccountFile();
      const d = this.claimDaily();
      return { ok: true, msg: '欢迎回来，' + name + (d.ok ? '（每日登录 +' + d.amount + ' 种子）' : ''), daily: d };
    },
    logout() {
      this.account = null;
      this.saveAccountFile();
    },
    getAccountInfo() {
      if (!this.account) return null;
      return this.accounts[this.account.name] || null;
    },
    getSeeds() {
      const a = this.getAccountInfo();
      return a ? a.seeds || 0 : 0;
    },
    addSeeds(n, reason) {
      const a = this.getAccountInfo();
      if (!a) return 0;
      n = Math.floor(n || 0);
      if (n <= 0) return 0;
      a.seeds = (a.seeds || 0) + n;
      a.lastSeedReason = reason || '';
      this.saveAccounts();
      return n;
    },
    /** 每日登录奖励（按三类榜单最高名次） */
    claimDaily() {
      const a = this.getAccountInfo();
      if (!a) return { ok: false, amount: 0 };
      if (a.lastDaily === today()) return { ok: false, amount: 0 };
      a.lastDaily = today();
      let bestRank = 0;
      ['endless', 'challenge', 'entertainment'].forEach(t => {
        const r = this.rankOf(t, a.name);
        if (r > 0 && (bestRank === 0 || r < bestRank)) bestRank = r;
      });
      let amount;
      if (bestRank === 1) amount = 50;
      else if (bestRank === 2) amount = 40;
      else if (bestRank === 3) amount = 30;
      else if (bestRank > 0) amount = 25;
      else amount = 20;
      a.seeds = (a.seeds || 0) + amount;
      this.saveAccounts();
      return { ok: true, amount, rank: bestRank };
    },

    /* =============================== 排行榜 =============================== */
    board: null,
    loadBoard() {
      this.board = Object.assign(INIT_BOARDS(), read(K.board, {}));
      // 兼容旧版（v1 是一个数组）
      const legacy = read('sg_board_v1', null);
      if (legacy && Array.isArray(legacy)) {
        legacy.forEach(item => {
          if (item && item.name) this._mergeEndless(item.name, item.score || 0, item.date || '');
        });
      }
      // 顺手补齐初始记录
      if (!this.board.endless || !this.board.endless.length) this.board.endless = INIT_BOARDS().endless;
      if (!this.board.challenge || !this.board.challenge.length) this.board.challenge = INIT_BOARDS().challenge;
      if (!this.board.entertainment || !this.board.entertainment.length) this.board.entertainment = INIT_BOARDS().entertainment;
      this.saveBoard();
      return this.board;
    },
    saveBoard() { write(K.board, this.board); },
    _normList(type) {
      if (!this.board) this.loadBoard();
      if (!Array.isArray(this.board[type])) this.board[type] = [];
      return this.board[type];
    },
    _mergeEndless(name, score, date) {
      const list = this._normList('endless');
      const old = list.find(b => b.name === name);
      if (old) {
        if (score > old.score) { old.score = score; old.date = date || old.date; }
      } else {
        list.push({ name, score, date: date || '' });
      }
      list.sort((a, b) => b.score - a.score);
      if (list.length > 30) this.board.endless = list.slice(0, 30);
    },
    /** 无尽成绩提交：同名合并取最高 */
    submitEndless(name, score) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      this._mergeEndless(name, score, today());
      this.saveBoard();
      return { ok: true, rank: this.rankOf('endless', name), best: this.getRecord().score };
    },
    /** 挑战成绩提交：boss + 用时（秒），同名合并取最快 */
    submitChallenge(name, bossId, bossName, timeSec) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      const list = this._normList('challenge');
      const old = list.find(b => b.name === name);
      const t = Math.max(1, Math.round(timeSec));
      if (old) {
        if (t < old.time) { old.time = t; old.boss = bossId; old.bossName = bossName; old.date = today(); }
      } else {
        list.push({ name, boss: bossId, bossName: bossName, time: t, date: today() });
      }
      list.sort((a, b) => a.time - b.time);
      if (list.length > 30) this.board.challenge = list.slice(0, 30);
      this.saveBoard();
      return { ok: true, rank: this.rankOf('challenge', name) };
    },
    /** 娱乐成绩提交：模式 + 闯关数，同名合并取最多 */
    submitEntertainment(name, mode, modeName, stages) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      const list = this._normList('entertainment');
      const old = list.find(b => b.name === name);
      const s = Math.max(0, Math.floor(stages));
      if (old) {
        if (s > old.stages) { old.stages = s; old.mode = mode; old.modeName = modeName; old.date = today(); }
      } else {
        list.push({ name, mode, modeName: modeName, stages: s, date: today() });
      }
      list.sort((a, b) => b.stages - a.stages);
      if (list.length > 30) this.board.entertainment = list.slice(0, 30);
      this.saveBoard();
      return { ok: true, rank: this.rankOf('entertainment', name) };
    },
    rankOf(type, name) {
      const list = this.top(type, 1000);
      const i = list.findIndex(b => b.name === name);
      return i >= 0 ? i + 1 : 0;
    },
    top(type, n) {
      if (!this.board) this.loadBoard();
      const list = (this.board[type] || []).slice();
      return list.slice(0, n || 10);
    },
    /** 兼容：无尽最高分 */
    getRecord() {
      if (!this.board) this.loadBoard();
      const list = this.top('endless', 100);
      const top = list[0] || { name: '无名神农', score: 0, date: '' };
      return { score: top.score || 0, name: top.name || '无名神农', date: top.date || '' };
    },

    /* =============================== 图鉴 =============================== */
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

    /* =============================== 作战准备 · 自选水稻 =============================== */
    lineups: null,
    loadLineups() { this.lineups = read(K.lineups, {}); return this.lineups; },
    getLineup(key) {
      if (!this.lineups) this.loadLineups();
      const a = this.lineups[key];
      return Array.isArray(a) ? a.slice() : null;
    },
    saveLineup(key, ids) {
      if (!this.lineups) this.loadLineups();
      this.lineups[key] = (ids || []).slice(0, 10);
      write(K.lineups, this.lineups);
    },

    /* =============================== 本地配音清单 =============================== */
    loadVoice() { return read(K.voice, {}); },
    saveVoice(v) { write(K.voice, v); },

    /* =============================== record.txt =============================== */
    exportRecord() {
      if (!this.board) this.loadBoard();
      const lines = [];
      lines.push('# 神农大战绿豆 · 最高分存档 record.txt（v2.0）');
      lines.push('# 格式：key=value，一行一条；# 开头是注释');
      lines.push('# 把本文件放回游戏根目录即可被网页读取（需用 http 打开或重新构建），也可在游戏内导入');
      lines.push('version=2');
      const rec = this.getRecord();
      lines.push('best_score=' + (rec.score || 0));
      lines.push('best_name=' + (rec.name || '无名神农'));
      lines.push('best_date=' + (rec.date || ''));
      lines.push('');
      lines.push('[无尽榜]');
      this.top('endless', 10).forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.score} | ${b.date || ''} | ${b.note || ''}`));
      lines.push('');
      lines.push('[挑战榜]');
      this.top('challenge', 10).forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.bossName || b.boss || '全部'} | ${b.time} | ${b.date || ''}`));
      lines.push('');
      lines.push('[娱乐榜]');
      this.top('entertainment', 10).forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.modeName || b.mode || '全部'} | ${b.stages} | ${b.date || ''}`));
      lines.push('');
      if (this.account) {
        lines.push('[账号]');
        lines.push('account_name=' + this.account.name);
        lines.push('seeds=' + this.getSeeds());
      }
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
      let section = '';
      let count = 0;
      for (const ln of lines) {
        const t = ln.trim();
        if (!t) continue;
        const sec = t.match(/^\[(.+)\]$/);
        if (sec) { section = sec[1]; continue; }
        if (t.startsWith('#')) continue;
        const m = t.match(/^(\w+)\s*=\s*(.*)$/);
        if (m) {
          if (m[1] === 'best_score') {
            const sc = parseInt(m[2], 10) || 0;
            if (sc > 0) { this._mergeEndless('无名神农', sc, ''); count++; }
          }
          continue;
        }
        const row = t.replace(/^\d+\.\s*/, '').split('|').map(s => s.trim());
        if (row.length < 2) continue;
        if (section === '无尽榜') {
          this._mergeEndless(row[0], parseInt(row[1], 10) || 0, row[2] || '');
          count++;
        } else if (section === '挑战榜') {
          this.submitChallenge(row[0], row[1] || '全部', row[1] || '全部', parseInt(row[2], 10) || 86400);
          count++;
        } else if (section === '娱乐榜') {
          this.submitEntertainment(row[0], row[1] || 'all', row[1] || '全部', parseInt(row[2], 10) || 0);
          count++;
        }
      }
      this.saveBoard();
      return count;
    },
    async tryLoadRecordFile() {
      try {
        const res = await fetch('record.txt?t=' + Date.now());
        if (!res.ok) return false;
        const text = await res.text();
        this.importRecord(text);
        return true;
      } catch (e) { return false; }
    },

    reset() {
      [K.record, K.board, K.progress, K.dex, K.account, K.lineups].forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
      this.lineups = null;
      this.loadProgress(); this.loadBoard(); this.loadDex(); this.loadAccount();
    },

    /* ---------------- 旧 API 兼容 ---------------- */
    loadCodes() { return {}; },
    unlockCode() { },
    saveCodes() { },
    setRecord(score, name) { this.submitEndless(name, score); return true; },
    addBoard(rec) { if (rec) this.submitEndless(rec.name, rec.score); },
    loadAccount() {
      if (!this.accounts) this.loadAccounts();
      return this.account;
    },
  };

  SG.Store = Store;
})(window.SG);
