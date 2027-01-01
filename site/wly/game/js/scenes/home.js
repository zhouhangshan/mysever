/* =========================================================================
 * 神农大战绿豆 · 首页（v2：账号 / 种子 / 三榜 / 公告 / 更多模式）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, esc = SG.esc;

  SG.Scenes = SG.Scenes || {};

  /* ---------------- 共享 UI：榜单 / 种子 / 商店 / 公告 ---------------- */
  const e = SG.esc;
  SG.UI.boardRows = function (type, n, me, bossId) {
    const list = (type === 'challenge' && bossId) ? SG.Store.challengeBoard(bossId, n || 10) : SG.Store.top(type, n || 10);
    if (!list.length) return '<div class="board-empty">暂无记录</div>';
    return list.map((b, i) => {
      let right = '', note = '';
      if (type === 'endless') { right = (b.score || 0) + ' 分'; note = b.note || ''; }
      else if (type === 'challenge') { right = U.timeStr(b.time || 0); note = b.bossName || b.boss || ''; }
      else if (type === 'boar') { right = U.timeStr(b.time || 0); note = '屠猪勇士'; }
      else { right = (b.stages || 0) + ' 关'; note = b.modeName || b.mode || ''; }
      return `<div class="board-row ${me && b.name === me ? 'me' : ''}">
        <span class="rank r${i + 1}">${i + 1}</span>
        <span class="name">${e(b.name)}</span>
        <span class="note">${e(note)}</span>
        <span class="score">${right}</span>
        <span class="date">${e(b.date || '')}</span>
      </div>`;
    }).join('');
  };

  SG.UI.openBoard = function (type) {
    type = type || 'endless';
    let bossSel = (SG.CHALLENGES && SG.CHALLENGES[0]) ? SG.CHALLENGES[0].bossId : 'all';
    const api = SG.UI.modal({
      cls: 'board-modal', ribbon: '排行榜', title: '福中风云榜', subtitle: '无尽榜 / 挑战榜（按 Boss 细分）/ 娱乐榜 / 屠猪榜 · 仅展示前 10 名',
      html: `<div class="board-tabs" id="boardTabs">
          <button class="board-tab ${type === 'endless' ? 'on' : ''}" data-t="endless">无尽榜</button>
          <button class="board-tab ${type === 'challenge' ? 'on' : ''}" data-t="challenge">挑战榜</button>
          <button class="board-tab ${type === 'entertainment' ? 'on' : ''}" data-t="entertainment">娱乐榜</button>
          <button class="board-tab ${type === 'boar' ? 'on' : ''}" data-t="boar">屠猪榜</button>
        </div>
        <div class="board-boss-tabs" id="boardBossTabs" style="display:none"></div>
        <div class="board-body" id="boardBody"></div>
        <div class="board-foot">${SG.Store.remote ? '🌐 全服同步中 · 数据源：服务器 record.txt' : '本地记录 · 通过网页(HTTP)访问并与 api.php 连通时才会全服同步'} · 初始记录：王打 · 同名玩家合并保留最佳 · 挑战榜按 Boss 分为 7 个分榜 · 屠猪榜按击败野猪王用时升序。</div>`,
      buttons: [{ label: '关闭', cls: 'ghost' }], width: '660px',
    });
    const me = SG.Store.account ? SG.Store.account.name : '';
    const paint = (t) => {
      api.el.querySelectorAll('.board-tab[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      const bossBox = api.el.querySelector('#boardBossTabs');
      if (t === 'challenge') {
        bossBox.style.display = 'flex';
        bossBox.innerHTML = '<span class="board-boss-label">选择 Boss：</span>' + (SG.CHALLENGES || []).map(c => `<button class="board-tab small ${c.bossId === bossSel ? 'on' : ''}" data-b="${e(c.bossId)}">${e(c.title)}</button>`).join('');
      } else { bossBox.style.display = 'none'; bossBox.innerHTML = ''; }
      const body = api.el.querySelector('#boardBody');
      body.innerHTML = SG.UI.boardRows(t, 10, me, t === 'challenge' ? bossSel : null);
    };
    paint(type);
    api.el.querySelector('#boardTabs').addEventListener('click', (ev) => { const b = ev.target.closest('.board-tab[data-t]'); if (b) paint(b.dataset.t); });
    api.el.querySelector('#boardBossTabs').addEventListener('click', (ev) => { const b = ev.target.closest('.board-tab[data-b]'); if (b) { bossSel = b.dataset.b; paint('challenge'); } });
  };

  /** 结算页 / 账号提示用：弹出登录注册框，成功后回调昵称 */
  SG.UI.loginPrompt = function (onSuccess) {
    const api = SG.UI.modal({
      cls: 'settings-modal', ribbon: '登录 · 归属成绩', title: '登录或注册账号', icon: '👤',
      subtitle: '登录后，成绩会自动记入账号昵称并同步全服，还能领取种子奖励。',
      html: SG.UI.accountHtml(), buttons: [{ label: '关闭', cls: 'ghost' }], width: '520px',
    });
    SG.UI.bindAccountForm(api.el, () => {
      api.close();
      const a = SG.Store.getAccountInfo();
      if (a && onSuccess) onSuccess(a.name);
    });
  };

  SG.UI.showDaily = function (d) {
    if (!d || !d.ok) return;
    SG.UI.modal({
      cls: 'daily-modal', ribbon: '每日登录', icon: '🎁', title: '每日登录奖励',
      subtitle: '已注册玩家每天首次登录，按三类榜单中的最高名次领取水稻种子。',
      html: `<div class="daily-reward"><span class="daily-num">+${d.amount}</span><span>水稻种子</span></div>
        <div class="settings-note">${d.rank > 0 ? ('你在榜单上的最高名次：第 ' + d.rank + ' 名') : '未上榜玩家也有 20 颗保底种子。'}</div>`,
      buttons: [{ label: '收下', cls: 'primary' }], width: '420px',
    });
    SG.Audio.sfx('coin');
  };

  SG.UI.openSeeds = function () {
    const acct = SG.Store.getAccountInfo();
    SG.UI.modal({
      cls: 'seed-modal', ribbon: '水稻种子', icon: '🌾', title: '水稻种子',
      subtitle: acct ? ('当前拥有 ' + (acct.seeds || 0) + ' 颗 · 账号：' + e(acct.name)) : '登录后即可获得水稻种子',
      html: `
        <div class="seed-lore">
          <p>据说神农从每一百亩水稻中挑选一粒最饱满的种子，将其放在冰火两仪眼中修炼，又经冰红茶、嘉希禾浸泡数年后，可将它们诱导分化为超强异种水稻。当年奥特之父想用光之国一年GDP向神农换取这些水稻种子却被回绝，而你有幸得到了一些……</p>
          <p>种子是福中的硬通货。去「水稻商店」可以把种子兑换成水稻、美味烤鸡与更多可能。</p>
        </div>
        <div class="seed-rules">
          <div>· 首次通关剧情关卡：<b>+500</b> 种子（每关仅一次）</div>
          <div>· 无尽模式结算：每 1000 分获得 <b>1 + 已通关剧情关卡数</b> 颗种子，每 1000 分最多 <b>10</b> 颗（上限 10 颗/1000 分）</div>
          <div>· 每日首次登录：按三类排行榜最高名次发放 <b>20~50</b> 种子</div>
          <div>· 水稻商店：可用种子兑换限定水稻；水稻诱导每抽消耗 1 个美味烤鸡 + 1 颗水稻种子；90 抽大保底</div>
        </div>`,
      buttons: [
        { label: '进入水稻商店', cls: 'primary', onClick: () => { SG.App.go('shop'); } },
        { label: '关闭', cls: 'ghost' },
      ],
      width: '520px',
    });
  };

  SG.UI.openShop = function () {
    const acct = SG.Store.getAccountInfo();
    const seeds = acct ? acct.seeds || 0 : 0;
    SG.UI.modal({
      cls: 'shop-modal', ribbon: '种子商店', icon: '🏪', title: '种子商店',
      subtitle: '当前种子：' + seeds + (acct ? ' · 已登录 ' + e(acct.name) : ' · 登录后才可使用'),
      html: `
        <div class="shop-grid">
          ${[['🌱', '优质稻种', '???', '货架整理中'], ['🧪', '神秘培养液', '???', '货架整理中'], ['🎫', '福中饭票', '???', '货架整理中'], ['📦', '四次元口袋', '???', '货架整理中']].map(it => `
            <div class="shop-item disabled">
              <div class="shop-icon">${it[0]}</div>
              <div class="shop-name">${it[1]}</div>
              <div class="shop-desc">${it[3]}</div>
              <button class="ui-btn ghost" disabled>敬请期待</button>
            </div>`).join('')}
        </div>
        <div class="settings-note">商店目前只是一个框架，具体配件尚未上架。<br>你的种子会被安全地保存在本机账号里。</div>`,
      buttons: [{ label: '关闭', cls: 'ghost' }], width: '620px',
    });
  };

  SG.UI.openAnnouncements = function () {
    const list = SG.ANNOUNCEMENTS || [];
    if (!list.length) { SG.UI.toast('暂无公告', '#ffd166'); return; }
    const api = SG.UI.modal({
      cls: 'notice-modal', ribbon: '更新公告', icon: '📣', title: '更新公告板',
      subtitle: '版本从新到旧排列 · V2.0.0 含 1.2～1.5 完整回顾',
      html: `
        <div class="notice-head">
          <label for="noticeVer">选择版本</label>
          <select id="noticeVer" class="ui-select">
            ${list.map((a, i) => `<option value="${i}">${e(a.version)} · ${e(a.date)}${i === 0 ? '（最新）' : ''}</option>`).join('')}
          </select>
        </div>
        <div class="notice-body" id="noticeBody"></div>
      `,
      buttons: [{ label: '我知道啦', cls: 'primary' }], width: '700px',
    });
    const paint = (i) => {
      const a = list[i];
      api.el.querySelector('#noticeBody').innerHTML = `
        <div class="notice-ver">${e(a.version)} <span>${e(a.date)}</span></div>
        <div class="notice-title">${e(a.title || '')}</div>
        ${(a.sections || []).map(s => `
          <div class="notice-section">
            <h3>${e(s.title)}</h3>
            <ul>${s.items.map(it => `<li>${e(it)}</li>`).join('')}</ul>
          </div>`).join('')}
      `;
    };
    paint(0);
    api.el.querySelector('#noticeVer').addEventListener('change', (ev) => paint(parseInt(ev.target.value, 10) || 0));
    // 记录已读版本
    try {
      SG.Store.meta.lastVersion = list[0].version;
      SG.Store.saveMeta();
    } catch (e2) { }
  };

  SG.UI.accountHtml = function () {
    const a = SG.Store.getAccountInfo();
    if (a) {
      return `<div class="account-box">
        <div class="account-avatar">${e((a.name || '神')[0])}</div>
        <div class="account-info">
          <div class="account-name">${e(a.name)}</div>
          <div class="account-sub">已登录 · 水稻种子 <b class="gold">${a.seeds || 0}</b>${SG.Store.remote ? ' · 🌐 全服同步' : ' · 💾 本地'}</div>
        </div>
        <button class="ui-btn ghost" id="logoutBtn">退出登录</button>
      </div>
      <div class="account-manage">
        <button class="ui-btn ghost" id="renameBtn">修改用户名</button>
        <button class="ui-btn ghost" id="passBtn">修改密码</button>
      </div>
      <div class="settings-note">已登录：成绩、种子、账号已与全服同步（其他设备登录同一账号即可看到）。改名后排行榜中的旧昵称会同步更新；同名玩家只保留最佳成绩。</div>`;
    }
    return `<div class="account-form">
      <div class="account-form-title">注册 / 登录</div>
      <div class="account-form-row">
        <input id="acctName" class="ui-input" maxlength="12" placeholder="昵称（1~12 个字）" autocomplete="off">
        <input id="acctPass" class="ui-input" type="password" placeholder="密码（至少4位，登录要用）" autocomplete="new-password">
      </div>
      <div class="account-form-btns">
        <button class="ui-btn primary" id="acctRegister">注册新账号</button>
        <button class="ui-btn ghost" id="acctLogin">登录已有账号</button>
      </div>
      <div class="account-msg" id="acctMsg"></div>
      <div class="settings-note">${SG.Store.remote ? '全服账号：登录后账号、种子与排行榜在所有设备共享；请记住昵称与密码。游客成绩默认记为“无名神农”。' : '离线本机账号：账号只保存在本机。注册后首次通关剧情 +500 种子，并可在首页右上角看到种子。'}</div>
    </div>`;
  };

  SG.UI.bindAccountForm = function (root, onChanged) {
    const msg = root.querySelector('#acctMsg');
    const nameInput = root.querySelector('#acctName');
    const passInput = root.querySelector('#acctPass');
    const reg = root.querySelector('#acctRegister');
    const login = root.querySelector('#acctLogin');
    const out = root.querySelector('#logoutBtn');
    const doAuth = async (kind) => {
      if (!nameInput) return;
      if (msg) { msg.textContent = kind === 'register' ? '正在注册…' : '正在登录…'; msg.className = 'account-msg'; }
      const r = SG.Store.remote
        ? (kind === 'register' ? await SG.Store.remoteRegister(nameInput.value, passInput.value) : await SG.Store.remoteLogin(nameInput.value, passInput.value))
        : (kind === 'register' ? SG.Store.register(nameInput.value, passInput.value) : SG.Store.login(nameInput.value, passInput.value));
      if (msg) { msg.textContent = r.msg; msg.className = 'account-msg ' + (r.ok ? 'ok' : 'bad'); }
      if (r.ok) {
        SG.Audio.sfx('magic');
        if (onChanged) onChanged(); else SG.App.go('home');
        if (r.daily && r.daily.ok) setTimeout(() => SG.UI.showDaily(r.daily), 380);
      } else SG.Audio.sfx('error');
    };
    if (reg) reg.addEventListener('click', () => { doAuth('register'); });
    if (login) login.addEventListener('click', () => { doAuth('login'); });
    if (out) out.addEventListener('click', () => {
      SG.Store.logout(); SG.UI.toast('已退出登录', '#ffd166', 1.2);
      if (onChanged) onChanged(); else SG.App.go('home');
    });
    const renameBtn = root.querySelector('#renameBtn');
    const passBtn = root.querySelector('#passBtn');
    const finish = () => {
      SG.UI.closeAll();
      if (onChanged) onChanged(); else SG.App.go('home');
    };
    if (renameBtn) renameBtn.addEventListener('click', () => {
      SG.UI.modal({
        title: '修改用户名', subtitle: '改名后，原排行榜中的同名记录会一起改成新名字',
        html: `<div class="account-form-row" style="display:block">
            <input id="rnName" class="ui-input" maxlength="12" placeholder="新用户名（1~12 个字）" autocomplete="off" style="margin-bottom:10px">
            <input id="rnPass" class="ui-input" type="password" placeholder="当前密码（联网模式必填）" autocomplete="current-password">
          </div><div class="account-msg" id="rnMsg"></div>`,
        buttons: [
          { label: '确定修改', cls: 'primary', close: false, onClick: async () => {
            const nm = document.getElementById('rnName').value.trim();
            const pw = document.getElementById('rnPass').value;
            const msg = document.getElementById('rnMsg');
            msg.textContent = '正在修改…'; msg.className = 'account-msg';
            const r = await SG.Store.changeName(nm, pw);
            if (r && r.ok) { SG.UI.toast(r.msg || '用户名已修改', '#8ed44f', 1.6); finish(); }
            else { msg.textContent = (r && (r.msg || r.error)) || '修改失败'; msg.className = 'account-msg bad'; }
          } },
          { label: '取消', cls: 'ghost' },
        ], width: '420px',
      });
    });
    if (passBtn) passBtn.addEventListener('click', () => {
      SG.UI.modal({
        title: '修改密码', subtitle: '修改成功后请使用新密码登录',
        html: `<div class="account-form-row" style="display:block">
            <input id="pwOld" class="ui-input" type="password" placeholder="当前密码（联网模式必填）" autocomplete="current-password" style="margin-bottom:10px">
            <input id="pwNew" class="ui-input" type="password" placeholder="新密码（至少 4 位）" autocomplete="new-password" style="margin-bottom:10px">
            <input id="pwNew2" class="ui-input" type="password" placeholder="再输入一次新密码" autocomplete="new-password">
          </div><div class="account-msg" id="pwMsg"></div>`,
        buttons: [
          { label: '确定修改', cls: 'primary', close: false, onClick: async () => {
            const o = document.getElementById('pwOld').value, n = document.getElementById('pwNew').value, n2 = document.getElementById('pwNew2').value;
            const msg = document.getElementById('pwMsg');
            if (n !== n2) { msg.textContent = '两次输入的新密码不一致'; msg.className = 'account-msg bad'; return; }
            msg.textContent = '正在修改…'; msg.className = 'account-msg';
            const r = await SG.Store.changePassword(o, n);
            if (r && r.ok) { SG.UI.toast(r.msg || '密码已修改', '#8ed44f', 1.6); finish(); }
            else { msg.textContent = (r && (r.msg || r.error)) || '修改失败'; msg.className = 'account-msg bad'; }
          } },
          { label: '取消', cls: 'ghost' },
        ], width: '420px',
      });
    });
  };

  /* ------------------------------ 首页 ------------------------------ */
  const Home = {
    name: 'home',
    time: 0,
    dom: null,
    boardTab: 'endless',

    enter() {
      this.time = 0;
      this.build();
      SG.Audio.music('home');
      SG.App.showScreen('home');
      // 每日登录奖励弹窗
      const d = SG.App.daily;
      if (d && d.ok) {
        SG.App.daily = null;
        setTimeout(() => SG.UI.showDaily(d), 400);
      }
    },

    exit() {
      if (this.dom) this.dom.classList.remove('active');
    },

    build() {
      const dom = document.getElementById('scene-home');
      const cleared = Object.keys(SG.Store.loadProgress().levels).length;
      const acct = SG.Store.getAccountInfo();
      const rec = SG.Store.getRecord();
      this.dom = dom;
      dom.innerHTML = `
        <div class="home-topright">
          ${acct ? `<button class="seed-counter" id="seedChip"><span class="seed-ico">🌾</span><b>${acct.seeds || 0}</b><span class="seed-label">种子</span></button>` : `<button class="account-chip" id="accountChip">注册 / 登录</button>`}
        </div>
        <div class="home-wrap">
          <div class="home-left">
            <div class="home-kicker">《屎记》同人 · V2.0.0</div>
            <h1 class="home-title"><span>神农</span><i>大战</i><span class="mung">绿豆</span></h1>
            <div class="home-sub">《屎记·复读列传》同人塔防 · 福水中学 226 班出品</div>
            <div class="home-menu">
              <button class="menu-btn primary" data-go="levels">
                <b>剧情模式</b><span>六个活人，一万亩后山，和一群绿豆</span>
              </button>
              <button class="menu-btn" data-go="endless">
                <b>无尽模式</b><span>自由选卡，无尽变数，随机 Boss</span>
              </button>
              <button class="menu-btn" data-go="modes">
                <b>更多模式</b><span>挑战 Boss · 随机 / 恶搞礼盒 · 2P 同屏对掏</span>
                <em class="tag hot">新</em>
              </button>
              <button class="menu-btn" data-go="shop">
                <b>水稻商店</b><span>水稻兑换 · 水稻诱导（抽卡）· 水稻复苏</span>
                <em class="tag hot">新</em>
              </button>
              <button class="menu-btn" data-go="bestiary">
                <b>图鉴</b><span>${(SG.PLANT_LIST || SG.PLANT_ORDER).length} 种水稻 / ${(SG.ZOMBIE_ORDER || []).length} 种绿豆 / 机制 / 人物</span>
              </button>
              <button class="menu-btn dim" id="homeNotice">
                <b>更新公告</b><span>V2.0.0 · 胜喵 / 身份合一 / 1.2–1.5 全程回顾</span>
              </button>
            </div>
            <div class="home-foot">
              <span>最高分 <b class="gold">${rec.score}</b></span>
              <span>通关 <b>${cleared}</b> / ${SG.Levels.list.length || 12}</span>
              <span title="排行榜数据源">${SG.Store.remote ? '🌐 全服同步' : (location.protocol === 'file:' ? '📴 离线本地' : '💾 本地（未连服务器）')}</span>
              <a href="#" id="homeSettings">设置 / 账号</a>
              <a href="#" id="homeRecord">导出 record.txt</a>
              <a href="#" id="homeBoard">完整排行榜</a>
              <a href="https://zhouhangshan.github.io/Jay/15/shennong-game-v1.0.2-release.apk" id="homeDownload" target="_blank" rel="noopener">下载手机版</a>
            </div>
          </div>
          <div class="home-right">
            <div class="board-card">
              <div class="board-title">福中风云榜<em>四榜</em></div>
              <div class="board-tabs small" id="homeBoardTabs">
                <button class="board-tab ${this.boardTab === 'endless' ? 'on' : ''}" data-t="endless">无尽</button>
                <button class="board-tab ${this.boardTab === 'challenge' ? 'on' : ''}" data-t="challenge">挑战</button>
                <button class="board-tab ${this.boardTab === 'entertainment' ? 'on' : ''}" data-t="entertainment">娱乐</button>
                <button class="board-tab ${this.boardTab === 'boar' ? 'on' : ''}" data-t="boar">屠猪</button>
              </div>
              <div class="board-list" id="homeBoardList"></div>
              <div class="board-foot">${SG.Store.remote ? '🌐 全服同步' : '本地'} · 同名合并 · 只显示前 10 · 初始最低记录：王打</div>
            </div>
            <div class="home-tips">
              <span class="tip-chip">拖拽卡片种水稻</span>
              <span class="tip-chip">冰红茶拖到水稻上</span>
              <span class="tip-chip">百草枯铲子 ←</span>
              <span class="tip-chip">同种相邻可合体</span>
            </div>
          </div>
        </div>
      `;
      dom.classList.add('active');
      const paintBoard = () => {
        const listEl = dom.querySelector('#homeBoardList');
        if (this.boardTab === 'challenge') {
          // 挑战榜首页预览：每个 Boss 分榜的第一名
          listEl.innerHTML = (SG.CHALLENGES || []).map(c => {
            const top = SG.Store.challengeBoard(c.bossId, 1)[0] || { name: '—', time: 86400 };
            return `<div class="board-row ${acct && top.name === acct.name ? 'me' : ''}"><span class="rank">★</span><span class="name">${e(top.name)}</span><span class="note">${e(c.title)}</span><span class="score">${U.timeStr(top.time || 0)}</span><span class="date"></span></div>`;
          }).join('') + `<div class="board-foot" style="margin-top:4px">按 Boss 细分为 7 个挑战分榜 · 点「完整排行榜」查看前 10</div>`;
        } else {
          listEl.innerHTML = SG.UI.boardRows(this.boardTab, 5, acct ? acct.name : '');
        }
        dom.querySelectorAll('#homeBoardTabs .board-tab').forEach(b => b.classList.toggle('on', b.dataset.t === this.boardTab));
      };
      paintBoard();
      dom.querySelectorAll('#homeBoardTabs .board-tab').forEach(b => b.addEventListener('click', () => { this.boardTab = b.dataset.t; paintBoard(); SG.Audio.sfx('click'); }));
      dom.querySelectorAll('[data-go]').forEach(btn => {
        btn.addEventListener('click', () => { SG.Audio.init(); SG.Audio.sfx('click'); SG.App.go(btn.dataset.go); });
      });
      dom.querySelector('#homeNotice').addEventListener('click', () => SG.UI.openAnnouncements());
      dom.querySelector('#homeSettings').addEventListener('click', (ev) => { ev.preventDefault(); this.openSettings(); });
      dom.querySelector('#homeRecord').addEventListener('click', (ev) => { ev.preventDefault(); SG.Store.downloadRecord(); SG.UI.toast('record.txt 已导出', '#8ed44f', 1.4); });
      dom.querySelector('#homeBoard').addEventListener('click', (ev) => { ev.preventDefault(); SG.UI.openBoard(this.boardTab); });
      const seedChip = dom.querySelector('#seedChip');
      if (seedChip) seedChip.addEventListener('click', () => SG.UI.openSeeds());
      const acctChip = dom.querySelector('#accountChip');
      if (acctChip) acctChip.addEventListener('click', () => this.openSettings());
    },

    openSettings() {
      const s = SG.Store.settings;
      const api = SG.UI.modal({
        cls: 'settings-modal', ribbon: '设置', title: '设置与账号',
        subtitle: SG.Store.remote ? '账号、种子与排行榜以全服服务器为准；本地只作缓存' : '离线模式：账号与进度保存在本机浏览器',
        html: `
          <div class="settings-section-title">账号</div>
          ${SG.UI.accountHtml()}
          <div class="settings-section-title" style="margin-top:16px">选项</div>
          <div class="pause-list">
            <label class="switch-row"><span>音乐</span><input type="checkbox" id="optMusic" ${s.music ? 'checked' : ''}></label>
            <label class="switch-row"><span>音效</span><input type="checkbox" id="optSfx" ${s.sfx ? 'checked' : ''}></label>
            <label class="switch-row"><span>剧情配音</span><input type="checkbox" id="optVoice" ${s.voice !== false ? 'checked' : ''}></label>
            <label class="switch-row"><span>关卡机制提示</span><input type="checkbox" id="optGuide" ${s.showGuides ? 'checked' : ''}></label>
          </div>
          <div class="settings-note">提示：直接双击 index.html 时浏览器不允许读取本地文件，<br>修改 opera.dj 后需运行 tools/build_levels.py 重新生成内嵌数据。<br>全服模式下已移除“导入存档 / 清空存档”按钮；需要备份时可在首页导出 record.txt。</div>
        `,
        buttons: [
          {
            label: '保存', cls: 'primary', close: false, onClick: (a) => {
              s.music = document.getElementById('optMusic').checked;
              s.sfx = document.getElementById('optSfx').checked;
              s.voice = document.getElementById('optVoice').checked;
              s.showGuides = document.getElementById('optGuide').checked;
              SG.Store.saveSettings();
              SG.Audio.setSfxEnabled(s.sfx);
              SG.Audio.setMusicEnabled(s.music);
              if (s.music) SG.Audio.music('home'); else SG.Audio.music(null);
              a.close();
              this.build();
            },
          },
          { label: '关闭', cls: 'ghost' },
        ],
        width: '520px',
        onClose: () => { /* noop */ },
      });
      SG.UI.bindAccountForm(api.el, () => { api.close(); SG.App.go('home'); });
      const imp = api.el.querySelector('#optImport');
      if (imp) imp.addEventListener('change', (ev) => {
        const f = ev.target.files && ev.target.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          const n = SG.Store.importRecord(rd.result);
          SG.UI.toast('已导入 ' + n + ' 条记录', '#8ed44f', 1.6);
          this.build();
        };
        rd.readAsText(f, 'utf-8');
      });
    },

    update(dt) { this.time += dt; },

    render(ctx) {
      const t = this.time;
      // 天空
      const sky = ctx.createLinearGradient(0, 0, 0, SG.H);
      sky.addColorStop(0, '#bfe8ff'); sky.addColorStop(.45, '#e8f6d8'); sky.addColorStop(1, '#fdf3cf');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, SG.W, SG.H);
      const sun = ctx.createRadialGradient(1050, 120, 20, 1050, 120, 180);
      sun.addColorStop(0, 'rgba(255,240,170,.95)'); sun.addColorStop(.35, 'rgba(255,220,130,.45)'); sun.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(1050, 120, 180, 0, 7); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const x = ((i * 280 + t * 8) % (SG.W + 400)) - 200;
        const y = 60 + (i % 3) * 54;
        ctx.fillStyle = 'rgba(255,255,255,.78)';
        [[0, 0, 40], [40, -10, 30], [-40, 6, 28], [14, 14, 26]].forEach(c => { ctx.beginPath(); ctx.arc(x + c[0], y + c[1], c[2], 0, 7); ctx.fill(); });
      }
      ctx.beginPath(); ctx.moveTo(0, 420);
      for (let x = 0; x <= SG.W; x += 60) ctx.lineTo(x, 400 - Math.sin(x * .003 + 1) * 50);
      ctx.lineTo(SG.W, SG.H); ctx.lineTo(0, SG.H); ctx.closePath();
      ctx.fillStyle = 'rgba(150,200,130,.45)'; ctx.fill();
      ctx.save();
      for (let r = 0; r < 7; r++) {
        const y = 430 + r * r * 6 + r * 26, h = 18 + r * 6;
        ctx.fillStyle = r % 2 ? 'rgba(124,194,58,.55)' : 'rgba(108,181,47,.6)';
        ctx.fillRect(0, y, SG.W, h);
        for (let i = 0; i < 40; i++) {
          const x = i * 34 + (r % 2) * 17 + Math.sin(t + i) * 3;
          ctx.strokeStyle = 'rgba(90,150,40,.5)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + Math.sin(t * 1.4 + i) * 3, y + h - 12); ctx.stroke();
        }
      }
      ctx.restore();
      const gnd = ctx.createLinearGradient(0, 600, 0, SG.H);
      gnd.addColorStop(0, '#9ed46a'); gnd.addColorStop(1, '#6aa83e');
      ctx.fillStyle = gnd; ctx.fillRect(0, 600, SG.W, SG.H - 600);
      ctx.save(); ctx.translate(600, 674); ctx.scale(1.85, 1.85);
      SG.Art.drawPlant(ctx, 'rice_reaver', 0, 0, t, {});
      ctx.restore();
      const boar = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
      if (boar && boar.complete && boar.width) {
        ctx.save(); ctx.translate(726, 700); ctx.rotate(-.04);
        const s = 182 / 512; ctx.scale(s, s); ctx.globalAlpha = .95;
        ctx.drawImage(boar, -256, -256, 512, 512); ctx.restore();
      }
      for (let i = 0; i < 3; i++) {
        const x = 812 + i * 38 + Math.sin(t * 1.5 + i) * 5, y = 706 + (i % 2) * 9;
        ctx.save(); ctx.translate(x, y); ctx.scale(.42, .42);
        SG.Art.drawZombie(ctx, 'mung_grunt', 0, 0, t, { walk: t * 4 + i });
        ctx.restore();
      }
      for (let i = 0; i < 26; i++) {
        const x = (i * 173 + t * (14 + i % 5)) % SG.W, y = ((i * 97 + t * 26) % SG.H);
        ctx.save(); ctx.globalAlpha = .18 + .12 * Math.sin(t + i);
        D.grain(ctx, x, y, 3, 6, Math.PI / 4 + t * .4, '#f7d98a', null);
        ctx.restore();
      }
      const g = ctx.createLinearGradient(0, SG.H - 160, 0, SG.H);
      g.addColorStop(0, 'rgba(30,20,10,0)'); g.addColorStop(1, 'rgba(30,20,10,.45)');
      ctx.fillStyle = g; ctx.fillRect(0, SG.H - 160, SG.W, 160);
    },
  };

  SG.Scenes.home = Home;
})(window.SG);
