/* =========================================================================
 * 神农大战绿豆 · 关卡选择
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;

  SG.Scenes = SG.Scenes || {};

  const LevelSelect = {
    name: 'levels',
    time: 0,
    dom: null,

    enter() {
      this.time = 0;
      this.build();
      SG.Audio.music('school');
      SG.App.showScreen('levels');
      // 开发用：?screen=levels&detail=L01 直接打开关卡详情
      try {
        const d = new URLSearchParams(location.search).get('detail');
        if (d) {
          const lv = SG.Levels.get(d);
          if (lv) setTimeout(() => this.openDetail(lv), 60);
        }
      } catch (e) { /* ignore */ }
    },
    exit() { },

    build() {
      const dom = document.getElementById('scene-levels');
      const list = SG.Levels.list;
      const progress = SG.Store.loadProgress();
      const cleared = list.filter(l => progress.levels[l.id]).length;

      dom.innerHTML = `
        <div class="levels-wrap">
          <header class="screen-head">
            <button class="back-btn" id="lsBack">‹ 返回</button>
            <div class="head-titles">
              <h1>剧情模式</h1>
              <p>六幕，一天，从下午报到到晚上十点。你可以从任意一关开始。</p>
            </div>
            <div class="head-progress">
              <b>${cleared}</b> / ${list.length} 关
              <span>已完成</span>
            </div>
          </header>
          <div class="chapter-list">
            <div class="level-grid">
              ${list.map(l => this.cardHTML(l, progress)).join('')}
            </div>
          </div>
          <footer class="levels-foot">
            <span>提示：玩法体验 &gt; 剧情长度，剧情可随时跳过。</span>
            <a href="#" id="lsRecord">导出 record.txt</a>
          </footer>
        </div>
      `;

      dom.querySelector('#lsBack').addEventListener('click', () => { SG.Audio.sfx('click'); SG.App.go('home'); });
      dom.querySelector('#lsRecord').addEventListener('click', (e) => { e.preventDefault(); SG.Store.downloadRecord(); SG.UI.toast('record.txt 已导出', '#8ed44f'); });

      dom.querySelectorAll('.level-card').forEach(card => {
        card.addEventListener('click', () => {
          SG.Audio.init(); SG.Audio.sfx('click');
          const lv = SG.Levels.get(card.dataset.id);
          if (lv) this.openDetail(lv);
        });
      });
      // 画缩略图
      dom.querySelectorAll('canvas.thumb').forEach(cv => {
        const id = cv.dataset.z;
        const ctx = cv.getContext('2d');
        this.paintThumb(ctx, cv.width, cv.height, id, parseInt(cv.dataset.hue, 10) || 90);
      });
      dom.classList.add('active');
      this.dom = dom;
    },

    cardHTML(l, progress) {
      const p = progress.levels[l.id] || {};
      const isBoss = !!l.boss || l.difficulty >= 6;
      const diff = '★'.repeat(Math.max(1, Math.min(5, l.difficulty || 1)));
      const enemies = (l.enemies || []);
      const pick = enemies.length ? enemies[enemies.length - 1] : 'mung_grunt';
      const thumbZ = isBoss ? (l.boss ? l.boss.id : pick) : pick;
      return `
        <article class="level-card ${isBoss ? 'boss' : ''} ${p.cleared ? 'cleared' : ''}" data-id="${l.id}">
          ${isBoss ? '<div class="boss-crown">👑</div>' : ''}
          <div class="card-thumb-wrap">
            <canvas class="thumb" width="180" height="180" data-z="${thumbZ}" data-hue="${(l.index || 0) * 37 % 360}"></canvas>
            <span class="card-index">${U.pad(l.index || 0, 2)}</span>
            <span class="card-act">${(l.chapter || '').replace(/^第.+?幕 · /, '') || l.chapter}</span>
            ${p.cleared ? '<div class="clear-mark">✓</div>' : ''}
          </div>
          <div class="card-title">${l.title}</div>
          <div class="card-sub">${l.subtitle || ''}</div>
          <div class="card-meta">
            <span class="diff">${diff}</span>
            ${l.mechanic && l.mechanic.id !== 'none' ? `<span class="mech">⚡${l.mechanic.title}</span>` : '<span class="mech none">常规</span>'}
          </div>
          ${p.cleared ? `<div class="card-best">最佳 ${p.best || 0}</div>` : ''}
        </article>
      `;
    },

    paintThumb(ctx, w, h, zid, hue) {
      const z = SG.ZOMBIES[zid] || SG.ZOMBIES.mung_grunt;
      const g = ctx.createRadialGradient(w * .5, h * .35, 10, w * .5, h * .6, w * .8);
      g.addColorStop(0, 'hsl(' + (hue || 90) + ',62%,92%)');
      g.addColorStop(1, 'hsl(' + (hue || 90) + ',42%,62%)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // 装饰
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(w * .5, h * .5, 30 + i * 14, 0, 7); ctx.stroke();
      }
      const scale = Math.min(w / 260, h / 240);
      ctx.save();
      ctx.translate(w * .5, h * .88);
      ctx.scale(scale * (z.boss ? 1.55 : 1.15), scale * (z.boss ? 1.55 : 1.15));
      SG.Art.drawZombie(ctx, zid, 0, 0, 1.2, { scale: 1, walk: 0 });
      ctx.restore();
    },

    openDetail(lv) {
      const p = SG.Store.loadProgress().levels[lv.id] || {};
      const isBoss = !!lv.boss || lv.difficulty >= 6;
      const mech = lv.mechanic && lv.mechanic.id !== 'none' ? lv.mechanic : null;
      const enemies = (lv.enemies || []).map(id => {
        const z = SG.ZOMBIES[id];
        if (!z) return '';
        return `<div class="enemy-item"><canvas width="120" height="120" data-z="${id}" data-hue="${((lv.index || 0) * 37 + id.length * 23) % 360}"></canvas><span>${z.short || z.name}</span></div>`;
      }).join('');
      const seeds = (lv.seeds || []).map(id => {
        const pl = SG.PLANTS[id];
        return pl ? `<span class="seed-chip">${pl.name}</span>` : '';
      }).join('');

      const api = SG.UI.modal({
        cls: 'level-detail ' + (isBoss ? 'boss-detail' : ''),
        width: '760px',
        closable: true,
        html: `
          <div class="detail-head ${isBoss ? 'is-boss' : ''}">
            <div class="detail-index">${U.pad(lv.index || 0, 2)}</div>
            <div class="detail-titles">
              <div class="detail-chapter">${lv.chapter || ''}</div>
              <h2>${lv.title}${isBoss ? ' <em class="boss-tag">BOSS</em>' : ''}</h2>
              <div class="detail-sub">${lv.subtitle || ''}</div>
            </div>
            <div class="detail-diff">
              <div class="stars">${'★'.repeat(Math.max(1, Math.min(5, lv.difficulty || 1)))}${'☆'.repeat(Math.max(0, 5 - (lv.difficulty || 1)))}</div>
              <span>难度</span>
            </div>
          </div>

          <div class="detail-body">
            <div class="detail-left">
              <div class="detail-tagline">「${lv.tagline || ''}」</div>
              <div class="detail-brief">${(lv.brief || '').replace(/\n/g, '<br>')}</div>
              ${mech ? `
                <div class="detail-mech">
                  <span class="mech-badge">特殊机制</span>
                  <b>${mech.title}</b>
                  <p>${(mech.guide || '').replace(/\n/g, '<br>')}</p>
                </div>` : ''}
              <div class="detail-seeds">
                <span class="label">可用水稻（${(lv.seeds || []).length}）· 进入后自选最多 10 种上阵</span>
                <div class="seed-list">${seeds}</div>
              </div>
            </div>
            <div class="detail-right">
              <div class="enemies-title">本关敌人</div>
              <div class="enemies-grid">${enemies}</div>
              ${isBoss ? `<div class="boss-note">⚠ 本关有 Boss：${lv.boss ? lv.boss.name : '未知'}</div>` : ''}
              ${lv.weather === 'rain' ? '<div class="boss-note rain">🌧 雷雨天气：注意打雷音效与天雷</div>' : ''}
            </div>
          </div>

        `,
        footerHtml: `
          <div class="detail-foot">
            <label class="skip-toggle"><input type="checkbox" id="skipStory"> 跳过本关剧情（直接开打）</label>
            ${p.cleared ? `<span class="detail-best">最佳成绩 ${p.best || 0}</span>` : ''}
          </div>
        `,
        buttons: [
          { label: '看图鉴', cls: 'ghost', onClick: () => {
            SG.App.go('bestiary', { focus: (lv.enemies || [])[0] });
          } },
          { label: '进入关卡', cls: 'primary', onClick: (api2) => {
            const skip = api.el.querySelector('#skipStory') && api.el.querySelector('#skipStory').checked;
            SG.Audio.sfx('whistle');
            api.close();
            SG.App.go('lineup', { level: lv, mode: 'story', skipStory: !!skip });
          } },
        ],
      });

      // 画敌人缩略图
      api.el.querySelectorAll('canvas[data-z]').forEach(cv => {
        const ctx = cv.getContext('2d');
        this.paintThumb(ctx, cv.width, cv.height, cv.dataset.z, parseInt(cv.dataset.hue, 10) || 90);
      });

    },

    update(dt) { this.time += dt; },

    render(ctx) {
      // 背景：柔和渐变 + 缓慢漂浮的谷粒
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#1d2a24'); g.addColorStop(.5, '#22352a'); g.addColorStop(1, '#16211b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      for (let i = 0; i < 30; i++) {
        const x = (i * 137 + this.time * 10) % SG.W;
        const y = (i * 89 + this.time * 16) % SG.H;
        ctx.save();
        ctx.globalAlpha = .06 + .04 * Math.sin(this.time + i);
        D.grain(ctx, x, y, 4, 9, this.time * .3 + i, '#cde8a0', null);
        ctx.restore();
      }
    },
  };

  SG.Scenes.levels = LevelSelect;
})(window.SG);
