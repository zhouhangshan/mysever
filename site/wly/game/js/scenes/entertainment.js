/* =========================================================================
 * 神农大战绿豆 · 娱乐模式（随机 / 恶搞礼盒闯关）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  SG.Scenes.entertainment = {
    name: 'entertainment',
    time: 0,
    mode: 'gift_random',
    enter(opts) {
      this.time = 0;
      this.mode = (opts && opts.mode === 'gift_prank') ? 'gift_prank' : 'gift_random';
      this.build();
      SG.App.showScreen('entertainment');
      SG.Audio.music('tense');
    },
    exit() { if (this.dom) this.dom.classList.remove('active'); },
    update(dt) { this.time += dt; },
    build() {
      const dom = document.getElementById('scene-entertainment');
      const modes = SG.ENTERTAINMENT || [];
      const cur = modes.find(m => m.giftMode === this.mode) || modes[0];
      const board = SG.Store.top('entertainment', 5);
      this.dom = dom;
      dom.innerHTML = `
        <div class="sub-wrap entertainment-wrap">
          <header class="screen-head">
            <button class="back-btn" id="en2Back">‹ 返回更多模式</button>
            <div class="head-titles">
              <h1>娱乐模式</h1>
              <p>只有礼盒的塔防。随机开出一切，看看你的运气和血压谁先顶不住。</p>
            </div>
            <button class="back-btn" id="en2Board">娱乐榜 ›</button>
          </header>
          <div class="ent-body">
            <div class="ent-left">
              <div class="board-tabs">
                ${modes.map(m => `<button class="board-tab ${m.giftMode === this.mode ? 'on' : ''}" data-m="${m.giftMode}">${e(m.name)}</button>`).join('')}
              </div>
              <div class="ent-card">
                <div class="ent-thumb"><canvas width="240" height="240" id="entThumb"></canvas></div>
                <div class="ent-info">
                  <div class="ent-name">${e(cur.name)}</div>
                  <div class="ent-desc">${e(cur.desc)}</div>
                  <ul class="ent-rules">
                    <li>每局只携带 <b>10 个</b>${e(SG.PLANTS[cur.card].name)}，不再有其他水稻。</li>
                    <li>每过一关，自动随机抽取下一个剧情关卡的出怪配置并提高难度（每关 +6% 生命 / +4% 伤害）。</li>
                    <li>失败或“见好就收”时，按通过关卡数记入娱乐榜（同名合并取最高）。</li>
                    <li>${e(cur.tip)}</li>
                  </ul>
                  <div class="ent-cost">单次种植：${cur.price} 烤鸡 · 冷却 ${SG.PLANTS[cur.card].cd}s · 最多 ${SG.PLANTS[cur.card].maxCards} 个</div>
                  <button class="ui-btn primary big" id="entStart">开始闯关</button>
                </div>
              </div>
              <div class="settings-note">注意：礼盒随机出的水稻同样遵守品质、底座、护盾等所有规则。</div>
            </div>
            <div class="ent-right">
              <div class="board-card">
                <div class="board-title">娱乐榜<em>TOP 5</em></div>
                <div class="board-list">${SG.UI.boardRows('entertainment', 5, SG.Store.account && SG.Store.account.name)}</div>
                <div class="board-foot">闯关数越多越靠前；同名玩家只保留最佳成绩</div>
              </div>
            </div>
          </div>
        </div>`;
      dom.classList.add('active');
      dom.querySelector('#en2Back').addEventListener('click', () => SG.App.go('modes'));
      dom.querySelector('#en2Board').addEventListener('click', () => SG.UI.openBoard('entertainment'));
      dom.querySelectorAll('.board-tab[data-m]').forEach(b => b.addEventListener('click', () => SG.App.go('entertainment', { mode: b.dataset.m })));
      dom.querySelector('#entStart').addEventListener('click', () => this.start(cur));
      const cv = dom.querySelector('#entThumb');
      const ctx = cv.getContext('2d');
      const g = ctx.createRadialGradient(120, 130, 10, 120, 130, 120);
      g.addColorStop(0, this.mode === 'gift_prank' ? '#e9f7c5' : '#ffe9d9'); g.addColorStop(1, '#3a2a1a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 240);
      ctx.save(); ctx.translate(120, 226); ctx.scale(2.6, 2.6);
      SG.Art.drawPlant(ctx, cur.card, 0, 0, 1.2, {});
      ctx.restore();
    },
    start(cur) {
      const level = SG.Levels.list.filter(l => l && l.waves && l.waves.length && l.id);
      if (!level.length) { SG.UI.toast('没有可用关卡', '#ff9b9b'); return; }
      const lv = U.pick(level);
      SG.App.go('lineup', {
        level: Object.assign({}, lv, { startSun: SG.ENTERTAINMENT_INIT_SUN || 1000 }),
        mode: 'entertainment',
        extra: { giftMode: cur.giftMode, stage: 1 },
        skipStory: true,
      });
    },
    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#2b1d10'); g.addColorStop(1, '#140d08');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      ctx.save(); ctx.globalAlpha = .07;
      for (let i = 0; i < 14; i++) {
        ctx.save();
        ctx.translate((i * 191 + this.time * 12) % SG.W, 120 + (i * 83) % 560);
        ctx.rotate(this.time * .3 + i);
        ctx.fillStyle = i % 2 ? '#ffd166' : '#ff8a8a';
        ctx.fillRect(-24, -24, 48, 48);
        ctx.restore();
      }
      ctx.restore();
    },
  };
})(window.SG);
