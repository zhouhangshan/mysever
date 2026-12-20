/* =========================================================================
 * 神农大战绿豆 · 2P 同屏对掏（本地双人）
 * P1 神农：鼠标拖拽种植，1-9 选卡，冰红茶，百草枯，兑换码
 * P2 绿豆：A/D 选豆，W/S 选行，空格/回车 部署（消耗嘉希禾）
 * 胜负：限时 180 秒，基地血量先归零者负；时间到剩余血量高者胜
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  /* 接口保留：本地会话已实现，联机仍为预留 */
  SG.DuelAPI = Object.assign(SG.DuelAPI || {}, {
    version: '2.0-local',
    async createLocalSession(opts) { return { kind: 'local-2p', opts: opts || {} }; },
    actionSchema: {
      t: 'timestamp(ms)', side: '"rice" | "mung"',
      type: '"place_plant" | "place_zombie" | "use_tea" | "surrender" | "pause"',
      payload: '{ col?: number, row?: number, id?: string }',
    },
  });

  const Duel = {
    name: 'duel',
    time: 0,
    dom: null,
    p1: null, p2: null,

    enter(opts) {
      this.time = 0;
      const defaultP1 = ['rice_shooter', 'rice_altar', 'rice_wall', 'rice_cannon', 'ice_tea_vine', 'rice_mine', 'mung_lobber', 'rice_sun', 'rice_spear'];
      const defaultP2 = ['mung_grunt', 'mung_runner', 'mung_pot', 'mung_ghost', 'mung_notes', 'mung_guard', 'mung_twin', 'mung_shenwei', 'mung_giant'];
      this.p1 = (opts && opts.p1) || defaultP1.filter(id => SG.PLANTS[id]);
      this.p2 = (opts && opts.p2) || defaultP2.filter(id => SG.ZOMBIES[id]);
      this.build();
      SG.Audio.music('tense');
      SG.App.showScreen('duel');
    },
    exit() { if (this.dom) this.dom.classList.remove('active'); },

    build() {
      const dom = document.getElementById('scene-duel');
      this.dom = dom;
      const plantIds = SG.PLANT_ORDER;
      const zombieIds = SG.ZOMBIE_ORDER.filter(id => SG.ZOMBIES[id].zclass !== 'special' && SG.ZOMBIES[id].zclass !== 'bigBoss' && !SG.ZOMBIES[id].challengeOnly);
      dom.innerHTML = `
        <div class="sub-wrap duel2-wrap">
          <header class="screen-head">
            <button class="back-btn" id="duBack">‹ 返回更多模式</button>
            <div class="head-titles">
              <h1>2P 同屏对掏 <em class="wip-tag live">本地双人</em></h1>
              <p>P1 神农（鼠标 + 1-9） vs P2 绿豆（键盘 A/D 选豆 · W/S 选行 · 空格/回车 部署 · P 暂停）。</p>
            </div>
            <div class="head-progress"><b>180s</b><span>单局限时</span></div>
          </header>
          <div class="duel2-body">
            <div class="duel2-rules">
              <b>规则</b>：双方基地各 100 血。P1 的弹幕飞到最右侧会扣 P2 基地；P2 的绿豆走到最左侧会扣 P1 基地。
              P1 每 7 秒获得 25 烤鸡；P2 每 6 秒获得 30 嘉希禾。限时结束血量高者胜。双方都可暂停 / 投降。
            </div>
            <div class="duel2-cols">
              <div class="duel2-col">
                <div class="duel2-title p1">P1 神农 · 选择出战神稻 <span id="p1Count">${this.p1.length}/9</span></div>
                <div class="duel2-grid" id="duelP1">
                  ${plantIds.map(id => {
                    const p = SG.PLANTS[id], q = SG.qualityOf(p.quality);
                    return `<button class="duel-pick ${this.p1.includes(id) ? 'on' : ''}" data-id="${id}" style="--q:${q.color}">
                      <canvas width="90" height="90" data-art="${id}" data-side="p"></canvas>
                      <span>${e(p.name)}</span><i>${p.cost}</i>
                    </button>`;
                  }).join('')}
                </div>
              </div>
              <div class="duel2-col">
                <div class="duel2-title p2">P2 绿豆 · 选择出战绿豆 <span id="p2Count">${this.p2.length}/9</span></div>
                <div class="duel2-grid" id="duelP2">
                  ${zombieIds.map(id => {
                    const z = SG.ZOMBIES[id], q = SG.qualityOf(z.zclass);
                    return `<button class="duel-pick ${this.p2.includes(id) ? 'on' : ''}" data-id="${id}" style="--q:${q.color}">
                      <canvas width="90" height="90" data-art="${id}" data-side="z"></canvas>
                      <span>${e(z.short || z.name)}</span><i>${this.costOf(z)}</i>
                    </button>`;
                  }).join('')}
                </div>
              </div>
            </div>
            <div class="duel2-foot">
              <div class="duel2-msg" id="duelMsg">双方各选 1~9 种单位，然后开打。</div>
              <button class="ui-btn primary big" id="duelStart">开始对掏</button>
            </div>
          </div>
        </div>`;
      dom.classList.add('active');
      dom.querySelector('#duBack').addEventListener('click', () => SG.App.go('modes'));
      dom.querySelectorAll('canvas[data-art]').forEach(cv => {
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, 90, 90);
        const g = ctx.createRadialGradient(45, 50, 4, 45, 50, 60);
        g.addColorStop(0, '#f5fbf0'); g.addColorStop(1, '#b4d89a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 90, 90);
        ctx.save(); ctx.translate(45, 82);
        if (cv.dataset.side === 'p') { ctx.scale(.5, .5); SG.Art.drawPlant(ctx, cv.dataset.art, 0, 0, 0.6, {}); }
        else { ctx.scale(.4, .4); try { SG.Art.drawZombie(ctx, cv.dataset.art, 0, 0, 0.6, { scale: 1 }); } catch (err) { } }
        ctx.restore();
      });
      dom.querySelectorAll('#duelP1 .duel-pick').forEach(b => b.addEventListener('click', () => this.toggle('p1', b.dataset.id)));
      dom.querySelectorAll('#duelP2 .duel-pick').forEach(b => b.addEventListener('click', () => this.toggle('p2', b.dataset.id)));
      dom.querySelector('#duelStart').addEventListener('click', () => this.start());
    },

    costOf(z) { return Math.max(30, Math.round(40 + z.hp / 12 + (z.zclass === 'elite' ? 150 : 0) + (z.zclass === 'miniBoss' ? 400 : 0))); },

    toggle(side, id) {
      const arr = side === 'p1' ? this.p1 : this.p2;
      const i = arr.indexOf(id);
      if (i >= 0) { if (arr.length <= 1) { SG.UI.toast('至少保留 1 种', '#ffd166', 1); return; } arr.splice(i, 1); }
      else {
        if (arr.length >= 9) { SG.UI.toast('最多 9 种', '#ffd166', 1); SG.Audio.sfx('error'); return; }
        arr.push(id);
      }
      SG.Audio.sfx('click');
      const dom = this.dom;
      dom.querySelectorAll(side === 'p1' ? '#duelP1 .duel-pick' : '#duelP2 .duel-pick').forEach(b => b.classList.toggle('on', arr.includes(b.dataset.id)));
      dom.querySelector('#' + (side === 'p1' ? 'p1Count' : 'p2Count')).textContent = arr.length + '/9';
    },

    start() {
      if (!this.p1.length || !this.p2.length) { SG.UI.toast('双方都需要至少 1 种单位', '#ffd166', 1.4); return; }
      SG.Audio.sfx('horn');
      const level = {
        id: 'duel', index: 0, chapter: '对掏模式', title: '2P 同屏对掏',
        subtitle: 'P1 神农 vs P2 绿豆', scene: 'track', weather: 'clear', bgm: 'tense',
        difficulty: 0, hpScale: 1, dmgScale: 1, speedScale: 1,
        tagline: '', brief: '本地双人同屏对战。', enemies: this.p2.slice(),
        seeds: this.p1.slice(), startSun: 300, sunFirst: 7, sunInterval: 7, sunValue: 25,
        mechanic: { id: 'none' }, waves: [], boss: null, rareBoss: false, dialog: null,
      };
      SG.App.go('battle', {
        level, mode: 'duel', skipStory: true,
        extra: { seeds: this.p1.slice(), zombies: this.p2.slice(), timeLimit: 180 },
      });
    },

    update(dt) { this.time += dt; },

    render(ctx) {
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
  };

  SG.Scenes.duel = Duel;
})(window.SG);
