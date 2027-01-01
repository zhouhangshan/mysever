/* =========================================================================
 * 神农大战绿豆 · v2.0 · 作战准备 · 自选水稻
 * 每个关卡（剧情 / 挑战 / 娱乐礼盒关）开始前都会进入本阶段：
 *   从本关可用水稻中选择最多 10 种上阵；选择会被记住，可一键推荐 / 清空。
 * 无尽模式保留自己的选卡界面；对掏模式在房间内设置 P1 卡组。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  const MAX = 10;
  // 自动推荐：经济 + 输出 + 控制 + 前排的稳妥组合（只从已拥有/本关可用卡里挑）
  const RECOMMEND = ['rice_altar', 'rice_sun', 'rice_shooter', 'rice_cannon', 'ice_tea_vine',
    'rice_wall', 'rice_spear', 'mung_lobber', 'rice_wave', 'boar_rider',
    'rice_gundam', 'rice_melee', 'rice_frost', 'rice_sniper'];

  const Lineup = {
    MAX,
    /** 本关（本模式）可选的作物 id 列表 */
    available(level, mode, extra) {
      extra = extra || {};
      if (mode === 'entertainment') {
        return [extra.giftMode === 'gift_prank' ? 'gift_prank' : 'gift_surprise'];
      }
      // V1.2：剧情 / 挑战不再强制关卡指定水稻，统一使用玩家已拥有的水稻
      const owned = (SG.Store && SG.Store.getOwnedIds) ? SG.Store.getOwnedIds() : SG.PLANT_ORDER.slice();
      let pool;
      if (level && level.id === 'duel' && extra.seeds && extra.seeds.length) pool = extra.seeds.filter(id => owned.includes(id));
      else pool = owned.slice();
      const out = [];
      pool.forEach(id => {
        const p = SG.PLANTS[id];
        if (!p || p.hidden || p.devOnly) return;
        if (!out.includes(id)) out.push(id);
      });
      return out;
    },

    key(level, mode, extra) {
      extra = extra || {};
      if (mode === 'entertainment') return 'ent:' + (extra.giftMode === 'gift_prank' ? 'gift_prank' : 'gift_surprise');
      return (mode || 'story') + ':' + ((level && level.id) || 'unknown');
    },

    /** 推荐阵容：按稳妥组合顺序取前 10 个可用卡；不足 10 则全部带上 */
    recommend(avail) {
      const set = new Set(avail || []);
      const out = [];
      RECOMMEND.forEach(id => { if (set.has(id) && !out.includes(id) && out.length < MAX) out.push(id); });
      (avail || []).forEach(id => { if (!out.includes(id) && out.length < MAX) out.push(id); });
      return out.slice(0, MAX);
    },

    /** 读取上次保存的阵容（过滤掉已不在可用池里的），否则返回推荐 */
    load(level, mode, extra) {
      const avail = this.available(level, mode, extra);
      const key = this.key(level, mode, extra);
      let saved = SG.Store.getLineup ? SG.Store.getLineup(key) : null;
      if (Array.isArray(saved)) {
        saved = saved.filter(id => avail.includes(id));
        if (saved.length) return Array.from(new Set(saved)).slice(0, MAX);
      }
      return this.recommend(avail);
    },

    save(level, mode, extra, ids) {
      if (SG.Store.saveLineup) SG.Store.saveLineup(this.key(level, mode, extra), (ids || []).slice(0, MAX));
    },
  };
  SG.Lineup = Lineup;

  /* ------------------------------ 场景 ------------------------------ */
  SG.Scenes.lineup = {
    name: 'lineup',
    time: 0,
    dom: null,

    enter(opts) {
      this.opts = opts || {};
      this.time = 0;
      this.level = this.opts.level;
      this.mode = this.opts.mode || 'story';
      this.extra = this.opts.extra || {};
      if (!this.level) { SG.App.go('home'); return; }
      this.available = Lineup.available(this.level, this.mode, this.extra);
      this.picked = Lineup.load(this.level, this.mode, this.extra).filter(id => this.available.includes(id));
      this.build();
      SG.App.showScreen('lineup');
      SG.Audio.music('school');
    },

    exit() { if (this.dom) this.dom.classList.remove('active'); },
    update(dt) { this.time += dt; },

    back() {
      if (this.mode === 'challenge') SG.App.go('challenge');
      else if (this.mode === 'entertainment') SG.App.go('entertainment', { mode: this.extra.giftMode === 'gift_prank' ? 'gift_prank' : 'gift_random' });
      else SG.App.go('levels');
    },

    build() {
      const dom = document.getElementById('scene-lineup');
      this.dom = dom;
      const lv = this.level;
      const isEnt = this.mode === 'entertainment';
      const modeLabel = this.mode === 'challenge' ? '挑战模式' : isEnt ? '娱乐模式' : '剧情模式';
      dom.innerHTML = `
        <div class="sub-wrap lineup-wrap">
          <header class="screen-head">
            <button class="back-btn" id="luBack">‹ 返回</button>
            <div class="head-titles">
              <h1>作战准备 · 自选水稻</h1>
              <p>${modeLabel} · 每个关卡开始前，从你已拥有的水稻中自选最多 <b>${MAX}</b> 种上阵。</p>
            </div>
            <div class="head-progress"><b id="luCount">0/${MAX}</b><span>已选水稻</span></div>
          </header>
          <div class="lineup-info">
            <span class="li-title">${e(lv.title || '')}</span>
            <span class="li-sub">${e(lv.chapter || '')}${lv.subtitle ? ' · ' + e(lv.subtitle) : ''}</span>
            <span class="li-tag">${e(lv.tagline || '')}</span>
            <span class="li-avail">可选 <b>${this.available.length}</b> 种${isEnt ? ' · 礼盒模式：所有卡槽强制为对应礼盒，每局 10 个' : ' · 更多水稻可在「水稻商店」兑换或诱导'}</span>
          </div>
          <div class="lineup-slots" id="luSlots"></div>
          <div class="lineup-pool-wrap"><div class="lineup-pool" id="luPool"></div></div>
          <div class="lineup-foot">
            <div class="lu-hint">点击下方水稻卡片加入阵容，再点一次移除；点击上方槽位也可以移除。最多 ${MAX} 种，选择会被保存，下次进入本关自动沿用。<br>当前模式：${modeLabel}${isEnt ? ' · 每通过一关仍会再次进入作战准备' : ''}</div>
            <button class="ui-btn ghost" id="luAuto">自动推荐</button>
            <button class="ui-btn ghost" id="luClear">清空</button>
            <button class="ui-btn primary big" id="luStart">开始战斗</button>
          </div>
        </div>`;
      dom.classList.add('active');
      dom.querySelector('#luBack').addEventListener('click', () => { SG.Audio.sfx('click'); this.back(); });
      dom.querySelector('#luAuto').addEventListener('click', () => {
        this.picked = Lineup.recommend(this.available);
        SG.Audio.sfx('pop'); this.refresh();
      });
      dom.querySelector('#luClear').addEventListener('click', () => {
        this.picked = []; SG.Audio.sfx('click'); this.refresh();
      });
      dom.querySelector('#luStart').addEventListener('click', () => this.start());
      this.refresh();
    },

    toggle(id) {
      SG.Audio.init();
      const i = this.picked.indexOf(id);
      if (i >= 0) { this.picked.splice(i, 1); SG.Audio.sfx('click'); }
      else {
        if (this.picked.length >= MAX) { SG.UI.toast('最多只能选择 ' + MAX + ' 种水稻', '#ffd166', 1.3); SG.Audio.sfx('error'); return; }
        this.picked.push(id); SG.Audio.sfx('pop');
      }
      this.refresh();
    },

    refresh() {
      const dom = this.dom;
      if (!dom) return;
      const slots = dom.querySelector('#luSlots');
      const pool = dom.querySelector('#luPool');
      const cart = this.picked.map(id => SG.PLANTS[id]);
      let slotHtml = '';
      for (let i = 0; i < MAX; i++) {
        const id = this.picked[i];
        if (id) {
          const p = SG.PLANTS[id], q = SG.qualityOf(p.quality);
          slotHtml += `<button class="lineup-slot filled" data-slot="${i}" style="--q:${q.color}" title="点击移除 ${e(p.name)}">
            <em class="ls-order">${i + 1}</em>
            <canvas width="72" height="46" data-art="${id}"></canvas>
            <span class="ls-name">${e(p.name)}</span><span class="ls-cost">🦃 ${p.cost}</span>
          </button>`;
        } else {
          slotHtml += `<div class="lineup-slot empty">＋</div>`;
        }
      }
      slots.innerHTML = slotHtml;
      pool.innerHTML = this.available.map(id => {
        const p = SG.PLANTS[id], q = SG.qualityOf(p.quality);
        const idx = this.picked.indexOf(id);
        return `<button class="lu-card ${idx >= 0 ? 'on' : ''}" data-id="${id}" style="--q:${q.color}">
          <canvas width="120" height="104" data-art="${id}"></canvas>
          <span class="lu-name">${e(p.name)}</span>
          <span class="lu-cost">🦃 ${p.cost} · 冷却 ${p.cd}s</span>
          <span class="lu-q" style="color:${q.color}">${q.name}品质</span>
          ${idx >= 0 ? `<em class="lu-order">${idx + 1}</em>` : ''}
        </button>`;
      }).join('');
      dom.querySelector('#luCount').textContent = this.picked.length + '/' + MAX;
      const start = dom.querySelector('#luStart');
      start.disabled = this.picked.length === 0;
      start.style.opacity = start.disabled ? '.45' : '1';
      slots.querySelectorAll('.lineup-slot.filled').forEach(b => b.addEventListener('click', () => { this.toggle(this.picked[parseInt(b.dataset.slot, 10)]); }));
      pool.querySelectorAll('.lu-card').forEach(b => b.addEventListener('click', () => this.toggle(b.dataset.id)));
      dom.querySelectorAll('canvas[data-art]').forEach(cv => this.paint(cv));
    },

    paint(cv) {
      const ctx = cv.getContext('2d');
      const id = cv.dataset.art;
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * .42, 4, w / 2, h * .55, w * .75);
      g.addColorStop(0, '#eaffd9'); g.addColorStop(1, '#8fc45a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h * .9);
      const s = Math.min(w, h) / 135;
      ctx.scale(s, s);
      SG.Art.drawPlant(ctx, id, 0, 4, this.time, {});
      ctx.restore();
    },

    start() {
      if (!this.picked.length) { SG.UI.toast('至少选择 1 种水稻才能开战', '#ffd166', 1.3); SG.Audio.sfx('error'); return; }
      Lineup.save(this.level, this.mode, this.extra, this.picked);
      SG.Audio.sfx('horn');
      const skipStory = this.mode === 'story' ? !!this.opts.skipStory : true;
      SG.App.go('battle', {
        level: this.level, mode: this.mode, extra: this.extra,
        lineup: this.picked.slice(), skipStory,
      });
    },

    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#15211c'); g.addColorStop(1, '#0c1410');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 24; i++) {
        const x = (i * 173 + this.time * 9) % SG.W;
        const y = (i * 97 + this.time * 15) % SG.H;
        ctx.save(); ctx.globalAlpha = .05 + .03 * Math.sin(this.time + i);
        SG.D.grain(ctx, x, y, 4, 9, this.time * .2 + i, '#cde8a0', null);
        ctx.restore();
      }
    },
  };
})(window.SG);
