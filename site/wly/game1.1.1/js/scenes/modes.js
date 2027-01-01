/* =========================================================================
 * 神农大战绿豆 · 更多模式（挑战 / 礼盒 / 2P 对掏入口）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  const Modes = {
    name: 'modes',
    time: 0,
    enter() {
      this.time = 0;
      const dom = document.getElementById('scene-modes');
      const bestCh = SG.Store.top('challenge', 1)[0];
      const bestEn = SG.Store.top('entertainment', 1)[0];
      dom.innerHTML = `
        <div class="sub-wrap modes-wrap">
          <header class="screen-head">
            <button class="back-btn" id="mdBack">‹ 返回首页</button>
            <div class="head-titles">
              <h1>更多模式</h1>
              <p>除了剧情与无尽，福中还有别的乐子。</p>
            </div>
          </header>
          <div class="mode-grid">
            <button class="mode-card mode-challenge" data-go="challenge">
              <div class="mode-ico">👑</div>
              <div class="mode-name">挑战模式</div>
              <div class="mode-desc">车车菌 · 神威大绿豆 · 黄豆 · 秧歌S豆<br>还有杰合鸟、绿豆博士的复刻挑战。<br>大 Boss 只会出现在这里。</div>
              <div class="mode-meta">挑战榜 · 首个王者：${U.esc(bestCh ? bestCh.name : '王打')} · ${U.timeStr(bestCh ? bestCh.time : 86400)}</div>
              <span class="mode-arrow">进入 →</span>
            </button>
            <button class="mode-card mode-gift1" data-en="gift_random">
              <div class="mode-ico">🎁</div>
              <div class="mode-name">随机礼盒模式</div>
              <div class="mode-desc">携带 10 个惊喜礼盒出发。<br>种下礼盒随机变成一种水稻（隐藏除外）。<br>一关接一关，看你能闯几关。</div>
              <div class="mode-meta">娱乐榜 · 最高闯关：${bestEn ? bestEn.stages : 0} 关</div>
              <span class="mode-arrow">进入 →</span>
            </button>
            <button class="mode-card mode-gift2" data-en="gift_prank">
              <div class="mode-ico">📦</div>
              <div class="mode-name">恶搞礼盒模式</div>
              <div class="mode-desc">10 个恶搞礼盒，随机品种 + 随机朝向，<br>1% 概率开出寂寞。<br>冷却很快，血压也很快。</div>
              <div class="mode-meta">娱乐榜 · 单独记录</div>
              <span class="mode-arrow">进入 →</span>
            </button>
            <button class="mode-card mode-duel" data-go="duel">
              <div class="mode-ico">⚔️</div>
              <div class="mode-name">2P 同屏对掏</div>
              <div class="mode-desc">P1 神农（鼠标）对阵 P2 绿豆（键盘 A/D/W/S + 空格）。<br>双方各有基地血量，击杀与突破都能削血。<br>限时结束，剩余血量高者胜。</div>
              <div class="mode-meta">本地双人 · 同一个屏幕 · 同一个键盘</div>
              <span class="mode-arrow">进入 →</span>
            </button>
          </div>
          <div class="modes-foot">
            <span>提示：种子与三榜都在首页右上 / 完整排行榜里。</span>
            <button class="link-btn" id="mdBoard">查看排行榜</button>
            <button class="link-btn" id="mdNotice">更新公告</button>
          </div>
        </div>`;
      dom.classList.add('active');
      this.dom = dom;
      dom.querySelector('#mdBack').addEventListener('click', () => SG.App.go('home'));
      dom.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go(b.dataset.go); }));
      dom.querySelectorAll('[data-en]').forEach(b => b.addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('entertainment', { mode: b.dataset.en }); }));
      dom.querySelector('#mdBoard').addEventListener('click', () => SG.UI.openBoard('challenge'));
      dom.querySelector('#mdNotice').addEventListener('click', () => SG.UI.openAnnouncements());
      SG.App.showScreen('modes');
      SG.Audio.music('tense');
    },
    exit() { if (this.dom) this.dom.classList.remove('active'); },
    update(dt) { this.time += dt; },
    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#1c2330'); g.addColorStop(1, '#0f151c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 30; i++) {
        const x = (i * 173 + this.time * 14 * (i % 2 ? 1 : -1)) % SG.W;
        const y = (i * 97 + this.time * 22) % SG.H;
        ctx.save(); ctx.globalAlpha = .08 + .04 * Math.sin(this.time + i);
        D.grain(ctx, x < 0 ? x + SG.W : x, y, 3, 7, this.time + i, '#ffe08a', null);
        ctx.restore();
      }
    },
  };

  SG.Scenes.modes = Modes;
})(window.SG);
