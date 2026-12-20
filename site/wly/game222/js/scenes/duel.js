/* =========================================================================
 * 神农大战绿豆 · 对掏模式
 * 本地 2P 分屏已实现；P2P / 局域网 / 服务器联机接口已预留（见 SG.DuelAPI）。
 *
 * 本地 2P：上下分屏 + 各自独立 SG.Battle 实例
 *   P1 · 神农方（上方）：鼠标点卡 / 拖拽种水稻，冰红茶拖到水稻上放技能
 *   P2 · 绿豆方（下方）：W/S 选路、A/D 选豆，空格 / 回车出战；
 *                       也可直接把场外绿豆拖到指定列
 *   双方各有暂停 / 投降按钮；倒计时结束按场上剩余血量判胜负。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID;

  SG.Scenes = SG.Scenes || {};

  /* =========================================================================
   * 接口：SG.DuelAPI
   * ========================================================================= */
  const ACTION_TYPES = ['place_plant', 'place_zombie', 'use_tea', 'surrender', 'pause'];

  SG.DuelAPI = {
    version: '0.2-local',
    /** 本地 2P 分屏：进入对掏场景并返回可操作会话句柄 */
    async createLocalSession(opts) {
      opts = opts || {};
      SG.App.go('duel', Object.assign({ local: true, autoStart: true }, opts));
      const session = SG.Scenes.duel;
      return {
        api: SG.DuelAPI,
        mode: 'local',
        opts,
        get battleA() { return session.battles && session.battles.rice; },
        get battleB() { return session.battles && session.battles.mung; },
        applyAction(action) { return session.applyAction(action); },
        dispose() { try { session.exit(); } catch (e) { /* ignore */ } },
      };
    },
    async createP2PSession() {
      throw new Error('P2P 点对点对掏尚未实现：接口已预留（WebRTC DataChannel + 房间码）');
    },
    async joinLanSession() {
      throw new Error('局域网对掏尚未实现：接口已预留（房间码直连）');
    },
    async joinServerSession() {
      throw new Error('服务器联机对掏尚未实现：接口已预留（权威服务器）');
    },
    actionSchema: {
      t: 'timestamp(ms)',
      side: '"rice" | "mung"',
      type: ACTION_TYPES.join(' | '),
      payload: '{ col?: number, row?: number, id?: string }',
    },
    actionTypes: ACTION_TYPES,
  };

  /* =========================================================================
   * 页面 DOM 构建
   * ========================================================================= */
  function buildLobby(dom) {
    dom.innerHTML = `
      <div class="duel-wrap">
        <header class="screen-head">
          <button class="back-btn" id="duBack">‹ 返回</button>
          <div class="head-titles">
            <h1>对掏模式</h1>
            <p>本地 2P 分屏已开放；P2P / 局域网 / 服务器联机接口已预留。</p>
          </div>
          <div class="head-progress"><b>${SG.DuelAPI.version}</b><span>本地 2P</span></div>
        </header>

        <div class="duel-body">
          <div class="duel-modes">
            <button class="duel-mode recommended" id="duStartLocal">
              <div class="dm-icon">🖥️</div>
              <div class="dm-name">本地 2P 分屏</div>
              <div class="dm-desc">上下分屏：神农方鼠标种水稻；绿豆方 W/S 选路、A/D 选豆，空格 / 回车出战，也可把绿豆直接拖到指定列</div>
              <em class="dm-state">开始</em>
            </button>
            <button class="duel-mode" disabled>
              <div class="dm-icon">🔗</div>
              <div class="dm-name">P2P 点对点</div>
              <div class="dm-desc">WebRTC DataChannel，房间码交换信令</div>
              <em class="dm-state">接口预留</em>
            </button>
            <button class="duel-mode" disabled>
              <div class="dm-icon">📶</div>
              <div class="dm-name">局域网</div>
              <div class="dm-desc">同一 WiFi 下，房主开房、对手输房号</div>
              <em class="dm-state">接口预留</em>
            </button>
            <button class="duel-mode" disabled>
              <div class="dm-icon">☁️</div>
              <div class="dm-name">服务器联机</div>
              <div class="dm-desc">权威服务器 + 断线重连，需要后端</div>
              <em class="dm-state">接口预留</em>
            </button>
          </div>

          <div class="duel-side">
            <div class="duel-rules">
              <h3>规则</h3>
              <ul>
                <li>双方各选最多 9 种出战单位。</li>
                <li>神农方消耗「烤鸡」，绿豆方消耗「嘉希禾」。</li>
                <li>限时结束：场上剩余血量高者胜；血量相同比分数。</li>
                <li>双方均有暂停 / 投降按钮。</li>
              </ul>
            </div>
            <div class="duel-code">
              <h3>对掏专用兑换码</h3>
              <div class="code-inline">
                <input id="duelCode" class="code-input" placeholder="输入兑换码…" maxlength="20" autocomplete="off">
                <button class="ui-btn primary" id="duelCodeBtn">兑换</button>
              </div>
              <div class="code-msg" id="duelCodeMsg"></div>
            </div>
          </div>
        </div>

        <div class="duel-preview">
          <div class="preview-title">操作</div>
          <div class="preview-split">
            <div class="preview-half rice">
              <span class="pv-label">P1 · 神农方</span>
              <span class="pv-keys">鼠标：点卡片选水稻 · 点格子种下 · 冰红茶拖到水稻放技能</span>
            </div>
            <div class="preview-half mung">
              <span class="pv-label">P2 · 绿豆方</span>
              <span class="pv-keys">W/S 选路 · A/D 选豆 · 空格/回车出战 · 也可拖绿豆到指定列</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * 场景
   * ========================================================================= */
  const Duel = {
    name: 'duel',
    time: 0,
    dom: null,
    codeResult: '',
    phase: 'lobby',          // lobby | playing | ended
    players: null,           // { rice: {...}, mung: {...} }
    battles: null,           // { rice: Battle, mung: Battle }
    timeLimit: 120,
    duelTime: 120,
    result: null,
    dragMung: null,
    _tickHandle: null,
    _pointerBound: false,

    /* ---------------------------------------------------------------
     * 进入 / 退出
     * --------------------------------------------------------------- */
    enter(opts) {
      opts = opts || {};
      this.time = 0;
      this.phase = 'lobby';
      this.result = null;
      this.players = null;
      this.battles = null;
      this.timeLimit = opts.time || 120;
      this.duelTime = this.timeLimit;
      this.dom = document.getElementById('scene-duel');
      buildLobby.call(this, this.dom);
      this.dom.querySelector('#duBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      this.dom.querySelector('#duStartLocal').addEventListener('click', () => { SG.Audio.sfx('click'); this.startLocal(); });
      this.dom.querySelector('#duelCodeBtn').addEventListener('click', () => this.redeemLobby());
      this.dom.querySelector('#duelCode').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); this.redeemLobby(); }
      });
      this.dom.classList.add('active');
      SG.App.showScreen('duel');
      SG.Audio.music('tense');
      this.bindGlobal();
      if (opts.autoStart) {
        setTimeout(() => {
          if (SG.App.scene === this && this.phase === 'lobby') this.startLocal();
        }, 60);
      }
    },

    exit() {
      this.unbindGlobal();
      this.stopBattle();
      if (this.dragMung && this.dragMung.ghost && this.dragMung.ghost.parentNode) this.dragMung.ghost.parentNode.removeChild(this.dragMung.ghost);
      this.dragMung = null;
      this.players = null;
      this.battles = null;
      this.phase = 'lobby';
      this.result = null;
      if (this.dom) this.dom.classList.remove('active');
      SG.UI.closeAll();
    },

    stopBattle() {
      if (this._tickHandle) { clearInterval(this._tickHandle); this._tickHandle = null; }
      this.unbindKeys();
    },

    /* ---------------------------------------------------------------
     * 大厅：对掏专用兑换码
     * --------------------------------------------------------------- */
    redeemLobby() {
      const inp = this.dom.querySelector('#duelCode');
      const msg = this.dom.querySelector('#duelCodeMsg');
      const v = (inp.value || '').replace(/\s/g, '');
      if (v === '对面是我蝶') {
        this.codeResult = '巨量资源已记录：开局后双方烤鸡 / 嘉希禾各 +9999。';
        msg.textContent = this.codeResult;
        msg.className = 'code-msg ok';
        SG.Audio.sfx('magic');
        SG.UI.toast('对面是我蝶 · 资源已记录', '#ffd166', 2);
        try { SG.Store.unlockCode('die'); } catch (e) { /* ignore */ }
      } else if (v === '我是神农666' || v === '我是绿豆666') {
        SG.Store.unlockCode(v === '我是神农666' ? 'shennong' : 'mung');
        this.codeResult = '已记录：对局中使用可解锁隐藏单位。';
        msg.textContent = this.codeResult;
        msg.className = 'code-msg ok';
        SG.Audio.sfx('magic');
      } else {
        this.codeResult = '这个码不对。对掏专用的是「对面是我蝶」。';
        msg.textContent = this.codeResult;
        msg.className = 'code-msg bad';
        SG.Audio.sfx('error');
      }
    },

    /* ---------------------------------------------------------------
     * 开一局本地 2P
     * --------------------------------------------------------------- */
    startLocal() {
      if (!this.dom) this.dom = document.getElementById('scene-duel');
      const royals = this._hasRoyal();
      const sunStart = royals ? 9999 : 300;
      const mungStart = royals ? 9999 : 300;

      this.dom.innerHTML = this.battleHtml(royals);
      this.dom.classList.add('active');
      SG.App.showScreen('duel');
      this.phase = 'playing';
      this.time = 0;
      this.duelTime = this.timeLimit;
      this.result = null;

      const canvasA = this.dom.querySelector('#duelCanvasA');
      const canvasB = this.dom.querySelector('#duelCanvasB');
      const level = { id: 'duel', name: '对掏', title: '对掏', scene: 'gate', seeds: (SG.PLANT_ORDER || []).slice() };

      // P1 神农方（上方，正常视角）
      const battleA = new SG.Battle(canvasA, {
        level,
        mode: 'duel',
        onEnd: () => { /* 对掏不自动结算 */ },
        onEvent: (e) => this.onBattleEvent('rice', e),
      });
      battleA.duelSide = 'rice';
      battleA.duelMirror = false;
      battleA.duelTime = this.duelTime;
      battleA.duelStart({ time: this.timeLimit, sun: sunStart, tea: 1 });
      // 神农方开局铺好前排 3 列
      battleA.duelSeedStart((SG.PLANT_ORDER || []).slice().filter(id => SG.PLANTS[id] && SG.PLANTS[id].atk));

      // P2 绿豆方（下方，镜像视角：僵尸从右向左走，植物视角翻转）
      const battleB = new SG.Battle(canvasB, {
        level,
        mode: 'duel',
        onEnd: () => { /* 对掏不自动结算 */ },
        onEvent: (e) => this.onBattleEvent('mung', e),
      });
      battleB.duelSide = 'mung';
      battleB.duelMirror = true;
      battleB.duelTime = this.duelTime;
      battleB.duelStart({ time: this.timeLimit, sun: mungStart, tea: 1 });
      battleB.cards = [];
      battleB.initCards = () => { /* 绿豆方卡片由 syncCards 管理 */ };

      this.battles = { rice: battleA, mung: battleB };
      this.players = {
        rice: { side: 'rice', name: 'P1 · 神农方', role: '神农', sunName: '烤鸡', sun: battleA.sun, cards: battleA.cards, sel: 0, selRow: 2, paused: false, tea: battleA.tea, canvas: canvasA },
        mung: { side: 'mung', name: 'P2 · 绿豆方', role: '绿豆', sunName: '嘉希禾', sun: battleB.sun, cards: [], sel: 0, selRow: 2, paused: false, tea: battleB.tea, canvas: canvasB },
      };
      this.syncCards('mung');
      this.attachCanvas(battleA, canvasA);
      this.attachCanvas(battleB, canvasB);
      this.refreshPlayers();
      this.bindBattleInput();
      this.bindGlobal();

      if (this._tickHandle) clearInterval(this._tickHandle);
      this._tickHandle = setInterval(() => this.tickClock(), 1000);
      SG.Audio.sfx('horn');
      SG.UI.toast('对掏开始！倒计时 ' + this.timeLimit + ' 秒', '#ffd166', 1.6);
    },

    _hasRoyal() {
      try {
        if (SG.Store.codes && SG.Store.codes.die) return true;
      } catch (e) { /* ignore */ }
      return this.codeResult.indexOf('巨量资源') >= 0;
    },

    battleHtml(royals) {
      const royalTip = royals ? '<em class="royal-tip">巨量资源已生效：双方烤鸡 / 嘉希禾 +9999</em>' : '';
      return `
        <div class="duel-battle">
          <div class="duel-battle-top">
            <span class="duel-battle-title">对掏 · 本地 2P 分屏</span>
            <span class="duel-battle-sub">P1 神农方鼠标种水稻 · P2 绿豆方 WASD/方向键选路选豆，空格/回车出战，也可把绿豆拖到指定列</span>
            ${royalTip}
            <button class="duel-quit" id="duelQuit">退出对局</button>
          </div>
          <div class="duel-arena" id="duelArena">
            <div class="duel-half rice">
              <div class="duel-half-label">P1 · 神农方 · 上方视角</div>
              <canvas id="duelCanvasA" class="duel-canvas"></canvas>
              <div class="duel-half-btns">
                <button class="duel-mini-btn" data-side="rice" data-act="pause">暂停</button>
                <button class="duel-mini-btn danger" data-side="rice" data-act="surrender">投降</button>
              </div>
            </div>
            <div class="duel-half mung">
              <div class="duel-half-label">P2 · 绿豆方 · 下方视角</div>
              <canvas id="duelCanvasB" class="duel-canvas"></canvas>
              <div class="duel-half-btns">
                <button class="duel-mini-btn" data-side="mung" data-act="pause">暂停</button>
                <button class="duel-mini-btn danger" data-side="mung" data-act="surrender">投降</button>
              </div>
              <div class="duel-mung-bar" id="mungBar"></div>
            </div>
          </div>
        </div>
      `;
    },

    /* ---------------------------------------------------------------
     * Canvas 尺寸 / 缩放
     * --------------------------------------------------------------- */
    attachCanvas(battle, canvas) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(320, Math.round((rect.width || 576) * dpr));
      const ch = Math.max(180, Math.round((rect.height || 288) * dpr));
      canvas.width = cw;
      canvas.height = ch;
      battle._dpr = dpr;
      battle.ctx.setTransform(cw / SG.W, 0, 0, ch / SG.H, 0, 0);
      battle.ctx.imageSmoothingEnabled = true;
    },

    resizeCanvases() {
      if (!this.battles) return;
      ['rice', 'mung'].forEach(side => {
        const b = this.battles[side];
        if (!b || !b.canvas) return;
        const rect = b.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = Math.max(320, Math.round(rect.width * dpr));
        const ch = Math.max(180, Math.round(rect.height * dpr));
        if (b.canvas.width !== cw || b.canvas.height !== ch) {
          b.canvas.width = cw;
          b.canvas.height = ch;
        }
        b.ctx.setTransform(cw / SG.W, 0, 0, ch / SG.H, 0, 0);
      });
    },

    /* ---------------------------------------------------------------
     * 主循环
     * --------------------------------------------------------------- */
    update(dt) {
      this.time += dt;
      if (this.phase !== 'playing' || !this.battles) return;
      this.resizeCanvases();
      for (const side of ['rice', 'mung']) {
        const b = this.battles[side];
        const p = this.players[side];
        if (!b || !p) continue;
        b.duelTime = this.duelTime;
        b.paused = p.paused || this.phase !== 'playing';
        b.update(dt);
      }
      this.refreshPlayers();
      if (this.duelTime <= 0) this.finishDuel();
    },

    render(ctx) {
      if (this.phase === 'lobby') { this.drawLobbyBg(ctx); return; }
      if (!this.battles) return;
      this.battles.rice.render();
      this.battles.mung.render();
      this.drawBattleOverlay(ctx);
    },

    drawLobbyBg(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#1b1a26'); g.addColorStop(1, '#0f0e15');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 18; i++) {
        const x = (i * 151 + this.time * 12) % SG.W;
        const y = (i * 97 + this.time * 20) % SG.H;
        ctx.save(); ctx.globalAlpha = .06;
        D.star(ctx, x, y, 5, 4, .4); ctx.fillStyle = '#ffd166'; ctx.fill();
        ctx.restore();
      }
    },

    drawBattleOverlay(ctx) {
      ctx.save();
      const y = SG.H / 2;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, y - 3, SG.W, 6);
      ctx.fillStyle = 'rgba(255,214,120,.35)'; ctx.fillRect(0, y - 1, SG.W, 2);
      ctx.restore();
    },

    /* ---------------------------------------------------------------
     * 时钟
     * --------------------------------------------------------------- */
    tickClock() {
      if (this.phase !== 'playing') return;
      this.duelTime = Math.max(0, this.duelTime - 1);
      if (this.battles) {
        this.battles.rice.duelTime = this.duelTime;
        this.battles.mung.duelTime = this.duelTime;
      }
      if (this.duelTime <= 0) this.finishDuel();
    },

    /* ---------------------------------------------------------------
     * 暂停 / 投降
     * --------------------------------------------------------------- */
    togglePause(side) {
      const p = this.players && this.players[side];
      if (!p || this.phase !== 'playing') return;
      p.paused = !p.paused;
      const b = this.battles[side];
      if (b) b.paused = p.paused;
      SG.Audio.sfx('click');
      SG.UI.toast((p.paused ? p.name + ' 已暂停' : p.name + ' 继续'), '#ffd166', 1.2);
      this.updateHalfButtons();
    },

    surrender(side) {
      const p = this.players && this.players[side];
      if (!p || this.phase !== 'playing') return;
      const other = side === 'rice' ? 'mung' : 'rice';
      this.finishDuel({ surrender: side, winner: other });
    },

    /* ---------------------------------------------------------------
     * 结束与结算
     * --------------------------------------------------------------- */
    finishDuel(opt) {
      if (this.phase !== 'playing') return;
      opt = opt || {};
      this.phase = 'ended';
      if (this._tickHandle) { clearInterval(this._tickHandle); this._tickHandle = null; }
      if (this.players) {
        this.players.rice.paused = true;
        this.players.mung.paused = true;
      }
      if (this.battles) {
        this.battles.rice.paused = true;
        this.battles.mung.paused = true;
      }
      const ra = this.healthScore('rice');
      const rb = this.healthScore('mung');
      const scoreA = this.scoreOf('rice');
      const scoreB = this.scoreOf('mung');
      let winner;
      if (opt.surrender) winner = opt.winner;
      else if (ra !== rb) winner = ra > rb ? 'rice' : 'mung';
      else if (scoreA !== scoreB) winner = scoreA > scoreB ? 'rice' : 'mung';
      else winner = 'draw';

      const res = {
        winner,
        surrender: opt.surrender || null,
        rice: { hp: ra, score: scoreA, kills: this.battles ? this.battles.rice.kills : 0, alive: this.aliveHp('rice') },
        mung: { hp: rb, score: scoreB, kills: this.battles ? this.battles.mung.kills : 0, alive: this.aliveHp('mung') },
        time: this.timeLimit,
      };
      this.result = res;
      SG.Audio.sfx(winner === 'draw' ? 'lose' : 'win');
      this.showResult(res);
    },

    aliveHp(side) {
      const b = this.battles && this.battles[side];
      if (!b) return 0;
      return b.plants.reduce((s, p) => s + (p.dead ? 0 : Math.max(0, p.hp || 0)), 0);
    },
    healthScore(side) { return Math.round(this.aliveHp(side)); },
    scoreOf(side) {
      const b = this.battles && this.battles[side];
      return (b && b.duelScore && b.duelScore[side]) || 0;
    },

    showResult(res) {
      const w = res.winner;
      const title = w === 'draw' ? '平局' : w === 'rice' ? '神农方胜利' : '绿豆方胜利';
      const sub = res.surrender
        ? (res.surrender === 'rice' ? 'P1 神农方投降' : 'P2 绿豆方投降')
        : `限时 ${res.time} 秒结束 · 剩余血量 ${res.rice.hp} : ${res.mung.hp}`;
      SG.UI.modal({
        cls: 'result-modal ' + (w === 'mung' ? 'lose' : 'win'),
        ribbon: '对掏结算',
        icon: w === 'rice' ? '🌾' : w === 'mung' ? '🫛' : '🤝',
        title,
        subtitle: sub,
        html: `
          <div class="result-stats" style="grid-template-columns:1fr 1fr">
            <div class="stat"><span>P1 神农方</span><b>${res.rice.hp}</b><small>剩余血量 · 得分 ${res.rice.score} · 击杀 ${res.rice.kills}</small></div>
            <div class="stat"><span>P2 绿豆方</span><b>${res.mung.hp}</b><small>剩余血量 · 得分 ${res.mung.score} · 击杀 ${res.mung.kills}</small></div>
          </div>
          <div class="result-quote">${w === 'rice' ? '神农：收工，回去加餐。' : w === 'mung' ? '绿豆：下一节课见。' : '泰阁：这局记损耗。'}</div>
        `,
        buttons: [
          { label: '再来一局', cls: 'primary', onClick: () => this.startLocal() },
          { label: '返回大厅', cls: 'ghost', onClick: () => { SG.UI.closeAll(); this.reenterLobby(); } },
          { label: '返回首页', cls: 'ghost', onClick: () => SG.App.go('home') },
        ],
        closable: false,
        width: '560px',
      });
    },

    reenterLobby() {
      this.stopBattle();
      this.phase = 'lobby';
      this.battles = null;
      this.players = null;
      this.result = null;
      this.dom = document.getElementById('scene-duel');
      buildLobby.call(this, this.dom);
      this.dom.querySelector('#duBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      this.dom.querySelector('#duStartLocal').addEventListener('click', () => { SG.Audio.sfx('click'); this.startLocal(); });
      this.dom.querySelector('#duelCodeBtn').addEventListener('click', () => this.redeemLobby());
      this.dom.querySelector('#duelCode').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); this.redeemLobby(); }
      });
      this.dom.classList.add('active');
      SG.App.showScreen('duel');
      SG.Audio.music('tense');
    },

    /* ---------------------------------------------------------------
     * 输入：双方各自一套（统一挂到对局 DOM 上）
     * --------------------------------------------------------------- */
    bindBattleInput() {
      if (!this.dom) return;
      if (!this._domBound) {
        this._domBound = true;
        this._domClick = (e) => {
          const t = e.target.closest && e.target.closest('.duel-mini-btn');
          if (!t) return;
          const side = t.dataset.side, act = t.dataset.act;
          if (act === 'pause') this.togglePause(side);
          else if (act === 'surrender') this.surrender(side);
        };
        this._domMouseDown = (e) => {
          if (this.phase !== 'playing') return;
          const bar = e.target.closest && e.target.closest('#mungBar .duel-mung-card');
          if (bar) { this.startMungDrag(e, parseInt(bar.dataset.idx, 10) || 0); return; }
          const cvs = e.target.closest && e.target.closest('#duelCanvasB');
          if (cvs) {
            const pos = this.pointerOn('mung', e);
            if (!pos) return;
            const wx = this.battles.mung.duelMirror ? (SG.W - pos.x) : pos.x;
            const c = this.battles.mung.cellUnder(wx, pos.y);
            if (c) {
              this.players.mung.selRow = c.row;
              this._mungCellDown = { col: c.col, row: c.row, sx: e.clientX, sy: e.clientY, moved: false };
            }
          }
        };
        this._domMouseMove = (e) => {
          if (this.phase !== 'playing') return;
          if (this.dragMung) { this.moveMungDrag(e); return; }
          if (this._mungCellDown) {
            const d = this._mungCellDown;
            if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) {
              d.moved = true;
              this.startMungDragFromCell({ clientX: d.sx, clientY: d.sy }, d.col, d.row);
            }
            return;
          }
          const b = this.battles && this.battles.rice;
          const p = this.players && this.players.rice;
          if (b && p && !p.paused) this.routePointer('rice', 'move', e);
        };
        this._domMouseUp = (e) => {
          if (this.dragMung) { this.dropMungDrag(e); this._mungCellDown = null; return; }
          if (this._mungCellDown) {
            const d = this._mungCellDown;
            this._mungCellDown = null;
            if (!d.moved) this.mungPlace(this.players.mung.sel, d.col, d.row);
            return;
          }
          if (this.phase !== 'playing') return;
          const p = this.players && this.players.rice;
          if (p && !p.paused) this.routePointer('rice', 'up', e);
        };
        this.dom.addEventListener('click', this._domClick);
        this.dom.addEventListener('mousedown', this._domMouseDown);
        window.addEventListener('mousemove', this._domMouseMove);
        window.addEventListener('mouseup', this._domMouseUp);
        const cvsA = this.dom.querySelector('#duelCanvasA');
        if (cvsA) {
          cvsA.addEventListener('pointerdown', (e) => {
            if (this.phase !== 'playing') return;
            const p = this.players && this.players.rice;
            if (!p || p.paused) return;
            e.preventDefault();
            this.routePointer('rice', 'down', e);
          });
          cvsA.addEventListener('contextmenu', (e) => e.preventDefault());
        }
      } else {
        // 重建 DOM 后重新挂到新的对局节点
        if (this._domClick) this.dom.addEventListener('click', this._domClick);
        if (this._domMouseDown) this.dom.addEventListener('mousedown', this._domMouseDown);
        const cvsA = this.dom.querySelector('#duelCanvasA');
        if (cvsA) {
          cvsA.addEventListener('pointerdown', (e) => {
            if (this.phase !== 'playing') return;
            const p = this.players && this.players.rice;
            if (!p || p.paused) return;
            e.preventDefault();
            this.routePointer('rice', 'down', e);
          });
          cvsA.addEventListener('contextmenu', (e) => e.preventDefault());
        }
      }
      this.updateHalfButtons();
    },

    pointerOn(side, e) {
      const b = this.battles && this.battles[side];
      const p = this.players && this.players[side];
      if (!b || !p) return null;
      const canvas = p.canvas || b.canvas;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      return {
        x: (e.clientX - r.left) / r.width * SG.W,
        y: (e.clientY - r.top) / r.height * SG.H,
      };
    },

    /** 把指针事件路由到神农方 Battle，坐标按上方 canvas 换算 */
    routePointer(side, kind, e) {
      const b = this.battles && this.battles[side];
      const p = this.players && this.players[side];
      if (!b || !p) return;
      const pos = this.pointerOn(side, e);
      if (!pos) return;
      const fake = { clientX: e.clientX, clientY: e.clientY, target: b.canvas, preventDefault() { } };
      const origPos = b.pointerPos;
      b.pointerPos = () => pos;
      try {
        if (kind === 'down') { b.onPointerDown(fake); }
        else if (kind === 'move') { b.onPointerMove(fake); }
        else if (kind === 'up') { b.onPointerUp(fake); }
      } finally {
        b.pointerPos = origPos;
      }
    },

    /* P1 神农方：兼容旧入口 */
    onPointerDown(e) { this.routePointer('rice', 'down', e); },
    onPointerMove(e) { this.routePointer('rice', 'move', e); },
    onPointerUp(e) { this.routePointer('rice', 'up', e); },

    /* ---------------------------------------------------------------
     * P2 绿豆方：拖动绿豆到指定列
     * --------------------------------------------------------------- */
    startMungDrag(e, cardIdx) {
      const p = this.players && this.players.mung;
      if (!p || p.paused || this.phase !== 'playing') return;
      const card = p.cards[cardIdx];
      if (!card) return;
      this.dragMung = {
        from: 'bar', cardIdx, card, side: 'mung',
        startX: e.clientX, startY: e.clientY, moved: false,
        col: null, row: p.selRow == null ? 2 : p.selRow, ghost: null,
      };
      this.makeMungGhost(e);
      if (e.preventDefault) e.preventDefault();
    },

    startMungDragFromCell(e, col, row) {
      const p = this.players && this.players.mung;
      if (!p || p.paused || this.phase !== 'playing') return;
      const card = p.cards[p.sel] || p.cards[0];
      if (!card) return;
      this.dragMung = {
        from: 'cell', cardIdx: p.sel, card, side: 'mung',
        startX: e.clientX, startY: e.clientY, moved: false,
        col, row, ghost: null,
      };
      this.makeMungGhost(e);
    },

    makeMungGhost(e) {
      if (this.dragMung && !this.dragMung.ghost) {
        const ghost = document.createElement('div');
        ghost.className = 'duel-mung-ghost';
        ghost.textContent = this.dragMung.card.special ? '绿豆神' : (this.dragMung.card.def.short || this.dragMung.card.def.name || '绿豆');
        document.body.appendChild(ghost);
        this.dragMung.ghost = ghost;
      }
      if (this.dragMung && this.dragMung.ghost && e) {
        this.dragMung.ghost.style.left = (e.clientX + 12) + 'px';
        this.dragMung.ghost.style.top = (e.clientY - 18) + 'px';
      }
    },

    moveMungDrag(e) {
      const d = this.dragMung;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) d.moved = true;
      if (d.ghost) {
        d.ghost.style.left = (e.clientX + 12) + 'px';
        d.ghost.style.top = (e.clientY - 18) + 'px';
      }
      const c = this.mungDropCell(e);
      d.col = c ? c.col : null;
      d.row = c ? c.row : d.row;
    },

    mungDropCell(e) {
      const b = this.battles && this.battles.mung;
      const p = this.players && this.players.mung;
      if (!b || !p) return null;
      const canvas = p.canvas || b.canvas;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) return null;
      const pos = this.pointerOn('mung', e);
      if (!pos) return null;
      const wx = b.duelMirror ? (SG.W - pos.x) : pos.x;
      return b.cellUnder(wx, pos.y);
    },

    dropMungDrag(e) {
      const d = this.dragMung;
      if (!d) return;
      this.dragMung = null;
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (!d.moved) {
        // 点击卡片 = 选中该豆种
        if (d.from === 'bar') {
          const p = this.players && this.players.mung;
          if (p) { p.sel = U.clamp(d.cardIdx, 0, Math.max(0, p.cards.length - 1)); this.markMungBar(); SG.Audio.sfx('click'); }
        }
        return;
      }
      const c = this.mungDropCell(e);
      if (!c) { SG.UI.toast('把绿豆拖到 P2 战场上的格子', '#ffd166', 1.2); return; }
      this.mungPlace(d.cardIdx, c.col, c.row);
    },

    /* ---------------------------------------------------------------
     * 绿豆方操作：选豆、选路、出战
     * --------------------------------------------------------------- */
    mungPlace(cardIdx, col, row) {
      const b = this.battles && this.battles.mung;
      const p = this.players && this.players.mung;
      if (!b || !p || p.paused || this.phase !== 'playing') return;
      const card = p.cards[cardIdx];
      if (!card) return;
      if (card.cd > 0) { SG.Audio.sfx('error'); SG.UI.toast('该豆种冷却中', '#ff9b9b', 1); return; }
      if (card.cost > p.sun) { SG.Audio.sfx('error'); SG.UI.toast('嘉希禾不够', '#ff9b9b', 1); return; }
      if (card.special) {
        applyActionLocal(this, { side: 'mung', type: 'place_zombie', payload: { col, row, id: card.id } });
        SG.Audio.sfx('bossRoar');
        return;
      }
      const ok = applyActionLocal(this, { side: 'mung', type: 'place_zombie', payload: { col, row, id: card.id } });
      if (!ok) return;
      SG.Audio.sfx(card.def && card.def.tier >= 4 ? 'bossRoar' : 'whistle');
    },

    mungCycleCard(dir) {
      const p = this.players && this.players.mung;
      if (!p || !p.cards.length) return;
      p.sel = (p.sel + (dir > 0 ? 1 : -1) + p.cards.length) % p.cards.length;
      SG.Audio.sfx('click');
      this.markMungBar();
    },

    mungCycleRow(dir) {
      const p = this.players && this.players.mung;
      if (!p) return;
      p.selRow = U.clamp((p.selRow == null ? 2 : p.selRow) + (dir > 0 ? 1 : -1), 0, G.rows - 1);
      SG.Audio.sfx('click');
      this.markMungBar();
    },

    mungDeploy() {
      const p = this.players && this.players.mung;
      if (!p || p.paused) return;
      const row = p.selRow == null ? 2 : p.selRow;
      setRowHighlight(this.battles && this.battles.mung, row);
      this.mungPlace(p.sel, G.cols - 1, row);
    },

    /* ---------------------------------------------------------------
     * 全局绑定：窗口键盘 / 鼠标移动与抬起 / resize
     * --------------------------------------------------------------- */
    bindGlobal() {
      if (!this._globalBound) {
        this._globalBound = true;
        this._onResize = () => this.resizeCanvases();
        window.addEventListener('resize', this._onResize);
        this._onKeyDown = (e) => this.handleKeyDown(e);
        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keydown', (e) => this.handleKeyDown(e), true);
      }
    },

    unbindGlobal() {
      this.unbindKeys();
      if (this._onResize) { window.removeEventListener('resize', this._onResize); this._onResize = null; }
      if (this._onKeyDown) { window.removeEventListener('keydown', this._onKeyDown); this._onKeyDown = null; }
      if (this._onKeyDownCapture) { window.removeEventListener('keydown', this._onKeyDownCapture, true); this._onKeyDownCapture = null; }
      if (this._domClick && this.dom) { try { this.dom.removeEventListener('click', this._domClick); } catch (e) { /* ignore */ } }
      if (this._domMouseDown && this.dom) { try { this.dom.removeEventListener('mousedown', this._domMouseDown); } catch (e) { /* ignore */ } }
      if (this._domMouseMove) { window.removeEventListener('mousemove', this._domMouseMove); }
      if (this._domMouseUp) { window.removeEventListener('mouseup', this._domMouseUp); }
      this._domClick = null; this._domMouseDown = null; this._domMouseMove = null; this._domMouseUp = null;
      this._domBound = false;
      this._globalBound = false;
    },

    handleKeyDown(e) {
      if (e.key !== 'Escape' || this.phase !== 'playing') return;
      // 对掏对局中 Esc 交给暂停，不让 main.js 直接退回首页
      e.preventDefault();
      e.stopPropagation();
      this.togglePause('mung');
    },

    unbindKeys() {
      if (this._onKeyDown) { window.removeEventListener('keydown', this._onKeyDown); this._onKeyDown = null; }
      if (this._onKeyDownCapture) { window.removeEventListener('keydown', this._onKeyDownCapture, true); this._onKeyDownCapture = null; }
    },

    /* ---------------------------------------------------------------
     * 事件 / 卡片同步
     * --------------------------------------------------------------- */
    onBattleEvent(side, e) {
      if (!e) return;
      if (e.type === 'pause') this.togglePause(side);
      else if (e.type === 'openCode') this.openCode(side);
      else if (e.type === 'mechanic') { /* 对掏无机制弹窗 */ }
    },

    openCode(side) {
      const b = this.battles && this.battles[side];
      if (!b) return;
      SG.UI.modal({
        title: '兑换码 · ' + (side === 'rice' ? '神农方' : '绿豆方'),
        subtitle: '对掏专用：对面是我蝶（双方巨量资源）',
        html: `
          <div class="code-box">
            <input id="codeInputDuel" class="code-input" placeholder="输入兑换码…" maxlength="24" autocomplete="off">
            <div class="code-msg" id="codeMsgDuel"></div>
          </div>
        `,
        buttons: [
          { label: '兑换', cls: 'primary', close: false, onClick: () => {
            const inp = document.getElementById('codeInputDuel');
            const msg = document.getElementById('codeMsgDuel');
            const v = (inp.value || '').replace(/\s/g, '');
            if (v === '对面是我蝶') {
              this.grantRoyals();
              msg.textContent = '巨量资源已到账：双方烤鸡 / 嘉希禾 +9999';
              msg.className = 'code-msg ok';
              SG.Audio.sfx('magic');
            } else {
              const r = b.redeemCode(inp.value);
              msg.textContent = r.msg;
              msg.className = 'code-msg ' + (r.ok ? 'ok' : 'bad');
              SG.Audio.sfx(r.ok ? 'magic' : 'error');
            }
          } },
          { label: '关闭', cls: 'ghost', onClick: () => { SG.UI.closeAll(); if (this.phase === 'playing' && b && b.state === 'playing') b.paused = (this.players[side].paused || false); } },
        ],
        width: '460px',
      });
      setTimeout(() => { const i = document.getElementById('codeInputDuel'); if (i) i.focus(); }, 120);
    },

    grantRoyals() {
      if (!this.players || !this.battles) return;
      try { SG.Store.unlockCode('die'); } catch (e) { /* ignore */ }
      ['rice', 'mung'].forEach(side => {
        this.players[side].sun += 9999;
        this.battles[side].sun += 9999;
        this.players[side].tea = Math.max(this.players[side].tea || 0, 3);
        this.battles[side].tea = Math.max(this.battles[side].tea || 0, 3);
      });
      SG.UI.toast('对面是我蝶 · 双方巨量资源到账', '#ffd166', 1.8);
      this.refreshPlayers();
    },

    syncCards(side) {
      if (side !== 'mung') return;
      const b = this.battles.mung;
      const p = this.players.mung;
      const ids = (SG.ZOMBIE_ORDER || []).filter(id => {
        const z = SG.ZOMBIES[id];
        if (!z) return false;
        if (z.hidden) return false;
        if (z.special === 'egg' || z.special === 'dj') return false;
        if (z.boss) return false;
        return true;
      }).slice(0, 9);
      p.cards = ids.map(id => {
        const def = SG.ZOMBIES[id];
        return {
          id, def,
          cd: 0, cdMax: 4 + (def.tier || 1),
          cost: 50 + (def.hp || 100) * .08,
          zombie: true,
        };
      });
      // 兑换码解锁：隐藏僵尸绿豆神（仅一次）
      if (SG.Store && SG.Store.codes && SG.Store.codes.mung) {
        p.cards.push({ id: 'mung_god', def: SG.ZOMBIES.mung_god, cd: 0, cdMax: 0, cost: 0, special: true, zombie: true });
      }
      // 神农方隐藏植物
      if (SG.Store && SG.Store.codes && SG.Store.codes.shennong) {
        if (!b.cards.find(c => c.id === 'warrior_rice')) {
          b.cards.push({ id: 'warrior_rice', def: SG.PLANTS.warrior_rice, cd: 0, cdMax: SG.PLANTS.warrior_rice.cd, cost: SG.PLANTS.warrior_rice.cost });
        }
      }
      // 隐藏单位同步进各自 Battle.cards，便于 HUD/存档逻辑一致
      if (SG.Store && SG.Store.codes && SG.Store.codes.mung) {
        if (!b.cards.find(c => c.id === '__mung_god')) {
          b.cards.push({ id: '__mung_god', def: SG.ZOMBIES.mung_god, cd: 0, cdMax: 0, special: true, cost: 0 });
        }
      }
    },

    refreshPlayers() {
      if (!this.players || !this.battles) return;
      // 每帧刷新读数是单向覆盖：绿豆方扣费写的是 players.*，这里同步回 Battle，保证两边一致
      this.players.rice.sun = Math.floor(this.battles.rice.sun);
      this.players.mung.sun = Math.floor(this.battles.mung.sun);
      this.players.rice.tea = this.battles.rice.tea;
      this.players.mung.tea = this.battles.mung.tea;
      this.players.rice.cards = this.battles.rice.cards;
      this.markMungBar();
    },

    updateHalfButtons() {
      if (!this.dom) return;
      this.dom.querySelectorAll('.duel-mini-btn').forEach(btn => {
        const side = btn.dataset.side;
        const p = this.players && this.players[side];
        if (!p) return;
        if (btn.dataset.act === 'pause') btn.textContent = p.paused ? '继续' : '暂停';
      });
    },

    markMungBar() {
      if (!this.dom) return;
      const bar = this.dom.querySelector('#mungBar');
      const p = this.players && this.players.mung;
      const b = this.battles && this.battles.mung;
      if (!bar || !p) return;
      const selRow = p.selRow == null ? 2 : p.selRow;
      bar.innerHTML = p.cards.map((c, i) => {
        const name = c.special ? '绿豆神' : (c.def.short || c.def.name);
        const cd = c.cd > 0 ? `<span class="mb-cd">${Math.ceil(c.cd)}</span>` : '';
        const afford = c.cost <= p.sun;
        return `<div class="duel-mung-card${i === p.sel ? ' on' : ''}${afford ? '' : ' poor'}${c.cd > 0 ? ' cd' : ''}" data-idx="${i}" title="${name} · ${Math.round(c.cost)} 嘉希禾">
          <span class="mb-idx">${i + 1}</span>
          <span class="mb-name">${name}</span>
          <span class="mb-cost">${Math.round(c.cost)}</span>
          ${cd}
        </div>`;
      }).join('') + `<div class="duel-mung-row">当前路线：第 ${selRow + 1} 行 · 空格/回车出战 · W/S 选路</div>`;
    },

    /* ---------------------------------------------------------------
     * 统一动作协议（本地立即落地；联机时供上层序列化）
     * --------------------------------------------------------------- */
    applyAction(action) {
      if (!action || !this.battles) return false;
      const side = action.side;
      const b = this.battles[side];
      if (!b) return false;
      const pl = action.payload || {};
      switch (action.type) {
        case 'place_plant':
          if (side === 'rice') return !!b.placePlant(pl.id, pl.col, pl.row);
          return false;
        case 'place_zombie':
          if (side === 'mung') return applyMungPlace(this, pl);
          return false;
        case 'use_tea':
          if (side === 'rice') return b.duelCastTea(pl.col, pl.row);
          return false;
        case 'surrender':
          this.surrender(side);
          return true;
        case 'pause':
          this.togglePause(side);
          return true;
      }
      return false;
    },

    /* ---------------------------------------------------------------
     * 兼容旧接口
     * --------------------------------------------------------------- */
    onPointerDown(e) { this.routePointer('rice', 'down', e); },
    onPointerMove(e) { this.routePointer('rice', 'move', e); },
    onPointerUp(e) { this.routePointer('rice', 'up', e); },
  };

  /* =========================================================================
   * 辅助：统一走 applyActionFor 的本地落地
   * ========================================================================= */
  function setRowHighlight(b, row) {
    if (!b) return;
    b.hoverCell = { col: 8, row };
  }

  /** 绿豆方出牌：扣嘉希禾、进冷却、调用绿豆方 Battle.duelSummon */
  function applyMungPlace(session, pl) {
    const b = session.battles && session.battles.mung;
    const p = session.players && session.players.mung;
    if (!b || !p) return false;
    const card = p.cards.find(c => c.id === pl.id);
    if (!card) return false;
    if (card.cd > 0) { SG.Audio.sfx('error'); SG.UI.toast('该豆种冷却中', '#ff9b9b', 1); return false; }
    if (card.cost > p.sun) { SG.Audio.sfx('error'); SG.UI.toast('嘉希禾不够', '#ff9b9b', 1); return false; }
    // 先扣资源（写回 Battle 与玩家两侧）
    p.sun = Math.max(0, p.sun - card.cost);
    b.sun = p.sun;
    card.cd = card.cdMax || 5;
    if (card.special) {
      const z = b.duelSummon(card.id === 'mung_god' ? 'mung_god' : card.id, pl.row, pl.col);
      if (!z) { p.sun += card.cost; b.sun = p.sun; card.cd = 0; return false; }
      p.cards = p.cards.filter(c => c !== card);
      p.sel = Math.min(p.sel, Math.max(0, p.cards.length - 1));
      return true;
    }
    const z = b.duelSummon(card.id, pl.row, pl.col);
    if (!z) { p.sun += card.cost; b.sun = p.sun; card.cd = 0; return false; }
    return true;
  }

  function applyActionLocal(session, action) {
    return session.applyAction(action);
  }

  // 暴露给测试的辅助
  SG.Scenes.duel = Duel;
  Duel._resetRow = setRowHighlight;
})(window.SG);
