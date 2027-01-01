/* =========================================================================
 * 神农大战绿豆 · 图鉴
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  const Bestiary = {
    name: 'bestiary',
    time: 0,
    tab: 'plant',
    q: '',
    qf: '',
    focus: null,

    enter(opts) {
      this.time = 0;
      this.tab = 'plant';
      this.q = '';
      this.qf = '';
      this.focus = (opts && opts.focus) || null;
      this.build();
      SG.Audio.music('home');
      SG.App.showScreen('bestiary');
      if (this.focus) {
        const z = SG.ZOMBIES[this.focus];
        if (z) { this.tab = 'mung'; this.renderGrid(); this.openDetail('mung', this.focus); }
        else this.openDetail('plant', this.focus);
      }
    },
    exit() { },

    build() {
      const dom = document.getElementById('scene-bestiary');
      dom.innerHTML = `
        <div class="bestiary-wrap">
          <header class="screen-head">
            <button class="back-btn" id="bsBack">‹ 返回</button>
            <div class="head-titles">
              <h1>图鉴</h1>
              <p>《全宇宙富豪大全》内部资料版 · 收录水稻、绿豆、机制与人物的全部底细</p>
            </div>
            <div class="bs-search">
              <input id="bsSearch" placeholder="搜索名字 / 技能 / 背景…" autocomplete="off">
            </div>
          </header>
          <div class="bs-tabs">
            <button class="bs-tab on" data-tab="plant">水稻 <em>${SG.PLANT_LIST.length}</em></button>
            <button class="bs-tab" data-tab="mung">绿豆 <em>${SG.ZOMBIE_ORDER.length}</em></button>
            <button class="bs-tab" data-tab="mech">特殊机制 <em>${SG.MECH_ORDER.length}</em></button>
            <button class="bs-tab" data-tab="char">人物 <em>${Object.keys(SG.CHARS).length}</em></button>
          </div>
          <div class="bs-qfilters" id="bsQFilters"></div>
          <div class="bs-grid" id="bsGrid"></div>
          <footer class="levels-foot"><span>数据随版本调整。看到“自封”两个字，请自动打折。</span></footer>
        </div>
      `;
      dom.querySelector('#bsBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      dom.querySelectorAll('.bs-tab').forEach(b => b.addEventListener('click', () => {
        this.tab = b.dataset.tab;
        this.qf = '';
        dom.querySelectorAll('.bs-tab').forEach(x => x.classList.toggle('on', x === b));
        SG.Audio.sfx('click');
        this.renderGrid();
      }));
      const inp = dom.querySelector('#bsSearch');
      inp.addEventListener('input', () => { this.q = inp.value.trim(); this.renderGrid(); });
      dom.classList.add('active');
      this.dom = dom;
      this.renderQFilters();
      this.renderGrid();
    },

    renderQFilters() {
      const box = this.dom.querySelector('#bsQFilters');
      if (!box) return;
      let keys = [];
      if (this.tab === 'plant') {
        // 只展示当前图鉴中确实存在的品质，避免用空品质暗示局内临时单位。
        const present = new Set(SG.PLANT_LIST.map(id => SG.PLANTS[id] && SG.PLANTS[id].quality));
        keys = SG.PLANT_QUALITY_ORDER.filter(q => present.has(q));
      }
      else if (this.tab === 'mung') keys = ['normal', 'elite', 'miniBoss', 'bigBoss', 'special'];
      if (!keys.length) { box.innerHTML = ''; return; }
      box.innerHTML = `<button class="qf-chip ${this.qf === '' ? 'on' : ''}" data-q="">全部</button>` +
        keys.map(q => { const Q = SG.qualityOf(q); return `<button class="qf-chip ${this.qf === q ? 'on' : ''}" data-q="${q}" style="--q:${Q.color}"><i></i>${Q.name}</button>`; }).join('');
      box.querySelectorAll('.qf-chip').forEach(b => b.addEventListener('click', () => { this.qf = b.dataset.q; this.renderQFilters(); this.renderGrid(); SG.Audio.sfx('click'); }));
    },

    entries() {
      if (this.tab === 'plant') {
        return SG.PLANT_LIST.map(id => {
          const p = SG.PLANTS[id];
          return {
            id, kind: 'plant', name: p.name, sub: p.tags.join(' · '),
            quality: p.quality || 'white', qname: SG.qualityOf(p.quality).name,
            hp: p.hp, atk: p.atk ? (p.atk.dmg || 0) : 0,
            interval: p.atk ? p.atk.interval : 0,
            text: [p.name, p.desc, p.lore, p.tip, p.tags.join(''), SG.qualityOf(p.quality).name].join(' '),
          };
        });
      }
      if (this.tab === 'mung') {
        return SG.ZOMBIE_ORDER.map(id => {
          const z = SG.ZOMBIES[id];
          return {
            id, kind: 'mung', name: z.short || z.name, sub: z.tags.join(' · '),
            quality: z.zclass || 'normal', qname: SG.qualityOf(z.zclass || 'normal').name,
            hp: z.hp, atk: z.dmg, interval: z.eatInterval, text: [z.name, z.short, z.desc, z.lore, z.tags.join('')].join(' '),
          };
        });
      }
      if (this.tab === 'mech') {
        return SG.MECH_ORDER.map(id => {
          const m = SG.MECHANICS[id];
          return { id, kind: 'mech', name: m.title, sub: m.short, text: m.title + m.short + m.guide };
        });
      }
      return Object.keys(SG.CHARS).filter(k => k !== 'narrator').map(id => {
        const c = SG.CHARS[id];
        return { id, kind: 'char', name: c.name, sub: c.title, text: [c.name, c.title, c.desc, c.quote].join(' ') };
      });
    },

    renderGrid() {
      const grid = this.dom.querySelector('#bsGrid');
      if (!grid) return;
      const q = this.q.toLowerCase();
      const list = this.entries().filter(e => (!q || e.text.toLowerCase().includes(q)) && (!this.qf || e.quality === this.qf));
      if (!list.length) {
        grid.innerHTML = `<div class="bs-empty">没有找到「${this.q}」。这不代表它不存在，只代表封蓝没写进去。</div>`;
        return;
      }
      grid.innerHTML = list.map(e => `
        <button class="bs-card kind-${e.kind}" data-kind="${e.kind}" data-id="${e.id}">
          <div class="bs-thumb"><canvas width="200" height="200" data-kind="${e.kind}" data-id="${e.id}"></canvas></div>
          ${e.qname ? `<em class="q-tag" style="--q:${SG.qualityOf(e.quality).color}">${e.qname}</em>` : ''}
          <div class="bs-name">${e.name}</div>
          <div class="bs-sub">${e.sub || ''}</div>
          ${e.kind === 'plant' ? `<div class="bs-stat"><span>HP ${e.hp}</span><span>${e.atk ? '攻 ' + e.atk : '无攻击'}</span></div>` : ''}
          ${e.kind === 'mung' ? `<div class="bs-stat"><span>HP ${e.hp}</span><span>速 ${SG.ZOMBIES[e.id].speed}</span></div>` : ''}
          ${SG.PLANTS[e.id] && SG.PLANTS[e.id].hidden ? '<em class="hidden-tag">隐藏</em>' : ''}
          ${SG.ZOMBIES[e.id] && SG.ZOMBIES[e.id].hidden ? '<em class="hidden-tag">隐藏</em>' : ''}
        </button>
      `).join('');
      grid.querySelectorAll('.bs-card').forEach(card => {
        card.addEventListener('click', () => {
          SG.Audio.sfx('click');
          this.openDetail(card.dataset.kind, card.dataset.id);
        });
      });
      grid.querySelectorAll('canvas').forEach(cv => this.paint(cv));
    },

    paint(cv) {
      const kind = cv.dataset.kind, id = cv.dataset.id;
      const ctx = cv.getContext('2d');
      const w = cv.width, h = cv.height;
      const g = ctx.createRadialGradient(w / 2, h * .4, 6, w / 2, h * .6, w * .8);
      if (kind === 'mung') { g.addColorStop(0, '#e6ffd0'); g.addColorStop(1, '#a9d97a'); }
      else if (kind === 'char') { g.addColorStop(0, '#fff2d0'); g.addColorStop(1, '#e0c07a'); }
      else { g.addColorStop(0, '#eaffd9'); g.addColorStop(1, '#9fd06a'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h * .88);
      if (kind === 'plant') {
        ctx.scale(1.95, 1.95);
        SG.Art.drawPlant(ctx, id, 0, 0, 1.2, {});
      } else if (kind === 'mung') {
        const z = SG.ZOMBIES[id];
        const fitH = SG.Art._v14ArtHeights && SG.Art._v14ArtHeights[id];
        const sc = fitH ? Math.min(1.9 * (z.boss ? 1.15 : 1), (h * .82) / fitH) : 1.9 * (z.boss ? 1.15 : 1);
        ctx.scale(sc, sc);
        SG.Art.drawZombie(ctx, id, 0, 0, 1.2, { scale: 1 });
      } else if (kind === 'char') {
        const c = SG.CHARS[id];
        if (c.img) {
          ctx.restore();
          ctx.save();
          const im = this._photo(c.img, () => this.paint(cv));
          if (im) {
            ctx.beginPath(); ctx.arc(w / 2, h / 2, w * .42, 0, 7); ctx.clip();
            SG.D.imgFit(ctx, im, w * .08, h * .08, w * .84, w * .84);
          }
          ctx.restore();
          return;
        }
        ctx.restore();
        ctx.save();
        SG.Art.drawPortrait(ctx, id, Math.min(w, h) * .9, 1.2);
        ctx.restore();
        return;
      } else {
        // mech 图标
        ctx.translate(0, -h * .1);
        ctx.scale(2.2, 2.2);
        D.star(ctx, 0, -20, 22, 12, .6); ctx.fillStyle = 'rgba(255,209,102,.9)'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, -20, 11, 0, 7); ctx.fillStyle = '#3a2a18'; ctx.fill();
        D.text(ctx, '⚡', 0, -20, { size: 14, align: 'center', color: '#ffd166' });
      }
      ctx.restore();
    },

    _photoCache: {},
    _photo(src, onload) {
      if (this._photoCache[src]) return this._photoCache[src];
      const im = new Image();
      im.onload = () => { this._photoCache[src] = im; if (onload) onload(); };
      im.src = src;
      this._photoCache[src] = im;
      return im.complete && im.width ? im : null;
    },

    openDetail(kind, id) {
      let html = '', title = '', sub = '';
      if (kind === 'plant') {
        const p = SG.PLANTS[id];
        title = p.name; sub = p.tags.join(' · ') + ' · ' + SG.qualityOf(p.quality).name + '品质';
        const atkLabel = p.atk ? (p.atk.dmg != null ? p.atk.dmg : ({ produce: '产烤鸡', gift: '随机变形', purify: '感化', harvest: '丰收', base: '增益', shield: '护盾', disease: '染病', bank: '返利', charm: '策反' }[p.atk.kind] || '特殊')) : '—';
        const intLabel = p.atk && p.atk.interval ? (p.atk.interval + 's') : '—';
        html = `
          <div class="dex-art"><canvas width="260" height="260" data-kind="plant" data-id="${id}"></canvas></div>
          <div class="dex-info">
            <div class="dex-quote">${p.desc}</div>
            <div class="dex-stats">
              <div class="dex-stat"><span>生命</span><b>${p.hp}</b></div>
              <div class="dex-stat"><span>攻击</span><b>${atkLabel}</b></div>
              <div class="dex-stat"><span>攻速</span><b>${intLabel}</b></div>
              <div class="dex-stat"><span>烤鸡</span><b>${p.cost}</b></div>
              <div class="dex-stat"><span>冷却</span><b>${p.cd}s</b></div>
              <div class="dex-stat"><span>品质</span><b>${SG.qualityOf(p.quality).name}</b></div>
            </div>
            ${p.skill ? `<div class="dex-skill"><span class="skill-badge">冰红茶技能</span><b>${p.skill.name}</b><p>${p.skill.desc}</p></div>` : ''}
            <div class="dex-lore"><span class="lore-label">背景故事</span><p>${p.lore}</p></div>
            <div class="dex-tip">💡 ${p.tip}</div>
          </div>`;
      } else if (kind === 'mung') {
        const z = SG.ZOMBIES[id];
        title = z.short || z.name; sub = z.tags.join(' · ') + ' · ' + SG.qualityOf(z.zclass || 'normal').name;
        html = `
          <div class="dex-art"><canvas width="300" height="260" data-kind="mung" data-id="${id}"></canvas></div>
          <div class="dex-info">
            <div class="dex-quote">${z.name}</div>
            <div class="dex-stats">
              <div class="dex-stat"><span>生命</span><b>${z.hp}</b></div>
              <div class="dex-stat"><span>伤害</span><b>${z.dmg >= 9999 ? '秒杀' : z.dmg}</b></div>
              <div class="dex-stat"><span>移速</span><b>${z.speed}</b></div>
              <div class="dex-stat"><span>啃食</span><b>${z.eatInterval}s</b></div>
              <div class="dex-stat"><span>分数</span><b>${z.score}</b></div>
              <div class="dex-stat"><span>品质</span><b style="color:${SG.qualityOf(z.zclass || 'normal').color}">${SG.qualityOf(z.zclass || 'normal').name}</b></div>
            </div>
            <div class="dex-skill"><span class="skill-badge">特性</span><b>${z.tags.join(' / ')}</b><p>${z.desc}</p></div>
            <div class="dex-lore"><span class="lore-label">背景故事</span><p>${z.lore}</p></div>
            <div class="dex-tip">💡 ${z.tip}</div>
          </div>`;
      } else if (kind === 'mech') {
        const m = SG.MECHANICS[id];
        title = m.title; sub = '特殊机制';
        html = `
          <div class="dex-art"><canvas width="260" height="260" data-kind="mech" data-id="${id}"></canvas></div>
          <div class="dex-info">
            <div class="dex-quote">${m.short}</div>
            <div class="dex-lore"><span class="lore-label">玩法引导</span><p>${(m.guide || '').replace(/\n/g, '<br>')}</p></div>
            <div class="dex-skill"><span class="skill-badge">出现关卡</span><p>${SG.Levels.list.filter(l => l.mechanic && l.mechanic.id === id).map(l => l.title).join(' · ') || '无尽 / 对掏随机'}</p></div>
          </div>`;
      } else {
        const c = SG.CHARS[id];
        title = c.name; sub = c.title;
        html = `
          <div class="dex-art"><canvas width="300" height="260" data-kind="char" data-id="${id}"></canvas></div>
          <div class="dex-info">
            <div class="dex-quote">「${c.quote}」</div>
            <div class="dex-lore"><span class="lore-label">人物设定</span><p>${c.desc}</p></div>
          </div>`;
      }

      const api = SG.UI.modal({
        cls: 'dex-modal',
        width: '820px',
        html: `<div class="dex-head"><h2>${title}</h2><div class="dex-sub">${sub}</div></div><div class="dex-body">${html}</div>`,
        buttons: [{ label: '关闭', cls: 'ghost' }],
      });
      api.el.querySelectorAll('canvas').forEach(cv => this.paint(cv));
    },

    update(dt) { this.time += dt; },

    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#1a2320'); g.addColorStop(1, '#111815');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 26; i++) {
        const x = (i * 173 + this.time * 8) % SG.W;
        const y = (i * 113 + this.time * 13) % SG.H;
        ctx.save(); ctx.globalAlpha = .05;
        D.grain(ctx, x, y, 4, 9, this.time * .2 + i, '#cde8a0', null);
        ctx.restore();
      }
    },
  };

  SG.Scenes.bestiary = Bestiary;
})(window.SG);
