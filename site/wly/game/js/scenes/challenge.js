/* =========================================================================
 * 神农大战绿豆 · 挑战模式（大 Boss 专属）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, e = SG.esc;

  SG.Scenes = SG.Scenes || {};

  SG.Scenes.challenge = {
    name: 'challenge',
    time: 0,
    enter() {
      this.time = 0;
      const dom = document.getElementById('scene-challenge');
      dom.innerHTML = `
        <div class="sub-wrap challenge-wrap">
          <header class="screen-head">
            <button class="back-btn" id="chBack">‹ 返回更多模式</button>
            <div class="head-titles">
              <h1>挑战模式</h1>
              <p>大 Boss 只会出现在这里。击败后按用时记入挑战榜，同名合并取最快。</p>
            </div>
            <button class="back-btn" id="chBoard">挑战榜 ›</button>
          </header>
          <div class="challenge-grid">
            ${SG.CHALLENGES.map(c => {
              const def = SG.ZOMBIES[c.bossId] || {};
              const cls = SG.qualityOf(def.zclass || 'miniBoss');
              return `<button class="challenge-card" data-id="${c.id}" style="--q:${cls.color}">
                <div class="ch-canvas"><canvas width="200" height="200" data-boss="${c.bossId}"></canvas></div>
                <div class="ch-type" style="color:${cls.color}">${cls.name}</div>
                <div class="ch-name">${e(c.title)}</div>
                <div class="ch-sub">${e(c.subtitle)}</div>
                <div class="ch-tag">${e(c.tagline)}</div>
                <div class="ch-foot"><span>推荐难度 ${'★'.repeat(c.difficulty)}</span><span>${c.boss.phases || 1} 阶段</span></div>
              </button>`;
            }).join('')}
          </div>
          <div class="modes-foot">
            <span>神威大绿豆的专属关卡素材待作者提供；当前使用程序化绘制的专属 Boss 与专属关卡。</span>
          </div>
        </div>`;
      dom.classList.add('active');
      this.dom = dom;
      dom.querySelector('#chBack').addEventListener('click', () => SG.App.go('modes'));
      dom.querySelector('#chBoard').addEventListener('click', () => SG.UI.openBoard('challenge'));
      dom.querySelectorAll('canvas[data-boss]').forEach(cv => this.drawThumb(cv));
      dom.querySelectorAll('.challenge-card').forEach(card => {
        card.addEventListener('click', () => { SG.Audio.sfx('click'); this.openDetail(card.dataset.id); });
      });
      SG.App.showScreen('challenge');
      SG.Audio.music('tense');
      // 开发用：?screen=challenge&detail=CH_shenwei 直接打开详情
      try {
        const d = new URLSearchParams(location.search).get('detail');
        if (d && SG.getChallenge(d)) this.openDetail(d);
      } catch (err) { }
    },
    exit() { if (this.dom) this.dom.classList.remove('active'); },
    update(dt) { this.time += dt; },
    render(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, SG.H);
      g.addColorStop(0, '#2a1b1b'); g.addColorStop(.5, '#1b1418'); g.addColorStop(1, '#120d10');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SG.W, SG.H);
      ctx.save(); ctx.globalAlpha = .07;
      for (let i = 0; i < 16; i++) {
        ctx.beginPath(); ctx.arc((i * 211 + this.time * 9) % SG.W, 120 + (i * 73) % 560, 40 + (i % 4) * 20, 0, 7);
        ctx.fillStyle = i % 2 ? '#ffd166' : '#ff6b4a'; ctx.fill();
      }
      ctx.restore();
    },
    drawThumb(cv) {
      const ctx = cv.getContext('2d');
      const id = cv.dataset.boss;
      ctx.clearRect(0, 0, 200, 200);
      const g = ctx.createRadialGradient(100, 120, 10, 100, 120, 110);
      g.addColorStop(0, 'rgba(255,214,120,.20)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 200, 200);
      ctx.save();
      ctx.beginPath(); ctx.ellipse(100, 174, 62, 15, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
      const zdef = SG.ZOMBIES[id] || {};
      const sc = Math.min(1.25, 170 / (240 * (zdef.scale || 1.5)));
      ctx.translate(100, 178);
      ctx.scale(sc * 1.75, sc * 1.75);
      try { SG.Art.drawZombie(ctx, id, 0, 0, this.time, { scale: 1, walk: 0 }); } catch (err) { }
      ctx.restore();
    },
    openDetail(id) {
      const c = SG.getChallenge(id);
      if (!c) return;
      const def = SG.ZOMBIES[c.bossId] || {};
      const list = SG.Store.top('challenge', 20).filter(b => b.boss === c.bossId || b.boss === def.name || b.boss === '全部');
      const best = list[0];
      const me = SG.Store.account ? SG.Store.account.name : '';
      const my = list.find(b => b.name === me);
      SG.UI.modal({
        cls: 'challenge-modal', ribbon: c.chapter, title: c.title, subtitle: c.subtitle,
        html: `
          <div class="ch-detail">
            <div class="ch-brief">${e(c.brief).replace(/\n/g, '<br>')}</div>
            <div class="ch-detail-stats">
              <div><span>${SG.qualityOf(def.zclass).name}</span><b>Boss 品质</b></div>
              <div><span>${c.boss.phases || 1}</span><b>阶段</b></div>
              <div><span>${c.boss ? c.boss.hp : '-'}</span><b>生命</b></div>
              <div><span>${best ? U.timeStr(best.time) : '—'}</span><b>最佳用时 · ${best ? e(best.name) : '暂无'}</b></div>
            </div>
            <div class="ch-detail-enemies">
              ${c.enemies.map(id => { const z = SG.ZOMBIES[id]; return z ? `<span class="enemy-chip">${e(z.short || z.name)}</span>` : ''; }).join('')}
            </div>
            ${my ? `<div class="settings-note">我的最佳：${U.timeStr(my.time)}（${e(my.bossName || '')}）</div>` : ''}
            <div class="settings-note">可用全部 44 种水稻（含隐藏以外的所有卡牌），每关初始 350 烤鸡。</div>
          </div>`,
        buttons: [
          { label: '开始挑战', cls: 'primary', onClick: () => { SG.UI.closeAll(); SG.App.go('lineup', { level: c, mode: 'challenge', skipStory: true, extra: { challengeBoss: c.bossId } }); } },
          { label: '关闭', cls: 'ghost' },
        ],
        width: '620px',
      });
    },
  };
})(window.SG);
