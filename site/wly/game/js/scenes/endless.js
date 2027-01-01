/* =========================================================================
 * 神农大战绿豆 · 无尽模式选卡
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  const Endless = {
    name: 'endless',
    time: 0,
    picked: [],
    MAX: 10,

    enter() {
      this.time = 0;
      this.picked = [];
      this.owned = (SG.Store && SG.Store.getOwnedIds) ? SG.Store.getOwnedIds() : SG.PLANT_ORDER.slice();
      this.build();
      SG.Audio.music('tense');
      SG.App.showScreen('endless');
      // 开发用：?screen=endless&start=1 直接开一局
      try {
        if (new URLSearchParams(location.search).get('start') === '1') {
          this.picked = this.owned.slice(0, 10);
          this.refresh();
          this.start();
        }
      } catch (e) { /* ignore */ }
    },
    exit() { },

    build() {
      const dom = document.getElementById('scene-endless');
      const rec = SG.Store.getRecord();
      dom.innerHTML = `
        <div class="endless-wrap">
          <header class="screen-head">
            <button class="back-btn" id="enBack">‹ 返回</button>
            <div class="head-titles">
              <h1>无尽模式</h1>
              <p>福中不会放学。每 5000 分随机更换特殊机制与背景，每 10000 分随机出现 Boss；分数越高敌人越强。</p>
            </div>
            <div class="head-progress"><b>${rec.score}</b><span>最高分 · ${rec.name}</span></div>
          </header>
          <div class="endless-body">
            <div class="pick-head">
              <h3>选择出战水稻 <span>最多 ${this.MAX} 种 · 已选 <b id="pickCount">0</b></span></h3>
              <div class="pick-tip">提示：先选便宜的产烤鸡水稻，再配输出。全选输出你会死得很快。未拥有的水稻请到「水稻商店」兑换 / 诱导。</div>
            </div>
            <div class="pick-grid" id="pickGrid">
              ${(this.owned || []).map(id => {
                const p = SG.PLANTS[id];
                return `<button class="pick-card" data-id="${id}">
                  <div class="pick-thumb"><canvas width="160" height="160" data-id="${id}"></canvas></div>
                  <div class="pick-name">${p.name}</div>
                  <div class="pick-cost">🦃 ${p.cost} <span class="pick-quality" style="color:${SG.qualityOf(p.quality).color}">${SG.qualityOf(p.quality).name}</span></div>
                  <em class="pick-order"></em>
                </button>`;
              }).join('')}
            </div>
            <div class="pick-foot">
              <div class="pick-summary" id="pickSummary">还没选水稻。神农说：这样也好，输得快。</div>
              <button class="ui-btn primary big" id="endlessStart" disabled>开始无尽</button>
            </div>
          </div>
        </div>
      `;
      dom.querySelector('#enBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      dom.querySelectorAll('canvas').forEach(cv => {
        const ctx = cv.getContext('2d');
        const g = ctx.createRadialGradient(80, 60, 6, 80, 90, 90);
        g.addColorStop(0, '#eaffd9'); g.addColorStop(1, '#9fd06a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 160, 160);
        ctx.save();
        ctx.translate(80, 140);
        ctx.scale(1.2, 1.2);
        SG.Art.drawPlant(ctx, cv.dataset.id, 0, 0, 1.2, {});
        ctx.restore();
      });
      dom.querySelectorAll('.pick-card').forEach(card => {
        card.addEventListener('click', () => this.toggle(card.dataset.id));
      });
      dom.querySelector('#endlessStart').addEventListener('click', () => this.start());
      dom.classList.add('active');
      this.dom = dom;
      this.refresh();
    },

    toggle(id) {
      SG.Audio.init();
      const i = this.picked.indexOf(id);
      if (i >= 0) { this.picked.splice(i, 1); SG.Audio.sfx('click'); }
      else {
        if (this.picked.length >= this.MAX) { SG.UI.toast('最多选 ' + this.MAX + ' 种', '#ffd166', 1.2); SG.Audio.sfx('error'); return; }
        this.picked.push(id); SG.Audio.sfx('pop');
      }
      this.refresh();
    },

    refresh() {
      const dom = this.dom;
      if (!dom) return;
      dom.querySelectorAll('.pick-card').forEach(card => {
        const id = card.dataset.id;
        const idx = this.picked.indexOf(id);
        card.classList.toggle('on', idx >= 0);
        const order = card.querySelector('.pick-order');
        order.textContent = idx >= 0 ? (idx + 1) : '';
      });
      const c = dom.querySelector('#pickCount');
      if (c) c.textContent = this.picked.length;
      const btn = dom.querySelector('#endlessStart');
      if (btn) btn.disabled = this.picked.length === 0;
      const sum = dom.querySelector('#pickSummary');
      if (sum) {
        if (!this.picked.length) sum.textContent = '还没选水稻。神农说：这样也好，输得快。';
        else {
          const names = this.picked.map(id => SG.PLANTS[id].name).join(' · ');
          const avg = Math.round(this.picked.reduce((a, id) => a + SG.PLANTS[id].cost, 0) / this.picked.length);
          sum.innerHTML = `已选：<b>${names}</b>　平均造价 ${avg} 烤鸡`;
        }
      }
    },

    start() {
      if (!this.picked.length) return;
      SG.Audio.sfx('horn');
      const level = SG.Levels.makeEndless(this.picked.slice());
      SG.App.go('battle', { level, mode: 'endless', skipStory: true });
    },

    update(dt) { this.time += dt; },

    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#20180f'); g.addColorStop(1, '#120d08');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      // 无限符号
      ctx.save();
      ctx.translate(640, 360);
      ctx.globalAlpha = .06;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.ellipse(-110, 0, 120, 70, 0, 0, 7);
      ctx.ellipse(110, 0, 120, 70, 0, 0, 7);
      ctx.stroke();
      ctx.restore();
    },
  };

  SG.Scenes.endless = Endless;
})(window.SG);
