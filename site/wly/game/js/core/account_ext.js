/* =========================================================================
 * 神农大战绿豆 · V1.2.0 账号扩展：水稻拥有 / 水稻商店 / 水稻诱导 / 改名改密
 * 依赖 storage.js（先加载）与 data/shop.js（运行时使用）
 * 全服模式调用 api.php；离线/游客走本地逻辑，接口与返回值保持一致
 * ========================================================================= */
(function (SG) {
  'use strict';
  const S = SG.Store;
  const EXTRA_KEY = 'sg2_guest_owned';
  const LEGACY_ALL_KEY = 'sg2_guest_unlock_all';

  function readJSON(key, def) { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : def; } catch (e) { return def; } }
  function writeJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { } }
  function allIds() {
    const set = [];
    (SG.PLANT_ORDER || []).forEach(id => { if (SG.PLANTS[id] && !SG.SHOP.giftIds.includes(id) && !SG.PLANTS[id].hidden && !SG.PLANTS[id].devOnly && !set.includes(id)) set.push(id); });
    return set;
  }
  function defaultOwned() { return SG.SHOP.defaultOwned.slice(); }
  function masked(a, n) { return a.slice(0, n); }
  function localUnique(list) { return Array.from(new Set(list)); }

  // V1.4：清理旧版本遗留的游客全解锁标记 / 临时隐藏植物库存 / 图鉴记录。
  // 兑换码现在只在 Battle 实例内生效，不再有跨局或账号级状态。
  try {
    const guest = readJSON(EXTRA_KEY, []).filter(id => id !== 'warrior_rice');
    writeJSON(EXTRA_KEY, guest);
    localStorage.removeItem(LEGACY_ALL_KEY);
    SG.guestUnlockedAll = false;
  } catch (e) { }
  try {
    const dex = S.loadDex();
    if (dex && dex.seen && dex.seen.warrior_rice) { delete dex.seen.warrior_rice; S.saveDex(); }
  } catch (e) { }

  /* ------------------------------ 账号字段初始化 ------------------------------ */
  S.ensureExtAccount = function (a) {
    if (!a) return null;
    if (!Array.isArray(a.owned) || !a.owned.length) a.owned = defaultOwned();
    const before = a.owned.length;
    a.owned = localUnique(a.owned.filter(id => SG.PLANTS[id] && id !== 'warrior_rice'));
    if (a.owned.length !== before) { try { S.saveAccounts(); } catch (e) { } }
    a.tasty = Math.max(0, Math.floor(a.tasty || 0));
    a.mutants = Math.max(0, Math.floor(a.mutants || 0));
    a.endlessBonus = Math.max(0, Math.floor(a.endlessBonus || 0));
    if (!a.gacha || typeof a.gacha !== 'object') a.gacha = {};
    return a;
  };
  const origGetInfo = S.getAccountInfo;
  S.getAccountInfo = function () {
    const a = origGetInfo.call(this);
    if (!a) return null;
    this.ensureExtAccount(a);
    const cur = this.account;
    if (cur && this.accounts && this.accounts[cur.name] && this.accounts[cur.name] !== a) this.ensureExtAccount(this.accounts[cur.name]);
    return a;
  };
  const origApplyRemote = S.applyRemoteAccount;
  S.applyRemoteAccount = function (acc) {
    if (origApplyRemote) origApplyRemote.call(this, acc);
    if (acc && acc.name && this.accounts && this.accounts[acc.name]) { this.ensureExtAccount(this.accounts[acc.name]); this.saveAccounts(); }
  };
  ['register', 'login'].forEach(fn => {
    const orig = S[fn];
    if (!orig) return;
    S[fn] = function () {
      const r = orig.apply(this, arguments);
      if (r && r.ok) { this.ensureExtAccount(this.getAccountInfo()); this.saveAccounts(); }
      return r;
    };
  });

  /* ------------------------------ 拥有状态 ------------------------------ */
  S.getOwnedIds = function () {
    const a = this.getAccountInfo();
    let list;
    if (a) list = (a.owned || []).slice();
    else {
      list = defaultOwned();
      readJSON(EXTRA_KEY, []).forEach(id => { if (!list.includes(id)) list.push(id); });
    }
    return localUnique(list.filter(id => SG.PLANTS[id] && SG.SHOP.isShopPlant(id)));
  };
  S.ownsPlant = function (id) {
    if (!id) return false;
    if (SG.PLANTS[id] && SG.SHOP.giftIds.includes(id)) return true;
    // 战神稻永远不属于永久拥有；本局兑换由 Battle 卡牌 forceOwned 临时放行。
    if (id === 'warrior_rice') return false;
    if (SG.PLANTS[id] && (SG.PLANTS[id].hidden || SG.PLANTS[id].devOnly)) return true;
    return this.getOwnedIds().includes(id);
  };
  S.getGuestOwned = function () { return readJSON(EXTRA_KEY, []).filter(id => SG.PLANTS[id] && id !== 'warrior_rice'); };
  S.grantGuestPlant = function (id) {
    if (!SG.PLANTS[id] || id === 'warrior_rice') return false;
    const list = this.getGuestOwned();
    if (!list.includes(id)) list.push(id);
    writeJSON(EXTRA_KEY, list);
    return true;
  };
  S.getSeedGainRate = function () {
    let cleared = 0;
    const prog = this.progress && this.progress.levels ? this.progress.levels : {};
    Object.keys(prog).forEach(id => { if (/^L\d/.test(id) && prog[id] && prog[id].cleared) cleared++; });
    return Math.max(1, Math.min(10, 1 + cleared));
  };

  /* ------------------------------ 本地修改（离线） ------------------------------ */
  function log(msg) { /* 预留 */ }
  S.applyEndlessBonusLocal = function (name, amount) {
    if (!this.board) this.loadBoard();
    const e = (this.board.endless || []).find(b => b.name === name);
    if (e) e.score = (e.score || 0) + amount;
    this.saveBoard();
  };
  S.exchangePlantLocal = function (plantId) {
    const item = SG.SHOP.exchange.find(x => x.id === plantId);
    if (!item) return { ok: false, msg: '这个水稻不在兑换池中' };
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    if (a.owned.includes(plantId)) return { ok: false, msg: '你已经拥有这种水稻了' };
    if ((a.seeds || 0) < item.price) return { ok: false, msg: '水稻种子不足（需要 ' + item.price + ' 颗）' };
    a.seeds -= item.price; a.owned.push(plantId);
    this.saveAccounts();
    return { ok: true, msg: '兑换成功：' + (SG.PLANTS[plantId].short || SG.PLANTS[plantId].name), account: a };
  };
  S.buyTastyLocal = function (n) {
    n = Math.max(1, Math.floor(n || 1));
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    const cost = n * SG.SHOP.TASTY_SEED_PRICE;
    if ((a.seeds || 0) < cost) return { ok: false, msg: '水稻种子不足（需要 ' + cost + ' 颗）' };
    a.seeds -= cost; a.tasty += n;
    this.saveAccounts();
    return { ok: true, msg: '兑换了 ' + n + ' 个美味烤鸡', account: a };
  };
  S.recoverLocal = function (kind, plantId) {
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    if (kind === 'tasty') {
      if (a.mutants < 3) return { ok: false, msg: '突变种子不足（需要 3 个）' };
      a.mutants -= 3; a.tasty += 1; this.saveAccounts();
      return { ok: true, msg: '复苏成功：+1 美味烤鸡', account: a };
    }
    if (kind === 'rice') {
      const pool = SG.SHOP.pools.find(p => p.target === plantId);
      if (!pool) return { ok: false, msg: '只能兑换诱导卡池中的水稻' };
      if (a.owned.includes(plantId)) return { ok: false, msg: '你已经拥有这种水稻了' };
      if (a.mutants < 40) return { ok: false, msg: '突变种子不足（需要 40 个）' };
      a.mutants -= 40; a.owned.push(plantId); this.saveAccounts();
      return { ok: true, msg: '复苏成功：' + (SG.PLANTS[plantId].short || SG.PLANTS[plantId].name), account: a };
    }
    return { ok: false, msg: '未知的复苏方式' };
  };
  S._gachaLocalRoll = function (poolId) {
    const a = this.getAccountInfo();
    const pool = SG.SHOP.poolOf(poolId);
    const target = pool.target;
    let targetOwned = a.owned.includes(target);
    const unownedEx = SG.SHOP.exchangeIds().filter(id => !a.owned.includes(id));
    const pr = SG.SHOP.probabilities;
    if (!a.gacha[poolId]) a.gacha[poolId] = { pulls: 0 };
    const g = a.gacha[poolId];
    g.pulls = (g.pulls || 0) + 1;
    if (!targetOwned && g.pulls >= SG.SHOP.PITY) {
      a.owned.push(target);
      g.pulls = 0;
      return { kind: 'target', id: target, gold: true };
    }
    const pTarget = targetOwned ? 0 : pr.target;
    const pEx = unownedEx.length ? pr.exchange : 0;
    const pEndless = pr.endless + (targetOwned ? pr.target : 0) + (unownedEx.length ? 0 : pr.exchange);
    const pSeeds = pr.seeds;
    const total = 100;
    let r = Math.random() * total;
    if (r < pTarget) {
      a.owned.push(target); g.pulls = 0;
      return { kind: 'target', id: target, gold: true };
    }
    r -= pTarget;
    if (r < pEx) {
      const id = unownedEx[Math.floor(Math.random() * unownedEx.length)];
      a.owned.push(id);
      return { kind: 'exchange', id, gold: false };
    }
    r -= pEx;
    if (r < pEndless) {
      a.endlessBonus += 999;
      this.applyEndlessBonusLocal(a.name, 999);
      return { kind: 'endless', amount: 999, gold: false };
    }
    r -= pEndless;
    if (r < pSeeds) { a.seeds += 10; return { kind: 'seeds', amount: 10, gold: false }; }
    a.mutants += 1;
    return { kind: 'mutant', amount: 1, gold: false };
  };
  S.gachaLocal = function (poolId, times) {
    times = times === 10 ? 10 : 1;
    const pool = SG.SHOP.poolOf(poolId);
    if (!pool) return { ok: false, msg: '没有这个诱导卡池' };
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    if (a.tasty < times) return { ok: false, msg: '美味烤鸡不足（需要 ' + times + ' 个）' };
    if (a.seeds < times * SG.SHOP.PULL_SEED_COST) return { ok: false, msg: '水稻种子不足（每抽还需 1 颗种子）' };
    a.tasty -= times; a.seeds -= times;
    const rewards = [];
    for (let i = 0; i < times; i++) rewards.push(this._gachaLocalRoll(poolId));
    this.ensureExtAccount(a);
    this.saveAccounts();
    return { ok: true, rewards, account: a, pity: (a.gacha[poolId] && a.gacha[poolId].pulls) || 0, record: null };
  };

  /* ------------------------------ 远程调用 ------------------------------ */
  S._shopRemote = async function (action, data) {
    if (!this.remote) return { ok: false, msg: '当前为离线模式' };
    if (!this.account || !this.account.token) return { ok: false, msg: '请先登录账号' };
    const payload = Object.assign({ name: this.account.name, token: this.account.token }, data || {});
    try {
      const j = await this.api(action, payload);
      if (j.account) this.applyRemoteAccount(j.account);
      if (typeof j.record === 'string' && j.record && this.applyRecordText) this.applyRecordText(j.record);
      return Object.assign({ ok: true }, j);
    } catch (e) { return { ok: false, msg: e.message || '服务器操作失败' }; }
  };
  S.exchangePlant = async function (plantId) {
    if (this.remote && this.account) return this._shopRemote('exchange', { plantId });
    return this.exchangePlantLocal(plantId);
  };
  S.buyTasty = async function (n) {
    if (this.remote && this.account) return this._shopRemote('buy_tasty', { n });
    return this.buyTastyLocal(n);
  };
  S.gacha = async function (poolId, times) {
    if (this.remote && this.account) return this._shopRemote('gacha', { pool: poolId, times });
    return this.gachaLocal(poolId, times);
  };
  S.recover = async function (kind, plantId) {
    if (this.remote && this.account) return this._shopRemote('recover', { kind, plantId });
    return this.recoverLocal(kind, plantId);
  };
  /** 兑换码接口只在本局 Battle 内结算；这里仅保留兼容占位，不再写账号 / 设备 / 服务器。 */
  S.grantCodePlant = async function () {
    return { ok: false, msg: '临时加成仅在当前战斗内生效' };
  };

  /* ------------------------------ 改名 / 改密码 ------------------------------ */
  S.changeNameLocal = function (newName, password) {
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    newName = String(newName || '').trim();
    if (!newName) return { ok: false, msg: '新昵称不能为空' };
    if (newName.length > 12) return { ok: false, msg: '昵称最多 12 个字' };
    if (newName === '无名神农') return { ok: false, msg: '“无名神农”是游客保留名' };
    if (/[|\r\n\t<>]/.test(newName)) return { ok: false, msg: '昵称不能包含 | < > 或换行' };
    if (this.accounts[newName]) return { ok: false, msg: '这个昵称已经被注册了' };
    const old = a.name;
    const acc = this.accounts[old];
    acc.name = newName;
    this.accounts[newName] = acc;
    delete this.accounts[old];
    this.account = { name: newName };
    if (!this.board) this.loadBoard();
    ['endless', 'challenge', 'entertainment', 'boar'].forEach(t => {
      (this.board[t] || []).forEach(e => { if (e.name === old) e.name = newName; });
    });
    this.saveAccounts(); this.saveAccountFile(); this.saveBoard();
    if (password) acc.passwordNote = '已在本机修改密码';
    return { ok: true, msg: '用户名已修改为 ' + newName };
  };
  S.changePasswordLocal = function (oldPw, newPw) {
    const a = this.getAccountInfo();
    if (!a) return { ok: false, msg: '请先登录账号' };
    newPw = String(newPw || '');
    if (newPw.length < 4) return { ok: false, msg: '新密码至少 4 位' };
    a.passwordNote = '已在本机修改密码';
    this.saveAccounts();
    return { ok: true, msg: '密码已修改（离线模式仅保存标记，登录不校验密码；联网后请用服务器账号管理）' };
  };
  S.changeName = async function (newName, password) {
    newName = String(newName || '').trim();
    if (this.remote) {
      if (!this.account) return { ok: false, msg: '请先登录账号' };
      const r = await this._shopRemote('rename', { newName, password: password || '' });
      if (r.ok) {
        const old = this.account.name;
        if (r.account && r.account.name) {
          const acc = this.accounts[r.account.name];
          if (acc) this.ensureExtAccount(acc);
          this.account.name = r.account.name;
          if (this.remoteNames && !this.remoteNames.includes(r.account.name)) this.remoteNames.push(r.account.name);
          this.remoteNames = (this.remoteNames || []).filter(n => n !== old || n === r.account.name || !this.accounts[n]);
          this.saveAccounts(); this.saveAccountFile();
        }
        return r;
      }
      return r;
    }
    return this.changeNameLocal(newName, password);
  };
  S.changePassword = async function (oldPw, newPw) {
    if (this.remote) return this._shopRemote('change_password', { oldPassword: oldPw, newPassword: newPw });
    return this.changePasswordLocal(oldPw, newPw);
  };

  /* ------------------------------ 游客记录清理（登录归属后） ------------------------------ */
  S.removeGuestEndlessLocal = function (score) {
    if (!this.board) this.loadBoard();
    const list = this.board.endless || [];
    const i = list.findIndex(e => e.name === '无名神农' && e.score === score);
    if (i >= 0) { list.splice(i, 1); this.saveBoard(); return true; }
    return false;
  };
  S.removeGuestChallengeLocal = function (bossId, time) {
    if (!this.board) this.loadBoard();
    const list = this.board.challenge || [];
    const i = list.findIndex(e => e.name === '无名神农' && e.boss === bossId && e.time === time);
    if (i >= 0) { list.splice(i, 1); this.saveBoard(); return true; }
    return false;
  };
  S.removeGuestEntertainmentLocal = function (stages, mode) {
    if (!this.board) this.loadBoard();
    const list = this.board.entertainment || [];
    const i = list.findIndex(e => e.name === '无名神农' && e.stages === stages);
    if (i >= 0) { list.splice(i, 1); this.saveBoard(); return true; }
    return false;
  };
})(window.SG);
