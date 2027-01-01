/* =========================================================================
 * 神农大战绿豆 · 战斗场景 v2.0
 * 模式：story / endless / challenge / entertainment（gift chains）/ duel
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, e = SG.esc;
  const DEV = (function () {
    try { return new URLSearchParams(location.search); } catch (e) { return { get() { return null; } }; }
  })();

  SG.Scenes = SG.Scenes || {};

  const BattleScene = {
    name: 'battle',

    enter(opts) {
      this.opts = opts || {};
      this.destroyed = false;
      SG.App.showScreen(null);
      this.level = this.opts.level;
      this.mode = this.opts.mode || 'story';
      this.extra = this.opts.extra || {};
      this.canvas = SG.App.canvas;
      this.ctx = SG.App.ctx;
      this.bgKey = this.level.scene || 'gate';
      this.phase = 'intro';
      this.dialogOpen = false;
      this.played = {};
      this.rain = this.level.weather === 'rain';
      this.time = 0;
      this.resultShown = false;
      this.lineup = (this.opts.lineup && this.opts.lineup.length) ? this.opts.lineup.slice(0, 10) : null;

      this.battle = new SG.Battle(this.canvas, {
        level: this.level, mode: this.mode, extra: this.extra, lineup: this.lineup,
        onEnd: (r) => this.onBattleEnd(r),
        onEvent: (e) => this.onBattleEvent(e),
        onDialogueLog: null,
      });
      if (this.mode === 'endless') {
        this.battle.endless = true;
        this.battle.endlessMult = 1;
      }
      this.battle.paused = true;
      this.bindInput();

      const needStory = this.mode === 'story' && !this.opts.skipStory;
      if (needStory) {
        this.playSection(this.sectionName('intro'), () => this.beginBattle());
      } else {
        this.beginBattle();
      }
    },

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
      if (DEV.get('skipdlg') === '1' && this.phase === 'end') { if (done) done('skip'); return; }
      const lv = this.level;
      let items = null;
      if (lv && lv._script) items = SG.Levels.section(lv, name);
      if (!items || !items.length) { if (done) done('none'); return; }
      this.dialogOpen = true;
      if (this.battle) this.battle.paused = true;
      SG.Dialogue.play(items, {
        bg: this.bgKey,
        levelId: lv.id, section: name,
        onRain: (on) => { this.rain = on; },
        onEnd: (reason) => {
          this.dialogOpen = false;
          if (done) done(reason);
        },
      });
    },

    beginBattle() {
      if (this.phase === 'battle') return;
      this.phase = 'battle';
      this.battle.paused = true;
      const lv = this.level;
      const hasMech = lv.mechanic && lv.mechanic.id !== 'none';
      if (this.mode === 'story' && hasMech && DEV.get('noguide') !== '1') {
        this.showGuide(false, () => this.startBattle());
      } else if (this.mode === 'challenge' && DEV.get('noguide') !== '1') {
        this.startBattle();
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
        for (let i = 0; i < simTicks && this.battle.state === 'playing'; i++) this.battle.update(1 / 60);
      }
      if (DEV.get('boss') === '1' && this.battle) this.battle.spawnZombie('mung_doctor', 2, { hp: 14000, rawHp: true });
      const bt = DEV.get('bosstype');
      if (bt && SG.ZOMBIES[bt] && this.battle) { this.battle.spawnZombie(bt, 2, { rawHp: true }); this.battle.challengeBossId = bt; this.battle.bossSpawned = true; this.battle.spawnStop = true; }
      if (DEV.get('win') === '1') setTimeout(() => { if (this.battle && this.battle.state === 'playing') this.battle.win(); }, 700);
      if (DEV.get('lose') === '1') setTimeout(() => { if (this.battle && this.battle.state === 'playing') this.battle.lose(); }, 700);
      if (DEV.get('modal') === 'code') setTimeout(() => this.openCode(), 900);
      if (DEV.get('modal') === 'pause') setTimeout(() => this.openPause(), 900);
      if (DEV.get('modal') === 'guide') setTimeout(() => this.showGuide(true, null), 900);
    },

    showGuide(midBattle, onClose) {
      const m = this.level.mechanic;
      if (!m) { if (onClose) onClose(); return null; }
      const guide = (m.guide || '').replace(/\n/g, '<br>');
      const enemyList = (this.level.enemies || []).map(id => {
        const z = SG.ZOMBIES[id];
        return z ? `<span class="enemy-chip">${z.short || z.name}</span>` : '';
      }).join('');
      const api = SG.UI.modal({
        cls: 'guide-modal', ribbon: midBattle ? '战场情报' : '本关机制',
        title: m.title || '特殊机制', subtitle: m.short || '',
        html: `<div class="guide-body"><div class="guide-icon">⚡</div><div class="guide-text">${guide}</div></div>
          <div class="guide-enemies"><span class="guide-label">本关敌人</span>${enemyList || '<span class="enemy-chip">无</span>'}</div>`,
        buttons: [{ label: midBattle ? '知道了' : '开始战斗', cls: 'primary', onClick: () => { if (onClose) onClose(); } }],
        closable: false, width: '560px',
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
    },

    openPause() {
      if (this.battle) this.battle.paused = true;
      const s = SG.Store.settings;
      const api = SG.UI.modal({
        title: '暂停', subtitle: this.level.title,
        html: `
          <div class="pause-list">
            <label class="switch-row"><span>音乐</span><input type="checkbox" id="optMusic" ${s.music ? 'checked' : ''}></label>
            <label class="switch-row"><span>音效</span><input type="checkbox" id="optSfx" ${s.sfx ? 'checked' : ''}></label>
            <label class="switch-row"><span>机制提示</span><input type="checkbox" id="optGuide" ${s.showGuides ? 'checked' : ''}></label>
          </div>
          ${this.mode === 'duel' ? '<div class="settings-note">对掏模式：P1 用鼠标/1-9；P2 拖动底部绿豆卡槽到任意行，或用 A/D 选豆、W/S 选行、空格部署。15 分钟到点水稻胜，绿豆突破底线绿豆胜。</div>' : ''}
        `,
        buttons: [
          { label: '继续战斗', cls: 'primary', onClick: () => { if (this.battle) this.battle.paused = false; } },
          ...(this.mode === 'duel' ? [{ label: '和平结束', cls: 'ghost', close: false, onClick: () => { this.peaceEnd(); } }] : []),
          { label: '重新开始', cls: 'ghost', onClick: () => { this.restart(); } },
          { label: this.mode === 'duel' ? '投降' : '投降返回', cls: 'danger', onClick: () => { this.surrender(); } },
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
        width: '440px', closable: true,
      });
      const m = api.el.querySelector('#optMusic'), sf = api.el.querySelector('#optSfx');
      if (m) m.addEventListener('change', () => { SG.Audio.setMusicEnabled(m.checked); if (!m.checked) SG.Audio.music(null); else SG.Audio.music(this.level.bgm); });
      if (sf) sf.addEventListener('change', () => SG.Audio.setSfxEnabled(sf.checked));
    },

    peaceEnd() {
      // 对掏“和平结束”：不判胜负，直接终止对局返回更多模式
      SG.UI.closeAll(); SG.Dialogue.hide();
      if (this.battle) { this.battle.paused = true; this.battle.destroyed = true; }
      SG.App.go('modes');
    },

    surrender() {
      if (this.mode === 'duel') { this.peaceEnd(); return; }
      if (this.mode === 'entertainment') {
        SG.UI.closeAll();
        this.battle && (this.battle.state = 'lost');
        this.onBattleEnd({ result: 'lose', score: this.battle ? this.battle.score : 0, kills: this.battle ? this.battle.kills : 0, sun: 0 });
        return;
      }
      if (this.mode === 'endless') {
        // 投降也按当前分数计入无尽榜（走正常结算流程：本地或全服）
        SG.UI.closeAll();
        if (this.battle && this.battle.state === 'playing') {
          this.battle.paused = true;
          this.onBattleEnd({ result: 'lose', score: this.battle.score, kills: this.battle.kills, sun: this.battle.sun, time: this.battle.t, mode: 'endless', surrendered: true });
        }
        return;
      }
      SG.UI.closeAll();
      if (this.mode === 'challenge') SG.App.go('challenge');
      else SG.App.go('levels');
    },

    openCode() {
      if (this.battle) this.battle.paused = true;
      SG.UI.modal({
        title: '兑换码', subtitle: '',
        html: `<div class="code-box"><input id="codeInput" class="code-input" placeholder="输入内容" maxlength="24" autocomplete="off"><div class="code-msg" id="codeMsg"></div></div>`,
        buttons: [
          {
            label: '使用', cls: 'primary', close: false,
            onClick: () => {
              const inp = document.getElementById('codeInput');
              const msg = document.getElementById('codeMsg');
              const r = this.battle.redeemCode(inp.value);
              msg.textContent = r.msg;
              msg.className = 'code-msg ' + (r.ok ? 'ok' : 'bad');
              SG.Audio.sfx(r.ok ? 'magic' : 'error');
            },
          },
          { label: '关闭', cls: 'ghost' },
        ],
        onClose: () => { if (this.battle && this.battle.state === 'playing' && !this.dialogOpen) this.battle.paused = false; },
        width: '440px',
      });
      setTimeout(() => { const i = document.getElementById('codeInput'); if (i) i.focus(); }, 120);
    },

    /* ================================================================
     * 结算
     * ================================================================ */
    onBattleEnd(res) {
      if (!this.battle || this.destroyed) return;
      if (this.resultShown) return;
      if (this.mode === 'endless') { this.onEndlessEnd(res); return; }
      if (this.mode === 'challenge') { this.onChallengeEnd(res); return; }
      if (this.mode === 'entertainment') { this.onEntertainmentEnd(res); return; }
      if (this.mode === 'duel') { this.onDuelEnd(res); return; }
      // story
      const cleared = res.result === 'win';
      if (cleared) {
        const r = SG.Store.markCleared(this.level.id, res.score);
        SG.Audio.sfx('win');
        if (SG.Store.remote && SG.Store.account && SG.Store.account.token) {
          // 全服模式：首通 500 种子由服务器判定并发放（换设备也不会重复领）
          SG.Store.remoteStoryClear(this.level.id, res.score).then(j => {
            if (j.first && j.seedsAdded) setTimeout(() => SG.UI.toast('首次通关奖励：水稻种子 +' + j.seedsAdded, '#ffd166', 2.2), 600);
          }).catch(() => { });
        } else if (r && r.seeds) setTimeout(() => SG.UI.toast('首次通关奖励：水稻种子 +' + r.seeds, '#ffd166', 2.2), 600);
      }
      this.phase = 'end';
      this.playSection(this.sectionName(cleared ? 'win' : 'lose'), () => this.showResult(res));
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
          : '王大：复读一年。全部。'}</div>
      `;
      SG.UI.modal({
        cls: 'result-modal ' + (won ? 'win' : 'lose'), ribbon: won ? '通关' : '战败', icon: won ? '🌾' : '🥶',
        title: won ? '神农的胜利' : '水稻全军覆没', subtitle: `${lv.chapter || ''} · ${lv.title || ''}`, html,
        buttons: won ? [
          next ? { label: '下一关', cls: 'primary', onClick: () => SG.App.go('lineup', { level: next, mode: 'story' }) } : null,
          { label: '再打一次', cls: 'ghost', onClick: () => this.restart() },
          { label: '返回选关', cls: 'ghost', onClick: () => SG.App.go('levels') },
        ].filter(Boolean) : [
          { label: '重试', cls: 'primary', onClick: () => this.restart() },
          { label: '返回选关', cls: 'ghost', onClick: () => SG.App.go('levels') },
        ],
        closable: false, width: '520px',
      });
      if (won) this.confetti();
    },

    confetti() {
      const b = this.battle;
      if (!b) return;
      for (let i = 0; i < 60; i++) {
        b.fx.spawn({ x: U.rand(0, SG.W), y: U.rand(-100, 100), vx: U.rand(-60, 60), vy: U.rand(60, 220), life: U.rand(1.2, 2.6), size: U.rand(4, 9), color: U.pick(['#ffd166', '#8ed44f', '#ff8ad8', '#9be7ff', '#fff']), shape: 'square', gravity: 60, drag: .99, spin: U.rand(-6, 6), rot: U.rand(0, 6) });
      }
      b.fx.flash('#fff', .3);
    },

    /* ---------------- 昵称提交（注册玩家自动使用账号昵称） ---------------- */
    askName(title, subtitle, onSubmit, onCancel) {
      const acct = SG.Store.getAccountInfo();
      if (acct) { onSubmit(acct.name); return; }
      SG.UI.modal({
        cls: 'record-modal', ribbon: '排行榜', title, subtitle,
        html: `<div class="record-input"><input id="recordName" maxlength="12" placeholder="留下你的名号" value="无名神农"></div>
               <div class="settings-note">注册账号后成绩会自动记入你的昵称，并获得水稻种子。</div>`,
        buttons: [
          {
            label: '记入排行榜', cls: 'primary', close: false,
            onClick: () => {
              const inp = document.getElementById('recordName');
              const name = (inp && inp.value.trim()) || '无名神农';
              document.querySelectorAll('.ui-modal-wrap').forEach(w => w.remove());
              onSubmit(name);
            },
          },
          { label: '不记了', cls: 'ghost', onClick: () => { if (onCancel) onCancel(); } },
        ],
        closable: false, width: '460px',
      });
    },

    /* ---------------- 无尽 ---------------- */
    async onEndlessEnd(res) {
      this.phase = 'end';
      const score = this.battle.score;
      if (SG.Store.remote) {
        try {
          const j = await SG.Store.remoteSubmit('endless', { score });
          const logged = !!SG.Store.account;
          const finalScore = (logged && j.finalScore != null) ? j.finalScore : score;
          if (logged) this._endlessReady = { finalScore, seeds: j.seedsAdded || 0 };
          this.showEndlessResult(finalScore, logged ? SG.Store.account.name : '无名神农', j.rank || 0, 0, j.seedsAdded || 0, !logged);
        } catch (e) {
          SG.UI.toast('全服排行榜同步失败：' + e.message + '（已用本地记录兜底）', '#ff9b9b', 2.2);
          this._localEndless(score, SG.Store.getAccountInfo());
        }
        return;
      }
      this._localEndless(score, SG.Store.getAccountInfo());
    },

    _localEndless(score, acct) {
      if (acct) {
        const rate = SG.Store.getSeedGainRate ? SG.Store.getSeedGainRate() : 1;
        const before = SG.Store.rankOf('endless', acct.name);
        const finalScore = score + (acct.endlessBonus || 0);
        SG.Store.submitEndless(acct.name, finalScore);
        const seeds = SG.Store.addSeeds(Math.floor(finalScore / 1000) * rate, '无尽模式');
        this.showEndlessResult(finalScore, acct.name, SG.Store.rankOf('endless', acct.name), before, seeds, false);
      } else {
        // 未登录：无需手动留名，直接记作「无名神农」；之后可在结算页登录把成绩归属到账号
        SG.Store.submitEndless('无名神农', score);
        this.showEndlessResult(score, '无名神农', SG.Store.rankOf('endless', '无名神农'), 0, 0, true);
      }
    },

    async loginToClaimEndless(score) {
      SG.UI.closeAll();
      SG.UI.loginPrompt(async (name) => {
        try {
          let seeds = 0, rank = 0, finalScore = score;
          if (SG.Store.remote) {
            // claimGuest：服务器把这条“无名神农”同成绩记录移除，只归到当前账号
            const j = await SG.Store.remoteSubmit('endless', { score, claimGuest: true, guestScore: score });
            seeds = j.seedsAdded || 0; rank = j.rank || 0;
            if (j.finalScore != null) finalScore = j.finalScore;
          } else {
            SG.Store.removeGuestEndlessLocal(score);
            const acct = SG.Store.getAccountInfo();
            finalScore = score + ((acct && acct.endlessBonus) || 0);
            const rate = SG.Store.getSeedGainRate ? SG.Store.getSeedGainRate() : 1;
            SG.Store.submitEndless(name, finalScore);
            seeds = SG.Store.addSeeds(Math.floor(finalScore / 1000) * rate, '无尽模式');
            rank = SG.Store.rankOf('endless', name);
          }
          this.resultShown = false;
          this.showEndlessResult(finalScore, name, rank, 0, seeds, false);
        } catch (e) { SG.UI.toast('成绩归属失败：' + e.message, '#ff9b9b', 2); }
      });
    },

    showEndlessResult(score, name, rank, beforeRank, seeds, guest) {
      this.resultShown = true;
      const board = SG.Store.top('endless', 5);
      const isNewBest = rank > 0 && (beforeRank === 0 || rank < beforeRank);
      const html = `
        <div class="result-stats">
          <div class="stat"><span>本局得分</span><b>${score}</b></div>
          <div class="stat"><span>高考分（1000:1）</span><b>${Math.floor(score / 1000)}</b></div>
          <div class="stat"><span>我的名次</span><b>${name && rank ? '#' + rank : '—'}</b></div>
          <div class="stat"><span>水稻种子</span><b>+${seeds}</b></div>
        </div>
        <div class="mini-board">
          <div class="mini-board-title">无尽榜 · TOP 5</div>
          ${board.map((b, i) => `<div class="mini-row ${b.name === name ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span><span class="nm">${e(b.name)}</span><span class="sc">${b.score}</span></div>`).join('')}
        </div>
        <div class="result-quote">${guest ? '未登录：成绩暂记为“无名神农”。在结算页登录账号后，可把这一局成绩归到自己名下（同成绩的无名记录会被移除）。' : (score >= 600000 ? '高考 600 分达成——王大已经在讲台上等你了。' : (isNewBest ? '封蓝：这分数……记我账上。' : '泰阁：失败也是一种数据。'))}</div>
      `;
      const buttons = [];
      if (guest) buttons.push({ label: '登录账号 · 归属成绩', cls: 'primary', close: false, onClick: () => { this.loginToClaimEndless(score); } });
      buttons.push({ label: '再来一局', cls: guest ? 'ghost' : 'primary', onClick: () => SG.App.go('endless') });
      buttons.push({ label: '导出 record.txt', cls: 'ghost', onClick: () => { SG.Store.downloadRecord(); return false; } });
      buttons.push({ label: '返回首页', cls: 'ghost', onClick: () => SG.App.go('home') });
      SG.UI.modal({
        cls: 'result-modal lose', ribbon: isNewBest ? '名次提升' : '记录', icon: '🀄',
        title: '无尽模式结束', subtitle: '福中不会放学，只会加分。' + (SG.Store.remote ? ' · 🌐 全服同步' : ''), html,
        buttons, closable: false, width: '540px',
      });
    },

    /* ---------------- 挑战 ---------------- */
    async onChallengeEnd(res) {
      this.phase = 'end';
      const bossId = res.bossId || this.battle.challengeBossId;
      const bossDef = SG.ZOMBIES[bossId] || {};
      const bossName = bossDef.short || bossDef.name || 'Boss';
      if (res.result !== 'win') {
        this.resultShown = true;
        SG.UI.modal({
          cls: 'result-modal lose', ribbon: '挑战失败', icon: '🥶',
          title: bossName + ' 还在笑', subtitle: '用时 ' + U.timeStr(res.time) + ' · 得分 ' + res.score,
          html: `<div class="result-quote">${bossName}：就这？</div>`,
          buttons: [
            { label: '再挑战', cls: 'primary', onClick: () => this.restart() },
            { label: '返回挑战列表', cls: 'ghost', onClick: () => SG.App.go('challenge') },
          ],
          closable: false, width: '480px',
        });
        return;
      }
      const time = Math.max(1, Math.round(res.time || this.battle.t));
      if (SG.Store.remote) {
        try {
          const j = await SG.Store.remoteSubmit('challenge', { bossId, bossName, time, score: res.score });
          const logged = !!SG.Store.account;
          this.showChallengeResult(res, bossName, time, logged ? SG.Store.account.name : '无名神农', j.seedsAdded || 0, !logged, bossId);
        } catch (e) {
          SG.UI.toast('全服挑战榜同步失败：' + e.message + '（已用本地记录兜底）', '#ff9b9b', 2.2);
          this._localChallengeEnd(res, bossId, bossName, time);
        }
        return;
      }
      this._localChallengeEnd(res, bossId, bossName, time);
    },

    _localChallengeEnd(res, bossId, bossName, time) {
      const acct = SG.Store.getAccountInfo();
      if (acct) {
        SG.Store.submitChallenge(acct.name, bossId, bossName, time);
        SG.Store.addSeeds(50, '挑战模式通关');
        this.showChallengeResult(res, bossName, time, acct.name, 50, false, bossId);
      } else {
        SG.Store.submitChallenge('无名神农', bossId, bossName, time);
        this.showChallengeResult(res, bossName, time, '无名神农', 0, true, bossId);
      }
    },

    async loginToClaimChallenge(res, bossId, bossName, time) {
      SG.UI.closeAll();
      SG.UI.loginPrompt(async (name) => {
        try {
          let seeds = 0;
          if (SG.Store.remote) { const j = await SG.Store.remoteSubmit('challenge', { bossId, bossName, time, score: res.score || 0, claimGuest: true, guestTime: time }); seeds = j.seedsAdded || 0; }
          else { SG.Store.removeGuestChallengeLocal(bossId, time); SG.Store.submitChallenge(name, bossId, bossName, time); seeds = SG.Store.addSeeds(50, '挑战模式通关'); }
          this.resultShown = false;
          this.showChallengeResult(res, bossName, time, name, seeds, false, bossId);
        } catch (e) { SG.UI.toast('成绩归属失败：' + e.message, '#ff9b9b', 2); }
      });
    },

    showChallengeResult(res, bossName, time, name, seeds, guest, bossId) {
      this.resultShown = true;
      bossId = bossId || (res && res.bossId) || this.battle.challengeBossId;
      const board = SG.Store.challengeBoard(bossId, 5);
      const html = `
        <div class="result-stats">
          <div class="stat"><span>击败</span><b style="font-size:20px">${e(bossName)}</b></div>
          <div class="stat"><span>用时</span><b>${U.timeStr(time)}</b></div>
          <div class="stat"><span>种子</span><b>+${seeds}</b></div>
        </div>
        <div class="mini-board">
          <div class="mini-board-title">${e(bossName)} 分榜 · TOP 5</div>
          ${board.map((b, i) => `<div class="mini-row ${b.name === name ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span><span class="nm">${e(b.name)}</span><span class="sc">${U.timeStr(b.time)}</span></div>`).join('')}
        </div>
        ${guest ? '<div class="result-quote">未登录：成绩暂记为“无名神农”。登录账号后可将成绩归到自己名下。</div>' : ''}
      `;
      const buttons = [];
      if (guest) buttons.push({ label: '登录账号 · 归属成绩', cls: 'primary', close: false, onClick: () => { this.loginToClaimChallenge(res, bossId, bossName, time); } });
      buttons.push({ label: '再来一次', cls: guest ? 'ghost' : 'primary', onClick: () => this.restart() });
      buttons.push({ label: '返回挑战列表', cls: 'ghost', onClick: () => SG.App.go('challenge') });
      SG.UI.modal({
        cls: 'result-modal win', ribbon: '挑战成功', icon: '👑', title: 'Boss 已被击败',
        subtitle: `挑战模式 · ${bossName}`, html,
        buttons, closable: false, width: '520px',
      });
      this.confetti();
    },

    /* ---------------- 娱乐（礼盒闯关） ---------------- */
    onEntertainmentEnd(res) {
      this.phase = 'end';
      const stage = this.extra.stage || 1;
      const mode = this.extra.giftMode || 'gift_surprise';
      const modeDef = (SG.ENTERTAINMENT || []).find(m => m.giftMode === mode) || { name: '礼盒模式' };
      if (res.result === 'win') {
        this.resultShown = true;
        SG.UI.modal({
          cls: 'result-modal win', ribbon: '闯关成功', icon: '🎁',
          title: '第 ' + stage + ' 关通过！', subtitle: modeDef.name + ' · 继续挑战下一关',
          html: `<div class="result-quote">下一关的礼盒会开出什么呢？</div>`,
          buttons: [
            { label: '继续下一关', cls: 'primary', onClick: () => this.nextEntertainmentStage(stage + 1) },
            { label: '见好就收', cls: 'ghost', onClick: () => this.finishEntertainment(stage, mode, true) },
          ],
          closable: false, width: '480px',
        });
        this.confetti();
      } else {
        this.finishEntertainment(stage - 1, mode, true);
      }
    },

    nextEntertainmentStage(stage) {
      SG.UI.closeAll();
      const levels = SG.Levels.list.filter(l => l && l.waves && l.waves.length && l.id);
      let lv = U.pick(levels);
      // 复制一份，随关数提高难度
      const clone = Object.assign({}, lv);
      clone.startSun = SG.ENTERTAINMENT_INIT_SUN || 1000;
      clone.hpScale = (lv.hpScale || 1) * (1 + 0.06 * (stage - 1));
      clone.dmgScale = (lv.dmgScale || 1) * (1 + 0.04 * (stage - 1));
      SG.App.go('lineup', {
        level: clone, mode: 'entertainment',
        extra: { giftMode: this.extra.giftMode, stage },
        skipStory: true,
      });
    },

    async finishEntertainment(clearedStages, mode, force) {
      if (this.resultShown && !force) return;
      this.resultShown = true;
      clearedStages = Math.max(0, clearedStages);
      const modeDef = (SG.ENTERTAINMENT || []).find(m => m.giftMode === mode) || { name: '礼盒模式' };
      if (SG.Store.remote) {
        try {
          const j = await SG.Store.remoteSubmit('entertainment', { stages: clearedStages, mode, modeName: modeDef.name });
          const logged = !!SG.Store.account;
          this.showEntertainmentResult(clearedStages, modeDef, logged ? SG.Store.account.name : '无名神农', !logged);
        } catch (e) {
          SG.UI.toast('全服娱乐榜同步失败：' + e.message + '（已用本地记录兜底）', '#ff9b9b', 2.2);
          this._localEntertainment(clearedStages, mode, modeDef);
        }
        return;
      }
      this._localEntertainment(clearedStages, mode, modeDef);
    },

    _localEntertainment(clearedStages, mode, modeDef) {
      const acct = SG.Store.getAccountInfo();
      if (acct) {
        SG.Store.submitEntertainment(acct.name, mode, modeDef.name, clearedStages);
        this.showEntertainmentResult(clearedStages, modeDef, acct.name, false);
      } else {
        SG.Store.submitEntertainment('无名神农', mode, modeDef.name, clearedStages);
        this.showEntertainmentResult(clearedStages, modeDef, '无名神农', true);
      }
    },

    async loginToClaimEntertainment(stages, modeDef) {
      SG.UI.closeAll();
      SG.UI.loginPrompt(async (name) => {
        try {
          if (SG.Store.remote) await SG.Store.remoteSubmit('entertainment', { stages, mode: modeDef.giftMode, modeName: modeDef.name, claimGuest: true, guestStages: stages });
          else { SG.Store.removeGuestEntertainmentLocal(stages, modeDef.giftMode); SG.Store.submitEntertainment(name, modeDef.giftMode, modeDef.name, stages); }
          this.resultShown = false;
          this.showEntertainmentResult(stages, modeDef, name, false);
        } catch (e) { SG.UI.toast('成绩归属失败：' + e.message, '#ff9b9b', 2); }
      });
    },

    showEntertainmentResult(stages, modeDef, name, guest) {
      this.resultShown = true;
      const board = SG.Store.top('entertainment', 5);
      SG.UI.modal({
        cls: 'result-modal lose', ribbon: modeDef.name, icon: '📦',
        title: '闯关结束', subtitle: '共闯过 ' + stages + ' 关',
        html: `
          <div class="result-stats">
            <div class="stat"><span>闯关数</span><b>${stages}</b></div>
            <div class="stat"><span>模式</span><b style="font-size:16px">${e(modeDef.name)}</b></div>
            <div class="stat"><span>名号</span><b style="font-size:16px">${e(name || '—')}</b></div>
          </div>
          <div class="mini-board">
            <div class="mini-board-title">娱乐榜 · TOP 5</div>
            ${board.map((b, i) => `<div class="mini-row ${b.name === name ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span><span class="nm">${e(b.name)}</span><span class="nm" style="flex:0.8;color:rgba(255,243,214,.45)">${e(b.modeName || '')}</span><span class="sc">${b.stages} 关</span></div>`).join('')}
          </div>
          ${guest ? '<div class="result-quote">未登录：成绩暂记为“无名神农”。登录账号后可将成绩归到自己名下。</div>' : ''}
        `,
        buttons: [
          ...(guest ? [{ label: '登录账号 · 归属成绩', cls: 'primary', close: false, onClick: () => { this.loginToClaimEntertainment(stages, modeDef); } }] : []),
          { label: '再来一次', cls: guest ? 'ghost' : 'primary', onClick: () => SG.App.go('entertainment', { mode: modeDef.giftMode === 'gift_prank' ? 'gift_prank' : 'gift_random' }) },
          { label: '返回更多模式', cls: 'ghost', onClick: () => SG.App.go('modes') },
          { label: '返回首页', cls: 'ghost', onClick: () => SG.App.go('home') },
        ],
        closable: false, width: '520px',
      });
    },

    /* ---------------- 对掏 ---------------- */
    onDuelEnd(res) {
      this.phase = 'end';
      if (this.resultShown) return;
      this.resultShown = true;
      const won = res.result === 'win';
      const du = res.duel || {};
      const reason = du.overReason || '';
      SG.UI.modal({
        cls: 'result-modal ' + (won ? 'win' : 'lose'), ribbon: '对掏结算', icon: won ? '🌾' : '🟢',
        title: won ? 'P1 神农 获胜！' : 'P2 绿豆 获胜！',
        subtitle: won ? '15 分钟到点 · 水稻方获胜' : (reason === 'breakthrough' ? '绿豆突破底线 · 绿豆方获胜' : '绿豆方获胜'),
        html: `<div class="result-quote">${won ? '“冰红茶是信仰！”' : '“你个乐子！”'}</div><div class="settings-note">本局不再计算基地血量：时间到即水稻方胜，任何绿豆突破底线即绿豆方胜。</div>`,
        buttons: [
          { label: '再来一局', cls: 'primary', onClick: () => this.restart() },
          { label: '返回对掏菜单', cls: 'ghost', onClick: () => SG.App.go('duel') },
        ],
        closable: false, width: '480px',
      });
      if (won) this.confetti();
    },

    restart() {
      SG.UI.closeAll();
      SG.Dialogue.hide();
      // 重试 / 再来一次也回到「作战准备 · 自选水稻」，允许调整阵容（跳过已看过的剧情）
      if (this.mode === 'story' || this.mode === 'challenge' || this.mode === 'entertainment') {
        SG.App.go('lineup', { level: this.level, mode: this.mode, extra: this.extra, skipStory: true });
        return;
      }
      const opts = { level: this.level, mode: this.mode, extra: this.extra, skipStory: true };
      if (this.lineup) opts.lineup = this.lineup.slice(0, 10);
      SG.App.go('battle', opts);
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

      // 中途剧情（仅剧情模式）
      if (this.mode === 'story' && this.phase === 'battle' && this.battle.state === 'playing' && !this.dialogOpen && DEV.get('nobeat') !== '1') {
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

      // 无尽模式：分数每 5000 提升敌人 20%（机制/Boss 由 Battle.updateEndlessEvents 处理）
      if (this.mode === 'endless' && this.battle && this.battle.state === 'playing') {
        const th = Math.floor(this.battle.score / 5000);
        if (th > (this.endlessTh || 0)) {
          this.endlessTh = th;
          SG.UI.banner('绿豆变强了！', `分数突破 ${th * 5000}：全体绿豆血量 +${th * 20}%，伤害 +${th * 20}%`);
          this.battle.endlessMult = 1 + th * .2;
          SG.Audio.sfx('bossRoar');
          this.battle.shake(10);
        }
        if (this.battle.endlessBossesSpawned > (this.endlessBossNotice || 0)) {
          this.endlessBossNotice = this.battle.endlessBossesSpawned;
          SG.UI.banner('Boss 出现！', '无尽模式每 10000 分随机出现一个 Boss');
        }
      }
    },

    render(ctx) {
      const storyKey = (this.phase === 'intro' || this.dialogOpen) && SG.Dialogue.bg ? SG.Dialogue.bg : this.bgKey;
      if (this.phase === 'intro') {
        SG.Art.drawStoryBg(ctx, storyKey || 'gate', this.time);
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
        ctx.save(); ctx.fillStyle = 'rgba(10,8,6,.28)'; ctx.fillRect(0, 0, SG.W, SG.H); ctx.restore();
      }
    },

    /* ================================================================
     * 输入
     * ================================================================ */
    onPointerDown(e) { if (!SG.Dialogue.active && this.battle) this.battle.onPointerDown(e); },
    onPointerMove(e) { if (this.battle) this.battle.onPointerMove(e); },
    onPointerUp(e) { if (this.battle) this.battle.onPointerUp(e); },
    bindInput() {
      if (this._keys) return;
      this._keys = (e) => {
        if (SG.Dialogue.active) return;
        if (!this.battle) return;
        if (this.battle.mode === 'duel') {
          if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { e.preventDefault(); this.openPause(); return; }
          if (this.battle.handleDuelKey(e.key)) { e.preventDefault(); return; }
        }
        if (e.key === 'Escape') { e.preventDefault(); this.openPause(); return; }
        if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4' || e.key === '5' || e.key === '6' || e.key === '7' || e.key === '8' || e.key === '9') {
          const page = this.battle.pageInfo || { start: 0, visible: this.battle.cards };
          const card = this.battle.cards[(page.start || 0) + (parseInt(e.key, 10) - 1)];
          if (card) {
            if (card.cd > 0 || card.cost > this.battle.sun) { SG.Audio.sfx('error'); return; }
            this.battle.selectedCard = card;
            this.battle.drag = null;
            this.battle.selectedTool = null;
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
