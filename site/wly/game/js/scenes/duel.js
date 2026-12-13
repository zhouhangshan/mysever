/* =========================================================================
 * 神农大战绿豆 · 对掏模式（UI 占位 + 接口预留）
 * 说明：本页只做占位与接口声明，具体联机/分屏对战在后续版本实现。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  /* ------------------------------------------------------------------
   * 预留接口：后续实现时只需替换这里的空实现
   * ------------------------------------------------------------------ */
  SG.DuelAPI = {
    version: '0.1-draft',
    /** 本地 2P 分屏 */
    async createLocalSession(opts) { throw new Error('DuelAPI.createLocalSession 尚未实现'); },
    /** P2P（WebRTC DataChannel） */
    async createP2PSession(opts) { throw new Error('DuelAPI.createP2PSession 尚未实现'); },
    /** 局域网（同一 WiFi 下通过房间码直连） */
    async joinLanSession(roomCode) { throw new Error('DuelAPI.joinLanSession 尚未实现'); },
    /** 服务器联机 */
    async joinServerSession(url, roomId) { throw new Error('DuelAPI.joinServerSession 尚未实现'); },
    /** 统一动作协议（神农方/绿豆方都用这个格式） */
    actionSchema: {
      t: 'timestamp(ms)',
      side: '"rice" | "mung"',
      type: '"place_plant" | "place_zombie" | "use_tea" | "surrender" | "pause"',
      payload: '{ col?: number, row?: number, id?: string }',
    },
  };

  const Duel = {
    name: 'duel',
    time: 0,
    dom: null,
    codeResult: '',

    enter() {
      this.time = 0;
      this.codeResult = '';
      this.build();
      SG.Audio.music('tense');
      SG.App.showScreen('duel');
    },
    exit() { },

    build() {
      const dom = document.getElementById('scene-duel');
      dom.innerHTML = `
        <div class="duel-wrap">
          <header class="screen-head">
            <button class="back-btn" id="duBack">‹ 返回</button>
            <div class="head-titles">
              <h1>对掏模式 <em class="wip-tag">施工中</em></h1>
              <p>2P 本地分屏优先实现；P2P / 局域网 / 服务器联机接口已预留。</p>
            </div>
            <div class="head-progress"><b>v${SG.DuelAPI.version}</b><span>接口版本</span></div>
          </header>

          <div class="duel-body">
            <div class="duel-modes">
              <button class="duel-mode recommended" disabled>
                <div class="dm-icon">🖥️</div>
                <div class="dm-name">本地 2P 分屏</div>
                <div class="dm-desc">上下分屏：绿豆方 W/S 选路、A/D 选豆；神农方 1-9 选卡、方向键放位</div>
                <em class="dm-state">开发中</em>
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
                <h3>规则草案</h3>
                <ul>
                  <li>双方各选最多 9 种出战单位。</li>
                  <li>神农方消耗「烤鸡」，绿豆方消耗「嘉希禾」。</li>
                  <li>胜负：限时结束时剩余血量高者胜 / 目标分数先到者胜。</li>
                  <li>鼠标通用，双方均有暂停 / 投降按钮。</li>
                </ul>
              </div>
              <div class="duel-code">
                <h3>对掏专用兑换码</h3>
                <div class="code-inline">
                  <input id="duelCode" placeholder="输入兑换码…" maxlength="20">
                  <button class="ui-btn primary" id="duelCodeBtn">兑换</button>
                </div>
                <div class="code-msg" id="duelCodeMsg">${this.codeResult}</div>
                <div class="duel-ip">接口预留：SG.DuelAPI.createLocalSession / createP2PSession / joinLanSession</div>
              </div>
            </div>
          </div>

          <div class="duel-preview">
            <div class="preview-title">分屏布局示意</div>
            <div class="preview-split">
              <div class="preview-half rice">
                <span class="pv-label">P1 · 神农方</span>
                <span class="pv-keys">1-9 选卡 · 方向键放位</span>
              </div>
              <div class="preview-half mung">
                <span class="pv-label">P2 · 绿豆方</span>
                <span class="pv-keys">W/S 选路 · A/D 选豆</span>
              </div>
            </div>
          </div>
        </div>
      `;
      dom.querySelector('#duBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      dom.querySelector('#duelCodeBtn').addEventListener('click', () => this.redeem());
      dom.querySelector('#duelCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.redeem(); });
      dom.classList.add('active');
      this.dom = dom;
    },

    redeem() {
      const inp = this.dom.querySelector('#duelCode');
      const msg = this.dom.querySelector('#duelCodeMsg');
      const v = (inp.value || '').replace(/\s/g, '');
      if (v === '对面是我蝶') {
        msg.textContent = '巨量资源已到账（模拟）：烤鸡 +9999、嘉希禾 +9999。正式对掏模式开放后生效。';
        msg.className = 'code-msg ok';
        SG.Audio.sfx('magic');
        SG.UI.toast('对面是我蝶 · 资源到账', '#ffd166', 2);
      } else if (v === '我是神农666' || v === '我是绿豆666') {
        SG.Store.unlockCode(v === '我是神农666' ? 'shennong' : 'mung');
        msg.textContent = '已记录。该兑换码在剧情/无尽局内可直接使用。';
        msg.className = 'code-msg ok';
        SG.Audio.sfx('magic');
      } else {
        msg.textContent = '这个码不对。对掏专用的是「对面是我蝶」。';
        msg.className = 'code-msg bad';
        SG.Audio.sfx('error');
      }
    },

    update(dt) { this.time += dt; },

    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#1b1a26'); g.addColorStop(1, '#0f0e15');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      // 分屏暗示
      ctx.save();
      ctx.globalAlpha = .1;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(SG.W, 360); ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 18; i++) {
        const x = (i * 151 + this.time * 12) % SG.W;
        const y = (i * 97 + this.time * 20) % SG.H;
        ctx.save(); ctx.globalAlpha = .05;
        D.star(ctx, x, y, 5, 4, .4); ctx.fillStyle = '#ffd166'; ctx.fill();
        ctx.restore();
      }
    },
  };

  SG.Scenes.duel = Duel;
})(window.SG);
