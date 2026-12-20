/* =========================================================================
 * 神农大战绿豆 · 自检脚本（?selftest=1）
 * 无需人工操作：解析全部剧本、模拟每一关、验证核心机制
 * ========================================================================= */
(function (SG) {
  'use strict';

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  const SelfTest = {
    log: [],
    fails: [],
    ok(name, msg) { this.log.push('  ✓ ' + name + (msg ? ' — ' + msg : '')); },
    fail(name, msg) { this.fails.push(name + ' — ' + msg); this.log.push('  ✗ ' + name + ' — ' + msg); },

    async run() {
      const t0 = performance.now();
      this.log.push('神农大战绿豆 · 自检 ' + new Date().toISOString());
      try {
        this.testParse();
        this.testLevels();
        this.testFusion();
        this.testShenwei();
        this.testTeaAndCodes();
        this.testBoss();
        this.testRender();
        await this.testFlow();
      } catch (e) {
        this.fail('fatal', (e && e.message) + '\n' + (e && e.stack));
      }
      const ms = Math.round(performance.now() - t0);
      const pass = this.fails.length === 0;
      this.log.push('');
      this.log.push('RESULT: ' + (pass ? 'PASS' : 'FAIL') + '  (' + ms + 'ms)');
      if (!pass) this.log.push('FAILS:\n' + this.fails.join('\n'));

      const pre = el('pre', '', this.log.join('\n'));
      pre.id = 'selftest-out';
      pre.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:auto;z-index:99999;background:#0b0f0c;color:#cde;font:12px/1.5 Consolas,monospace;padding:16px;white-space:pre-wrap;';
      document.body.appendChild(pre);
      document.title = 'SELFTEST:' + (pass ? 'PASS' : 'FAIL') + ':' + this.fails.length;
      // 供 dump-dom 抓取
      window.__SELFTEST__ = { pass, log: this.log, fails: this.fails, ms };
    },

    /* ------------------------------ 端到端流程 ------------------------------ */
    async testFlow() {
      this.log.push('[8] 端到端流程（剧情 → 战斗 → 胜利 → 结算）');
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      try {
        const lv = SG.Levels.list[0];
        SG.App.go('battle', { level: lv, mode: 'story', skipStory: false });
        await wait(200);
        const dlgOn = SG.Dialogue.active;
        SG.Dialogue.skip();
        await wait(200);
        const scene = SG.Scenes.battle;
        const started = scene && scene.phase === 'battle' && scene.battle && scene.battle.state === 'playing';
        // 种一株
        const p = scene && scene.battle.placePlant('rice_shooter', 2, 1, { free: true });
        // 触发胜利
        if (scene && scene.battle) scene.battle.win();
        await wait(1200);
        const winDlg = SG.Dialogue.active;
        SG.Dialogue.skip();
        await wait(300);
        const resultModal = !!document.querySelector('.result-modal');
        // 兑换码弹窗
        if (scene && scene.battle) scene.battle.paused = false;
        const modals = document.querySelectorAll('.ui-modal').length;
        if (dlgOn && started && p && winDlg && resultModal) {
          this.ok('剧情流程', '对话→开战→胜利→结算 全部打通');
        } else {
          this.fail('flow', `dlg=${dlgOn} started=${started} plant=${!!p} winDlg=${winDlg} result=${resultModal} modals=${modals}`);
        }
        SG.UI.closeAll();
        SG.Dialogue.hide();
      } catch (e) {
        this.fail('flow', e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'));
      }
    },

    /* ------------------------------ 剧本解析 ------------------------------ */
    testParse() {
      this.log.push('[1] 剧本解析');
      if (!SG.Levels.list.length) {
        this.fail('levels', 'SG_LEVELS 为空：manifest.js 未正确加载');
        return;
      }
      let issues = 0;
      SG.Levels.list.forEach(lv => {
        if (!lv._script) { this.fail('script:' + lv.id, '缺少剧本'); issues++; return; }
        const parsed = SG.Opera.parse(lv._script);
        lv._parsed = parsed;
        const dlg = lv.dialog || {};
        ['intro', 'win', 'lose'].forEach(k => {
          if (dlg[k] && !parsed.sections[dlg[k]]) {
            this.fail('section:' + lv.id + ':' + k, '缺少段落「' + dlg[k] + '」');
            issues++;
          }
        });
        (dlg.beats || []).forEach(b => {
          if (!parsed.sections[b.section]) {
            this.fail('section:' + lv.id + ':' + b.section, '缺少段落');
            issues++;
          }
        });
        // 未知角色（只警告，不算失败）
        const unknown = {};
        Object.values(parsed.sections).forEach(items => items.forEach(it => {
          if (it.type === 'line' && it.speaker !== '旁白' && !SG.charOf(it.speaker)) unknown[it.speaker] = 1;
        }));
        const unk = Object.keys(unknown);
        if (unk.length) this.log.push('    · ' + lv.id + ' 未登记角色：' + unk.join('、'));
      });
      if (!issues) this.ok(SG.Levels.list.length + ' 关剧本结构', '全部段落齐备');
    },

    /* ------------------------------ 模拟每一关 ------------------------------ */
    makeBattle(lv) {
      const c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      const clone = Object.assign({}, lv, { rareBoss: false });
      const b = new SG.Battle(c, { level: clone, mode: lv.id === 'endless' ? 'endless' : 'story', onEnd() { } });
      b.state = 'playing';
      b.paused = false;
      b.start();
      return b;
    },

    autoPlant(b) {
      const pref = {
        rice_altar: [0, 1], rice_sun: [0, 1], rice_wall: [6, 5], rice_mine: [7, 8],
        rice_shooter: [2, 3, 1, 4], ice_tea_vine: [5, 4], rice_cannon: [3, 2],
        rice_spear: [3, 4], rice_gundam: [4, 3], mung_lobber: [3, 4], rice_wave: [5, 6],
        boar_rider: [6, 7], warrior_rice: [3, 4],
      };
      const order = ['rice_altar', 'rice_shooter', 'rice_wall', 'rice_sun', 'rice_cannon',
        'ice_tea_vine', 'rice_spear', 'rice_gundam', 'mung_lobber', 'rice_wave'];
      for (const id of order) {
        const card = b.cards.find(c => c.id === id);
        if (!card || card.cd > 0 || b.sun < card.cost) continue;
        const cols = pref[id] || [3];
        for (const col of cols) {
          for (let row = 0; row < SG.GRID.rows; row++) {
            if (!b.plantAt(col, row)) {
              b.placePlant(id, col, row);
              return true;
            }
          }
        }
      }
      return false;
    },

    testLevels() {
      this.log.push('[2] 关卡模拟');
      if (!SG.Levels.list.length) { this.fail('sim', '没有关卡可模拟'); return; }
      let worst = null;
      SG.Levels.list.forEach(lv => {
        let b = null;
        try {
          b = this.makeBattle(lv);
          let t = 0;
          const dt = 1 / 30;
          let nextPlant = 2;
          let maxZ = 0;
          let bossSeen = false;
          while (t < 200 && (b.state === 'playing')) {
            if (t >= nextPlant) { this.autoPlant(b); nextPlant = t + 2.2; }
            b.update(dt);
            t += dt;
            maxZ = Math.max(maxZ, b.zombies.length);
            if (b.boss) bossSeen = true;
            // 模拟打不过时自动补烤鸡，保证能跑到 Boss/波次结束
            if (b.sun < 80) b.addSun(200, null, null, true);
          }
          const line = `    ${lv.id} t=${t.toFixed(0)}s state=${b.state} kills=${b.kills} score=${b.score} plants=${b.plants.length} maxZ=${maxZ}${bossSeen ? ' boss✓' : ''}`;
          this.log.push(line);
          // 只有活到 Boss 登场时间才要求 Boss 出现（提前被打死不算异常）
          const bossAt = (lv.boss && lv.boss.at) || 0;
          if (lv.boss && !bossSeen && t > bossAt + 2) this.fail('boss:' + lv.id, 'Boss 未出现');
          if (b.kills === 0 && (lv.waves || []).length) this.fail('waves:' + lv.id, '一只绿豆都没刷出来');
          if (!['playing', 'won', 'lost'].includes(b.state)) this.fail('state:' + lv.id, b.state);
          // 胜利条件：教学关应当能赢
          if (lv.index <= 3 && b.state !== 'won') worst = lv.id + '(' + b.state + ')';
        } catch (e) {
          this.fail('sim:' + lv.id, e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n'));
        }
      });
      if (!this.fails.some(f => f.startsWith('sim:'))) this.ok(SG.Levels.list.length + ' 关模拟', '无异常');
      if (worst) this.log.push('    · 前 3 关未自动通关：' + worst);
    },

    /* ------------------------------ 合体 ------------------------------ */
    testFusion() {
      this.log.push('[3] 植物合体');
      try {
        const b = this.makeBattle(SG.Levels.list[0]);
        const a = b.placePlant('rice_shooter', 2, 1, { free: true });
        const c = b.placePlant('rice_shooter', 2, 2, { free: true });
        a.hp = a.maxHp * .2;
        b.damagePlant(a, 1);
        if (c.enhanced && c.maxHp === SG.PLANTS.rice_shooter.hp * 2 && b.plants.length === 1) {
          this.ok('合体', '血量×2 / 攻速×1.2 / 只发生一次');
        } else {
          this.fail('合体', 'enhanced=' + c.enhanced + ' maxHp=' + c.maxHp + ' plants=' + b.plants.length);
        }
        // 已增强的不可再次合体
        const d = b.placePlant('rice_shooter', 2, 3, { free: true });
        d.hp = d.maxHp * .2;
        b.damagePlant(d, 1);
        if (!c.enhanced || b.plants.length === 2) this.ok('合体不重复', '已增强的不会二次合体');
        else if (b.plants.length === 1) this.fail('合体不重复', '发生了第二次合体');
      } catch (e) { this.fail('fusion', e.message); }
    },

    /* ------------------------------ 神威绿豆 ------------------------------ */
    testShenwei() {
      this.log.push('[4] 神威绿豆');
      try {
        const b = this.makeBattle(SG.Levels.list[7]);
        b.placePlant('rice_shooter', 2, 2, { free: true });
        const p = b.plantAt(2, 2);
        const z = b.spawnZombie('mung_shenwei', 2, { x: SG.GRID.cx(6) });
        b.damageZombie(z, 10, {});
        const okInv = z.invuln > 0 && z.invulnCd > 0;
        const okHot = p.redhot > 0;
        // 虚化期间免伤
        const hp0 = z.hp;
        b.damageZombie(z, 100, {});
        const immune = z.hp === hp0;
        // 小推车免伤例外
        b.damageZombie(z, 100, { boar: true, ignoreInvuln: true });
        const boarHit = z.hp < hp0;
        // 二次红温致死
        b.applyRedHot(p);
        const died = p.dead || !b.plantAt(2, 2);
        if (okInv && okHot && immune && boarHit && died) this.ok('神威', '虚化免伤 / 猪叫红温 / 二次红温致死');
        else this.fail('神威', `inv=${okInv} hot=${okHot} immune=${immune} boar=${boarHit} died=${died}`);
      } catch (e) { this.fail('shenwei', e.message + '\n' + e.stack); }
    },

    /* ------------------------------ 冰红茶 / 兑换码 ------------------------------ */
    testTeaAndCodes() {
      this.log.push('[5] 冰红茶 / 兑换码');
      try {
        const b = this.makeBattle(SG.Levels.list[0]);
        const p = b.placePlant('rice_shooter', 3, 2, { free: true });
        b.tea = 2;
        b.useTeaOnPlant(p);
        if (b.tea === 1 && p.buffT > 0) this.ok('冰红茶技能', '消耗 1 瓶，水稻获得 buff');
        else this.fail('冰红茶技能', 'tea=' + b.tea + ' buffT=' + p.buffT);
        // 最多 3 瓶
        b.tea = 3; b.sun = 9999; b.buyTea();
        if (b.tea === 3) this.ok('冰红茶上限', '最多 3 瓶'); else this.fail('冰红茶上限', 'tea=' + b.tea);

        const r1 = b.redeemCode('我是神农666');
        const hasWarrior = b.cards.some(c => c.id === 'warrior_rice');
        const r2 = b.redeemCode('我是绿豆666');
        const hasGod = b.cards.some(c => c.id === '__mung_god');
        const r3 = b.redeemCode('对面是我蝶');
        const r4 = b.redeemCode('乱输的');
        if (r1.ok && hasWarrior && r2.ok && hasGod && r3.ok && !r4.ok) this.ok('兑换码', '神农666 / 绿豆666 / 对面是我蝶');
        else this.fail('兑换码', JSON.stringify([r1, r2, r3, r4]));
      } catch (e) { this.fail('tea', e.message + '\n' + e.stack); }
    },

    /* ------------------------------ Boss ------------------------------ */
    testBoss() {
      this.log.push('[6] Boss');
      try {
        const lv = SG.Levels.list[11];
        const b = this.makeBattle(lv);
        const z = b.spawnZombie('mung_doctor', 2, { hp: 14000, rawHp: true });
        b.update(1 / 30);
        const hasHud = !!b.boss;
        // 阶段
        z.hp = z.maxHp * .5;
        b.update(1 / 30);
        const phase2 = b.boss && b.boss.phase >= 2;
        // 击杀
        b.damageZombie(z, 999999, { ignoreInvuln: true });
        b.update(1 / 30);
        const dead = z.dead;
        if (hasHud && phase2 && dead) this.ok('绿豆博士', 'Boss 血条 / 阶段 / 死亡');
        else this.fail('boss', `hud=${hasHud} phase=${phase2} dead=${dead}`);
      } catch (e) { this.fail('boss', e.message + '\n' + e.stack); }
    },

    /* ------------------------------ 渲染 ------------------------------ */
    testRender() {
      this.log.push('[7] 渲染冒烟测试');
      try {
        const c = document.createElement('canvas');
        c.width = 1280; c.height = 720;
        const ctx = c.getContext('2d');
        let n = 0;
        SG.Levels.list.forEach(lv => {
          const b = this.makeBattle(lv);
          for (let i = 0; i < 40; i++) {
            if (i % 8 === 0) this.autoPlant(b);
            b.update(1 / 30);
          }
          b.render();
          n++;
        });
        // 图鉴 / 立绘
        ['fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao', 'haoyan', 'doushao'].forEach(id => {
          const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
          SG.Art.drawPortrait(cv.getContext('2d'), id, 256, 1.2);
        });
        SG.PLANT_LIST.forEach(id => {
          const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
          SG.Art.drawPlant(cv.getContext('2d'), id, 64, 64, 1.2, { fire: .5, enhanced: true, redhot: true });
        });
        SG.ZOMBIE_ORDER.forEach(id => {
          const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
          SG.Art.drawZombie(cv.getContext('2d'), id, 64, 110, 1.2, { walk: 1, scale: SG.ZOMBIES[id].scale, invuln: true, shield: 100 });
        });
        SG.Art.sceneKeys.forEach(k => SG.Art.drawScene(ctx, k, 1.2));
        this.ok('渲染', n + ' 关 + 全部单位 / 场景 / 立绘');
      } catch (e) { this.fail('render', e.message + '\n' + e.stack); }
    },
  };

  SG.SelfTest = SelfTest;
})(window.SG);
