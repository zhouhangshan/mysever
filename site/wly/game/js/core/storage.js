/* =========================================================================
 * 神农大战绿豆 · 存档 / 账号 / 水稻种子 / 三类排行榜 / record.txt
 * V1.2.0 · 幽灵绿豆与王大机制
 * -------------------------------------------------------------------------
 * 测试 / 离线（file://）：localStorage 本地存档与本地榜单
 * 网页（http/https，且服务器有 api.php）：全服同步
 *   - 排行榜：一律以服务器 record.txt 为唯一数据源（api.php?action=state）
 *   - 账号 / 种子 / 每日奖励 / 剧情首通：服务器 accounts_data.php 统一校验、发放
 *   - 本地 localStorage 只当缓存；断网时会回退到本地逻辑
 * ========================================================================= */
(function (SG) {
  'use strict';

  const K = {
    record: 'sg2_record',          // 兼容旧版最高分
    board: 'sg2_board',            // 三类榜单（本地缓存 / 离线模式）
    progress: 'sg2_progress',      // 剧情进度
    settings: 'sg2_settings',
    dex: 'sg2_dex',
    account: 'sg2_account',        // 当前登录账号 {name, token}
    accounts: 'sg2_accounts',      // 账号信息缓存（昵称 -> 信息）
    meta: 'sg2_meta',              // 公告已读等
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

  function bossDefs() {
    return (SG.CHALLENGES || []).map(c => ({ id: c.bossId, name: c.title || c.bossId }));
  }
  function INIT_BOARDS() {
    const bosses = bossDefs();
    const challenge = bosses.length
      ? bosses.map(c => ({ name: '王打', boss: c.id, bossName: c.name, time: 86400, date: '', note: '初始最低记录' }))
      : [{ name: '王打', boss: 'all', bossName: '全部', time: 86400, date: '', note: '初始最低记录' }];
    return {
      endless: [{ name: '王打', score: 0, date: '', note: '初始最低记录' }],
      challenge,
      entertainment: [{ name: '王打', mode: 'all', modeName: '全部', stages: 0, date: '', note: '初始最低记录' }],
      boar: [{ name: '王打', time: 86400, date: '', note: '初始最低记录' }],
    };
  }
  function ensureBoardBaseline(board) {
    if (!board || typeof board !== 'object') board = {};
    ['endless', 'challenge', 'entertainment', 'boar'].forEach(t => { if (!Array.isArray(board[t])) board[t] = []; });
    if (!board.endless.some(e => e.name === '王打')) board.endless.push({ name: '王打', score: 0, date: '', note: '初始最低记录' });
    bossDefs().forEach(c => {
      if (!board.challenge.some(e => e.name === '王打' && e.boss === c.id)) board.challenge.push({ name: '王打', boss: c.id, bossName: c.name, time: 86400, date: '', note: '初始最低记录' });
    });
    if (!board.challenge.length) board.challenge = INIT_BOARDS().challenge;
    if (!board.entertainment.some(e => e.name === '王打')) board.entertainment.push({ name: '王打', mode: 'all', modeName: '全部', stages: 0, date: '', note: '初始最低记录' });
    if (!board.boar.some(e => e.name === '王打')) board.boar.push({ name: '王打', time: 86400, date: '', note: '初始最低记录' });
    return board;
  }
  function legacyBossId(s) {
    const v = String(s || '').trim();
    if (!v) return 'all';
    const list = SG.CHALLENGES || [];
    for (const c of list) if (v === c.bossId || v === c.title || v === c.name) return c.bossId;
    const z = SG.ZOMBIES && SG.ZOMBIES[v];
    if (z) { for (const c of list) if (c.bossId === v) return v; }
    return 'all';
  }

  const Store = {
    /* =============================== 全服同步（HTTP 模式） =============================== */
    remote: false,
    remoteNames: [],
    remoteChecked: false,

    async api(action, data) {
      let ctrl = null;
      try { if (typeof AbortController !== 'undefined') ctrl = new AbortController(); } catch (e) { ctrl = null; }
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
      try {
        let url = 'api.php?action=' + encodeURIComponent(action) + '&_=' + Date.now();
        let opts = { method: 'GET', cache: 'no-store' };
        if (data !== undefined && data !== null) {
          opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), cache: 'no-store' };
        }
        if (ctrl) opts.signal = ctrl.signal;
        const res = await fetch(url, opts);
        if (!res.ok) throw new Error('服务器 HTTP ' + res.status);
        const j = await res.json();
        if (!j || j.ok !== true) throw new Error((j && j.error) || '服务器返回错误');
        return j;
      } finally { if (timer) clearTimeout(timer); }
    },

    /** 页面初始化时调用：如果通过 http(s) 访问且服务器提供 api.php，则切换为全服同步模式 */
    async remoteInit() {
      if (typeof location === 'undefined' || (location.protocol !== 'http:' && location.protocol !== 'https:')) return false;
      try {
        const st = await this.api('state');
        this.remote = true;
        this.remoteChecked = true;
        if (typeof st.record === 'string' && st.record.trim()) this.applyRecordText(st.record);
        this.remoteNames = Array.isArray(st.accountNames) ? st.accountNames : [];
        // 全服模式下账号以服务器为准：旧版本地账号（没有 token）不再视为已登录
        if (this.account && !this.account.token) { this.account = null; this.saveAccountFile(); }
        // 拥有 token 的登录状态：向服务器确认并领取每日奖励
        if (this.account && this.account.name && this.account.token) {
          try {
            const j = await this.api('token_login', { name: this.account.name, token: this.account.token });
            this.applyRemoteAccount(j.account);
            if (j.daily && j.daily.ok) { SG.App && (SG.App.daily = j.daily); }
            this.saveAccountFile();
          } catch (e) {
            // token 失效（服务器账号数据被重置等）→ 回到未登录
            this.account = null;
            this.saveAccountFile();
          }
        }
        return true;
      } catch (e) { this.remote = false; this.remoteChecked = true; return false; }
    },

    async remoteRefreshState() {
      if (!this.remote) return false;
      try {
        const st = await this.api('state');
        if (typeof st.record === 'string' && st.record.trim()) this.applyRecordText(st.record);
        if (Array.isArray(st.accountNames)) this.remoteNames = st.accountNames;
        return true;
      } catch (e) { return false; }
    },

    applyRemoteAccount(acc) {
      if (!acc || !acc.name) return;
      if (!this.accounts) this.loadAccounts();
      this.accounts[acc.name] = Object.assign({}, this.accounts[acc.name] || {}, acc);
      this.saveAccounts();
    },

    async remoteRegister(name, password) {
      name = String(name || '').trim();
      try {
        const j = await this.api('register', { name, password: String(password || '') });
        this.account = { name: j.name, token: j.token };
        this.applyRemoteAccount(j.account);
        this.saveAccountFile();
        if (this.remoteNames.indexOf(j.name) < 0) this.remoteNames.push(j.name);
        return { ok: true, msg: '注册成功，欢迎 ' + j.name, daily: j.daily };
      } catch (e) { return { ok: false, msg: e.message || '注册失败' }; }
    },

    async remoteLogin(name, password) {
      name = String(name || '').trim();
      try {
        const j = await this.api('login', { name, password: String(password || '') });
        this.account = { name: j.name, token: j.token };
        this.applyRemoteAccount(j.account);
        this.saveAccountFile();
        return { ok: true, msg: '欢迎回来，' + j.name, daily: j.daily };
      } catch (e) { return { ok: false, msg: e.message || '登录失败' }; }
    },

    /** 全服提交成绩；成功时返回 {ok, rank, seedsAdded, account, record}（并已刷新本地榜单缓存） */
    async remoteSubmit(type, payload) {
      const data = Object.assign({ type }, payload || {});
      if (this.account && this.account.token) { data.name = this.account.name; data.token = this.account.token; }
      else { data.name = '无名神农'; }
      const j = await this.api('submit', data);
      if (typeof j.record === 'string' && j.record.length) this.applyRecordText(j.record);
      if (j.account) this.applyRemoteAccount(j.account);
      return j;
    },

    async remoteStoryClear(levelId, score) {
      if (!this.account || !this.account.token) return { first: false, seedsAdded: 0 };
      const j = await this.api('submit', { type: 'story', name: this.account.name, token: this.account.token, levelId, score: score || 0 });
      if (j.account) this.applyRemoteAccount(j.account);
      return j;
    },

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
      // 已注册玩家首次通过一个剧情关卡：+500 水稻种子（全服模式由服务器发，见 remoteStoryClear）
      if (first && this.account && id && /^L\d/.test(id) && !this.remote) {
        seeds = this.addSeeds(500, '首次通关 ' + id);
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
      this.account = (cur && cur.name && (this.accounts[cur.name] || cur.token)) ? cur : null;
      return this.accounts;
    },
    saveAccounts() { write(K.accounts, this.accounts); },
    saveMeta() { write(K.meta, this.meta); },
    saveAccountFile() {
      write(K.account, this.account ? { name: this.account.name, token: this.account.token || '' } : null);
    },
    isRegistered(name) {
      if (this.remote && Array.isArray(this.remoteNames)) return this.remoteNames.indexOf(name) >= 0;
      return !!(this.accounts && this.accounts[name]);
    },
    /* ---- 本地（离线）账号逻辑 ---- */
    register(name, password) {
      name = String(name || '').trim();
      if (!name) return { ok: false, msg: '昵称不能为空' };
      if (name.length > 12) return { ok: false, msg: '昵称最多 12 个字' };
      if (name === '无名神农') return { ok: false, msg: '“无名神农”是游客保留名，请换一个昵称' };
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
      return (this.accounts && this.accounts[this.account.name]) || null;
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
    /** 每日登录奖励（按三类榜单最高名次）—— 本地离线模式 */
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
      const init = INIT_BOARDS();
      const stored = read(K.board, {});
      this.board = {
        endless: Array.isArray(stored.endless) ? stored.endless : init.endless.slice(),
        challenge: Array.isArray(stored.challenge) ? stored.challenge : init.challenge.slice(),
        entertainment: Array.isArray(stored.entertainment) ? stored.entertainment : init.entertainment.slice(),
        boar: Array.isArray(stored.boar) ? stored.boar : init.boar.slice(),
      };
      // 兼容旧版（v1 是一个数组）
      const legacy = read('sg_board_v1', null);
      if (legacy && Array.isArray(legacy)) {
        legacy.forEach(item => {
          if (item && item.name) this._mergeEndless(item.name, item.score || 0, item.date || '');
        });
      }
      ensureBoardBaseline(this.board);
      this.saveBoard();
      return this.board;
    },
    saveBoard() { write(K.board, this.board); },
    _normList(type) {
      if (!this.board) this.loadBoard();
      if (!Array.isArray(this.board[type])) this.board[type] = [];
      return this.board[type];
    },

    /** 解析 canonical record.txt（也可读入手工修改的旧格式） */
    parseRecord(text) {
      const board = { endless: [], challenge: [], entertainment: [], boar: [] };
      let sec = '';
      String(text || '').split(/\r?\n/).forEach(ln => {
        const t = ln.trim();
        if (!t || t[0] === '#') return;
        const mm = t.match(/^\[(.+)\]$/);
        if (mm) { sec = mm[1].trim(); return; }
        if (!sec) return;
        const row = t.replace(/^\d+\s*[.、]\s*/, '').split('|').map(s => s.trim());
        if (row.length < 2) return;
        if (sec === '无尽榜') {
          board.endless.push({ name: row[0], score: parseInt(row[1], 10) || 0, date: row[2] || '', note: row[3] || '' });
        } else if (sec === '挑战榜') {
          if (row.length >= 5) board.challenge.push({ name: row[0], boss: legacyBossId(row[1]), bossName: row[2] || row[1], time: Math.max(1, parseInt(row[3], 10) || 86400), date: row[4] || '', note: row[5] || '' });
          else board.challenge.push({ name: row[0], boss: legacyBossId(row[1]), bossName: row[1] || '全部', time: Math.max(1, parseInt(row[2], 10) || 86400), date: row[3] || '', note: '' });
        } else if (sec === '娱乐榜') {
          if (row.length >= 5) board.entertainment.push({ name: row[0], mode: row[1], modeName: row[2], stages: parseInt(row[3], 10) || 0, date: row[4] || '', note: row[5] || '' });
          else board.entertainment.push({ name: row[0], mode: 'all', modeName: row[1] || '全部', stages: parseInt(row[2], 10) || 0, date: row[3] || '', note: '' });
        } else if (sec === '屠猪榜') {
          board.boar.push({ name: row[0], time: Math.max(1, parseInt(row[1], 10) || 86400), date: row[2] || '', note: row[3] || '' });
        }
      });
      return ensureBoardBaseline(board);
    },
    /** 用权威 record.txt 文本整体替换本地榜单缓存（全服同步） */
    applyRecordText(text) {
      const b = this.parseRecord(text);
      this.board = b;
      this.saveBoard();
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
      if (list.length > 50) this.board.endless = list.slice(0, 50);
    },
    /** 无尽成绩提交（本地/离线）：同名合并取最高 */
    submitEndless(name, score) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      this._mergeEndless(name, score, today());
      this.saveBoard();
      return { ok: true, rank: this.rankOf('endless', name), best: this.getRecord().score };
    },
    /** 挑战成绩提交：按 Boss 分别排行，同一 Boss 同名合并取最快 */
    submitChallenge(name, bossId, bossName, timeSec) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      const list = this._normList('challenge');
      const t = Math.max(1, Math.round(timeSec));
      const old = list.find(b => b.name === name && b.boss === bossId);
      if (old) {
        if (t < old.time) { old.time = t; old.bossName = bossName; old.date = today(); }
      } else {
        list.push({ name, boss: bossId, bossName, time: t, date: today() });
      }
      list.sort((a, b) => a.time - b.time);
      if (list.length > 200) this.board.challenge = list.slice(0, 200);
      this.saveBoard();
      return { ok: true, rank: this.challengeRank(bossId, name) };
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
      if (list.length > 50) this.board.entertainment = list.slice(0, 50);
      this.saveBoard();
      return { ok: true, rank: this.rankOf('entertainment', name) };
    },
    /** 屠猪榜（击败野猪王的最快用时）：同名合并取最快 */
    submitBoar(name, timeSec) {
      name = (name || '').trim() || '无名神农';
      if (!this.board) this.loadBoard();
      const list = this._normList('boar');
      const t = Math.max(1, Math.round(timeSec));
      const old = list.find(b => b.name === name);
      if (old) { if (t < old.time) { old.time = t; old.date = today(); } }
      else list.push({ name, time: t, date: today(), note: '屠猪勇士' });
      list.sort((a, b) => a.time - b.time);
      if (list.length > 100) this.board.boar = list.slice(0, 100);
      this.saveBoard();
      return { ok: true, rank: this.rankOf('boar', name) };
    },
    /** 某个 Boss 的挑战分榜（按用时升序） */
    challengeBoard(bossId, n) {
      if (!this.board) this.loadBoard();
      const list = (this.board.challenge || []).filter(b => b.boss === bossId).slice().sort((a, b) => (a.time || 86400) - (b.time || 86400));
      return n ? list.slice(0, n) : list;
    },
    challengeRank(bossId, name) {
      const i = this.challengeBoard(bossId).findIndex(b => b.name === name);
      return i >= 0 ? i + 1 : 0;
    },
    rankOf(type, name) {
      if (!this.board) this.loadBoard();
      if (type === 'challenge') {
        let best = 0;
        bossDefs().forEach(c => {
          const r = this.challengeRank(c.id, name);
          if (r > 0 && (best === 0 || r < best)) best = r;
        });
        return best;
      }
      const list = this.top(type, 1000);
      const i = list.findIndex(b => b.name === name);
      return i >= 0 ? i + 1 : 0;
    },
    top(type, n) {
      if (!this.board) this.loadBoard();
      const list = (this.board[type] || []).slice();
      if (type === 'challenge' || type === 'boar') list.sort((a, b) => (a.time || 86400) - (b.time || 86400));
      return list.slice(0, n || 10);
    },
    /** 兼容：无尽最高分 */
    getRecord() {
      if (!this.board) this.loadBoard();
      const list = (this.board.endless || []).slice().sort((a, b) => (b.score || 0) - (a.score || 0));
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
      lines.push('# 神农大战绿豆 · 全服四榜记录 record.txt（v1.4.0 · 屠猪勇士 / 野猪王）');
      lines.push('# ===============================================================');
      lines.push('# 本文件是网页版全服排行榜的唯一数据源：api.php 读写本文件，所有玩家共享。');
      lines.push('# 手工修改本文件也会在刷新页面后生效（保持字段顺序即可）。');
      lines.push('# 无尽榜： 名次. 昵称 | 分数 | 日期 | 备注');
      lines.push('# 挑战榜： 名次. 昵称 | BossId | Boss名 | 用时(秒) | 日期 | 备注');
      lines.push('# 娱乐榜： 名次. 昵称 | 模式id | 模式名 | 闯关数 | 日期 | 备注');
      lines.push('# 屠猪榜： 名次. 昵称 | 击败野猪王用时(秒) | 日期 | 备注');
      lines.push('# 同名玩家在同一榜单（挑战榜为同一 Boss）只保留最佳成绩。');
      lines.push('# ===============================================================');
      lines.push('');
      lines.push('version=4');
      const rec = this.getRecord();
      lines.push('best_score=' + (rec.score || 0));
      lines.push('best_name=' + (rec.name || '无名神农'));
      lines.push('best_date=' + (rec.date || ''));
      lines.push('');
      lines.push('[无尽榜]');
      const endless = (this.board.endless || []).slice().sort((a, b) => (b.score || 0) - (a.score || 0));
      endless.forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.score} | ${b.date || ''} | ${b.note || ''}`));
      lines.push('');
      lines.push('[挑战榜]');
      const order = bossDefs().map(c => c.id);
      const chs = (this.board.challenge || []).slice().sort((a, b) => {
        const ia = order.indexOf(a.boss), ib = order.indexOf(b.boss);
        if (ia !== ib) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        return (a.time || 86400) - (b.time || 86400);
      });
      chs.forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.boss || 'all'} | ${b.bossName || ''} | ${b.time} | ${b.date || ''} | ${b.note || ''}`));
      lines.push('');
      lines.push('[娱乐榜]');
      const ents = (this.board.entertainment || []).slice().sort((a, b) => (b.stages || 0) - (a.stages || 0));
      ents.forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.mode || 'all'} | ${b.modeName || '全部'} | ${b.stages} | ${b.date || ''} | ${b.note || ''}`));
      lines.push('');
      lines.push('[屠猪榜]');
      const boars = (this.board.boar || []).slice().sort((a, b) => (a.time || 86400) - (b.time || 86400));
      boars.forEach((b, i) => lines.push(`${i + 1}. ${b.name} | ${b.time} | ${b.date || ''} | ${b.note || ''}`));
      lines.push('');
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
    /** 本地导入（离线）：把 record 文本合并入本地榜单 */
    importRecord(text) {
      const b = this.parseRecord(text);
      let count = 0;
      b.endless.forEach(e => { this._mergeEndless(e.name, e.score || 0, e.date || ''); count++; });
      b.challenge.forEach(e => { this.submitChallenge(e.name, e.boss || legacyBossId(e.bossName), e.bossName || '', e.time || 86400); count++; });
      b.entertainment.forEach(e => { this.submitEntertainment(e.name, e.mode || 'all', e.modeName || '全部', e.stages || 0); count++; });
      this.saveBoard();
      return count;
    },
    async tryLoadRecordFile() {
      try {
        const res = await fetch('record.txt?t=' + Date.now());
        if (!res.ok) return false;
        const text = await res.text();
        this.applyRecordText(text);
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
