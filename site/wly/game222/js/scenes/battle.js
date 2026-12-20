/* =========================================================================
 * 神农大战绿豆 · 战斗场景（剧情 / 无尽 共用）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D;
  const DEV = (function () {
    try { return new URLSearchParams(location.search); } catch (e) { return { get() { return null; } }; }
  })();

  SG.Scenes = SG.Scenes || {};

  const BattleScene = {
    name: 'battle',

    enter(opts) {
      this.opts = opts || {};
      this.destroyed = false;
      // 关掉其它 DOM 场景层（选关 / 无尽 / 图鉴），否则会盖住战场
      SG.App.showScreen(null);
      this.level = this.opts.level;
      this.mode = this.opts.mode || 'story';
      this.canvas = SG.App.canvas;
      this.ctx = SG.App.ctx;
      this.bgKey = this.level.scene || 'gate';
      this.phase = 'intro';
      this.dialogOpen = false;
      this.beatTimer = 0;
      this.played = {};
      this.rain = this.level.weather === 'rain';
      this.time = 0;
      this.resultShown = false;

      this.battle = new SG.Battle(this.canvas, {
        level: this.level,
        mode: this.mode,
        onEnd: (r) => this.onBattleEnd(r),
        onEvent: (e) => this.onBattleEvent(e),
      });
      if (this.mode === 'endless') {
        this.battle.endless = true;
        this.battle.endlessMult = 1;
      }
      this.battle.paused = true;

      if (this.mode === 'story' && SG.Store.settings.showGuides) {
        SG.Store.see && SG.Store.see(this.level.id);
      }

      // 演出
      if (this.opts.skipStory || this.mode === 'endless') {
        this.beginBattle();
      } else {
        this.playSection(this.sectionName('intro'), (reason) => this.beginBattle());
      }
    },

    /** 取配置里约定的剧本段落名（intro/win/lose） */
    sectionName(key) {
      const d = (this.level && this.level.dialog) || {};
      const def = { intro: '开场', win: '胜利', lose: '失败' }[key];
      return d[key] || def;
    },

    exit() {
      this.destroyed = true;
      SG.Dialogue.hide();
      SG.UI.closeAll();
      if (this.battle) { this.battle.paused = true; this.battle.destroyed = true; this.battle = null; }
      this.unbindKeys();
    },

    /* ================================================================
     * 剧情
     * ================================================================ */
    playSection(name, done) {
      // 开发用：跳过结算对话，直接看结果弹窗
      if (DEV.get('skipdlg') === '1' && this.phase === 'end') { if (done) done('skip'); return; }
      const items = SG.Levels.section(this.level, name);
      if (!items || !items.length) { if (done) done('none'); return; }
      this.dialogOpen = true;
      if (this.battle) this.battle.paused = true;
      SG.Dialogue.play(items, {
        bg: this.bgKey,
        onRain: (on) => { this.rain = on; },
        onEnd: (reason) => {
          this.dialogOpen = false;
          if (reason === 'skip') {
            // 跳过时执行段落里的 @battle 标记（保证能进战斗）
            const hasBattle = items.some(it => it.type === 'dir' && it.name === 'battle');
            if (!hasBattle && this.phase === 'intro') { if (done) done('skip'); return; }
          }
          if (done) done(reason);
        },
      });
    },

    beginBattle() {
      if (this.phase === 'battle') return;
      this.phase = 'battle';
      this.battle.paused = true;
      // 机制引导 + 情报
      if (this.mode === 'story' && this.level.mechanic && this.level.mechanic.id !== 'none' && DEV.get('noguide') !== '1') {
        this.showGuide(false, () => this.startBattle());
      } else {
        this.startBattle();
      }
    },

    startBattle() {
      this.phase = 'battle';
      this.battle.paused = false;
      if (!this.battle.t) this.battle.start();
      else this.battle.paused = false;
      SG.UI.toast('开战！', '#ffd166', 1.2);
      // 开发用：快速触发结算 / 弹窗
      const simTicks = parseInt(DEV.get('sim') || '0', 10) || 0;
      if (simTicks > 0) {
        for (let i = 0; i < simTicks && this.battle.state === 'playing'; i++) {
          this.battle.update(1 / 60);
        }
      }
      if (DEV.get('boss') === '1' && this.battle) { this.battle.spawnZombie('mung_doctor', 2, { hp: 14000, rawHp: true }); }
      if (DEV.get('win') === '1') setTimeout(() => { if (this.battle && this.battle.state === 'playing') this.battle.win(); }, 700);
      if (DEV.get('lose') === '1') setTimeout(() => { if (this.battle && this.battle.state === 'playing') this.battle.lose(); }, 700);
      if (DEV.get('modal') === 'code') setTimeout(() => this.openCode(), 900);
      if (DEV.get('modal') === 'pause') setTimeout(() => this.openPause(), 900);
      if (DEV.get('modal') === 'guide') setTimeout(() => this.showGuide(true, null), 900);
    },

    showGuide(midBattle, onClose) {
      const m = this.level.mechanic;
      const guide = (m.guide || '').replace(/\n/g, '<br>');
      const enemyList = (this.level.enemies || []).map(id => {
        const z = SG.ZOMBIES[id];
        return z ? `<span class="enemy-chip">${z.short || z.name}</span>` : '';
      }).join('');
      const api = SG.UI.modal({
        cls: 'guide-modal',
        ribbon: midBattle ? '战场情报' : '本关机制',
        title: m.title || '特殊机制',
        subtitle: m.short || '',
        html: `
          <div class="guide-body">
            <div class="guide-icon">⚡</div>
            <div class="guide-text">${guide}</div>
          </div>
          <div class="guide-enemies">
            <span class="guide-label">本关敌人</span>
            ${enemyList || '<span class="enemy-chip">无</span>'}
          </div>
        `,
        buttons: [{ label: midBattle ? '知道了' : '开始战斗', cls: 'primary', onClick: () => { if (onClose) onClose(); } }],
        closable: false,
        width: '560px',
      });
      SG.Audio.sfx('magic');
      return api;
    },

    /* ================================================================
     * 战斗事件
     * ================================================================ */
    onBattleEvent(e) {
      if (e.type === 'pause') this.openPause();
      else if (e.type === 'openCode') this.openCode();
      else if (e.type === 'mechanic') this.showGuide(true, null);
      else if (e.type === 'plant') { /* 可埋彩蛋 */ }
    },

    openPause() {
      if (this.battle) this.battle.paused = true;
      const s = SG.Store.settings;
      const api = SG.UI.modal({
        title: '暂停',
        subtitle: this.level.title,
        html: `
          <div class="pause-list">
            <label class="switch-row"><span>音乐</span><input type="checkbox" id="optMusic" ${s.music ? 'checked' : ''}></label>
            <label class="switch-row"><span>音效</span><input type="checkbox" id="optSfx" ${s.sfx ? 'checked' : ''}></label>
            <label class="switch-row"><span>机制提示</span><input type="checkbox" id="optGuide" ${s.showGuides ? 'checked' : ''}></label>
          </div>
        `,
        buttons: [
          { label: '继续战斗', cls: 'primary', onClick: () => { if (this.battle) this.battle.paused = false; } },
          { label: '重新开始', cls: 'ghost', onClick: () => { this.restart(); } },
          { label: '投降返回', cls: 'danger', onClick: () => { SG.App.go(this.mode === 'endless' ? 'endless' : 'levels'); } },
        ],
        onClose: () => {
          if (this.battle && this.battle.state === 'playing' && !this.dialogOpen) this.battle.paused = false;
          const m = document.getElementById('optMusic'), sf = document.getElementById('optSfx'), gd = document.getElementById('optGuide');
          if (m) s.music = m.checked;
          if (sf) s.sfx = sf.checked;
          if (gd) s.showGuides = gd.checked;
          SG.Store.saveSettings();
          SG.Audio.setSfxEnabled(s.sfx);
          SG.Audio.setMusicEnabled(s.music);
          if (s.music) SG.Audio.music(this.battle && this.battle.level ? this.battle.level.bgm : 'school');
          else SG.Audio.music(null);
        },
        width: '420px',
        closable: true,
      });
      const m = api.el.querySelector('#optMusic'), sf = api.el.querySelector('#optSfx');
      if (m) m.addEventListener('change', () => { SG.Audio.setMusicEnabled(m.checked); if (!m.checked) SG.Audio.music(null); else SG.Audio.music(this.level.bgm); });
      if (sf) sf.addEventListener('change', () => SG.Audio.setSfxEnabled(sf.checked));
    },

    openCode() {
      if (this.battle) this.battle.paused = true;
      const api = SG.UI.modal({
        title: '兑换码',
        subtitle: '福中的规矩：只要你有章，什么都能进去。',
        html: `
          <div class="code-box">
            <input id="codeInput" class="code-input" placeholder="在这里输入…" maxlength="24" autocomplete="off">
            <div class="code-msg" id="codeMsg"></div>
            <div class="code-hint">提示：这里是福中，试试“我是神农666”。</div>
          </div>
        `,
        buttons: [
          {
            label: '兑换', cls: 'primary', close: false,
            onClick: () => {
              const inp = document.getElementById('codeInput');
              const msg = document.getElementById('codeMsg');
              const r = this.battle.redeemCode(inp.value);
              msg.textContent = r.msg;
              msg.className = 'code-msg ' + (r.ok ? 'ok' : 'bad');
              SG.Audio.sfx(r.ok ? 'magic' : 'error');
              // 兑换成功后卡片已由 redeemCode 直接加进卡槽，HUD 会自动重排
            },
          },
          { label: '关闭', cls: 'ghost' },
        ],
        onClose: () => {
          if (this.battle && this.battle.state === 'playing' && !this.dialogOpen) this.battle.paused = false;
        },
        width: '440px',
      });
      setTimeout(() => { const i = document.getElementById('codeInput'); if (i) i.focus(); }, 120);
    },

    /* ================================================================
     * 结束
     * ================================================================ */
    onBattleEnd(res) {
      if (!this.battle || this.destroyed) return;
      if (this.resultShown) return;
      if (this.mode === 'endless') { this.onEndlessEnd(res); return; }
      const cleared = res.result === 'win';
      if (cleared) {
        SG.Store.markCleared(this.level.id, res.score);
        SG.Audio.sfx('win');
      }
      this.phase = 'end';
      const section = this.sectionName(cleared ? 'win' : 'lose');
      this.playSection(section, () => this.showResult(res));
    },

    showResult(res) {
      if (this.resultShown) return;
      this.resultShown = true;
      const won = res.result === 'win';
      const lv = this.level;
      const idx = lv.index || 0;
      const next = SG.Levels.list.find(l => l.index === idx + 1);
      const html = `
        <div class="result-stats">
          <div class="stat"><span>得分</span><b>${res.score}</b></div>
          <div class="stat"><span>击杀</span><b>${res.kills}</b></div>
          <div class="stat"><span>剩余烤鸡</span><b>${Math.floor(res.sun)}</b></div>
        </div>
        <div class="result-quote">${won
          ? (['泰阁：收工。这个要赔多少钱？', '封蓝：记成损耗，不用赔。', '黄车：10:0。', '神农：我的水稻……赢了！'][Math.floor(Math.random() * 4)])
          : '王大：明天，叫家长。全部。'}</div>
      `;
      SG.UI.modal({
        cls: 'result-modal ' + (won ? 'win' : 'lose'),
        ribbon: won ? '通关' : '战败',
        icon: won ? '🌾' : '🥶',
        title: won ? '神农的胜利' : '水稻全军覆没',
        subtitle: `${lv.chapter || ''} · ${lv.title || ''}`,
        html,
        buttons: won ? [
          next ? { label: '下一关', cls: 'primary', onClick: () => SG.App.go('battle', { level: next }) } : null,
          { label: '再打一次', cls: 'ghost', onClick: () => this.restart() },
          { label: '返回选关', cls: 'ghost', onClick: () => SG.App.go('levels') },
        ].filter(Boolean) : [
          { label: '重试', cls: 'primary', onClick: () => this.restart() },
          { label: '返回选关', cls: 'ghost', onClick: () => SG.App.go('levels') },
        ],
        closable: false,
        width: '520px',
      });
      if (won) this.confetti();
    },

    confetti() {
      const b = this.battle;
      if (!b) return;
      for (let i = 0; i < 60; i++) {
        b.fx.spawn({
          x: U.rand(0, SG.W), y: U.rand(-100, 100),
          vx: U.rand(-60, 60), vy: U.rand(60, 220),
          life: U.rand(1.2, 2.6), size: U.rand(4, 9),
          color: U.pick(['#ffd166', '#8ed44f', '#ff8ad8', '#9be7ff', '#fff']),
          shape: 'square', gravity: 60, drag: .99, spin: U.rand(-6, 6), rot: U.rand(0, 6),
        });
      }
      b.fx.flash('#fff', .3);
    },

    /* ================================================================
     * 无尽
     * ================================================================ */
    onEndlessEnd(res) {
      this.phase = 'end';
      const score = this.battle.score;
      const rec = SG.Store.getRecord();
      const isNew = score > rec.score;
      if (isNew) {
        SG.UI.modal({
          cls: 'record-modal',
          ribbon: '新纪录',
          title: '最强神农',
          subtitle: `本局得分 ${score}，打破了 ${rec.name} 的 ${rec.score} 分。`,
          html: `<div class="record-input"><input id="recordName" maxlength="12" placeholder="留下你的名号" value="无名神农"></div>`,
          buttons: [{
            label: '记入排行榜', cls: 'primary', close: false,
            onClick: () => {
              const inp = document.getElementById('recordName');
              const name = (inp && inp.value.trim()) || '无名神农';
              SG.Store.setRecord(score, name);
              document.querySelectorAll('.ui-modal-wrap').forEach(w => w.remove());
              this.showEndlessResult(score, true, name);
            },
          }, {
            label: '算了', cls: 'ghost', onClick: () => this.showEndlessResult(score, false, ''),
          }],
          closable: false, width: '460px',
        });
      } else {
        this.showEndlessResult(score, false, '');
      }
    },

    showEndlessResult(score, isNew, name) {
      const board = SG.Store.loadBoard().slice(0, 5);
      const html = `
        <div class="result-stats">
          <div class="stat"><span>本局得分</span><b>${score}</b></div>
          <div class="stat"><span>最高纪录</span><b>${SG.Store.getRecord().score}</b></div>
          <div class="stat"><span>波次</span><b>${this.battle ? this.battle.waveIndex : 0}</b></div>
        </div>
        <div class="mini-board">
          <div class="mini-board-title">最强神农 · 排行榜</div>
          ${board.map((b, i) => `<div class="mini-row"><span class="rank r${i + 1}">${i + 1}</span><span class="nm">${b.name}</span><span class="sc">${b.score}</span></div>`).join('')}
        </div>
        <div class="result-quote">${isNew ? '封蓝：这分数……记我账上。' : '泰阁：失败也是一种数据。'}</div>
      `;
      this.resultShown = true;
      SG.UI.modal({
        cls: 'result-modal lose',
        ribbon: isNew ? '新纪录' : '记录',
        icon: '🀄',
        title: '无尽模式结束',
        subtitle: '福中不会放学，只会加分。',
        html,
        buttons: [
          { label: '再来一局', cls: 'primary', onClick: () => SG.App.go('endless') },
          { label: '导出 record.txt', cls: 'ghost', onClick: () => { SG.Store.downloadRecord(); return false; } },
          { label: '返回首页', cls: 'ghost', onClick: () => SG.App.go('home') },
        ],
        closable: false, width: '520px',
      });
    },

    restart() {
      SG.UI.closeAll();
      SG.Dialogue.hide();
      SG.App.go('battle', { level: this.level, mode: this.mode, skipStory: true });
    },

    /* ================================================================
     * 主循环
     * ================================================================ */
    update(dt) {
      this.time += dt;
      if (SG.Dialogue.active) {
        SG.Dialogue.update(dt);
        if (this.battle) this.battle.paused = true;
        return;
      }
      if (!this.battle) return;
      this.battle.update(dt);

      // 中途剧情
      if (this.phase === 'battle' && this.battle.state === 'playing' && !this.dialogOpen && DEV.get('nobeat') !== '1') {
        const beats = (this.level.dialog && this.level.dialog.beats) || [];
        for (let i = 0; i < beats.length; i++) {
          const b = beats[i];
          if (!this.played[i] && this.battle.t >= b.t) {
            this.played[i] = true;
            this.battle.paused = true;
            this.dialogOpen = true;
            this.playSection(b.section, () => {
              this.dialogOpen = false;
              if (this.battle && this.battle.state === 'playing') this.battle.paused = false;
            });
            break;
          }
        }
      }

      // 无尽模式：分数阈值提示
      if (this.mode === 'endless' && this.battle && this.battle.state === 'playing') {
        const th = Math.floor(this.battle.score / 5000);
        if (th > (this.endlessTh || 0)) {
          this.endlessTh = th;
          SG.UI.banner('绿豆变强了！', `分数突破 ${th * 5000}：全体绿豆血量 +${th * 20}%，伤害 +${th * 20}%`);
          this.battle.endlessMult = 1 + th * .2;
          SG.Audio.sfx('bossRoar');
          this.battle.shake(10);
        }
      }
    },

    render(ctx) {
      const storyKey = (this.phase === 'intro' || this.dialogOpen) && SG.Dialogue.bg
        ? SG.Dialogue.bg : this.bgKey;
      if (this.phase === 'intro') {
        SG.Art.drawStoryBg(ctx, storyKey || 'gate', this.time);
        // 气氛粒子
        ctx.save();
        for (let i = 0; i < 18; i++) {
          const x = (i * 137 + this.time * 12) % SG.W;
          const y = (i * 89 + this.time * 18) % SG.H;
          ctx.globalAlpha = .18 + .12 * Math.sin(this.time + i);
          ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, 7);
          ctx.fillStyle = '#fff7d0'; ctx.fill();
        }
        ctx.restore();
        if (this.rain) {
          if (!this._rainInit) { this.battle.fx.initRain(120); this._rainInit = true; }
          this.battle.fx.updateRain(1 / 60, 1);
          this.battle.fx.renderRain(ctx, 1);
        }
        return;
      }
      if (this.battle) this.battle.render();
      if (this.dialogOpen) {
        ctx.save();
        ctx.fillStyle = 'rgba(10,8,6,.28)';
        ctx.fillRect(0, 0, SG.W, SG.H);
        ctx.restore();
      }
    },

    /* ================================================================
     * 输入
     * ================================================================ */
    onPointerDown(e) {
      if (SG.Dialogue.active) return;
      if (this.battle) this.battle.onPointerDown(e);
    },
    onPointerMove(e) {
      if (this.battle) this.battle.onPointerMove(e);
    },
    onPointerUp(e) {
      if (this.battle) this.battle.onPointerUp(e);
    },
    bindInput() {
      if (this._keys) return;
      this._keys = (e) => {
        if (SG.Dialogue.active) return;
        if (!this.battle) return;
        if (e.key === 'Escape') { e.preventDefault(); this.openPause(); return; }
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) {
          const card = this.battle.cards[n - 1];
          if (card) {
            if (card.cd > 0 || (card.cost > this.battle.sun && !card.special)) { SG.Audio.sfx('error'); return; }
            this.battle.selectedCard = card;
            this.battle.drag = null;
            SG.Audio.sfx('click');
          }
        }
      };
      window.addEventListener('keydown', this._keys);
    },
    unbindKeys() {
      if (this._keys) window.removeEventListener('keydown', this._keys);
      this._keys = null;
    },
  };

  SG.Scenes.battle = BattleScene;
})(window.SG);
