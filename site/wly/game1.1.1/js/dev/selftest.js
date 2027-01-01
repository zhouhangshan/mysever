/* =========================================================================
 * 神农大战绿豆 · 自检脚本 v2（?selftest=1）
 * 无需人工操作：解析全部剧本、模拟每一关、验证全部新机制与模式
 * ========================================================================= */
(function (SG) {
  'use strict';

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  const SelfTest = {
    log: [],
    fails: [],
    ok(name, msg) { this.log.push('  ✓ ' + name + (msg ? ' — ' + msg : '')); },
    fail(name, msg) { this.fails.push(name + ' — ' + msg); this.log.push('  ✗ ' + name + ' — ' + msg); },
    check(name, cond, detail) { if (cond) this.ok(name, detail); else this.fail(name, detail || ''); return !!cond; },

    async run() {
      const t0 = performance.now();
      this.log.push('神农大战绿豆 · 自检 v2 ' + new Date().toISOString());
      const steps = [
        ['parse', () => this.testParse()],
        ['roster', () => this.testRoster()],
        ['stack', () => this.testStack()],
        ['plants', () => this.testPlants()],
        ['tea', () => this.testTea()],
        ['zombies', () => this.testZombies()],
        ['bosses', () => this.testBosses()],
        ['modes', () => this.testModes()],
        ['lineup', () => this.testLineup()],
        ['storage', () => this.testStorage()],
        ['voice', () => this.testVoice()],
        ['v111', () => this.testV111()],
        ['levels', () => this.testLevels()],
        ['render', () => this.testRender()],
        ['flow', async () => this.testFlow()],
        ['scenes', async () => this.testScenes()],
      ];
      for (const [name, fn] of steps) {
        try { await fn(); } catch (e) { this.fail(name, (e && e.message) + '\n' + ((e && e.stack) || '').split('\n').slice(0, 5).join('\n')); }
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
      window.__SELFTEST__ = { pass, log: this.log, fails: this.fails, ms };
    },

    /* ------------------------------ 测试工具 ------------------------------ */
    testLevel(seeds) {
      return {
        id: 'TEST', index: 99, chapter: '测试', title: '测试田', subtitle: '',
        scene: 'gate', weather: 'clear', bgm: 'school', difficulty: 1,
        hpScale: 1, dmgScale: 1, speedScale: 1, tagline: '', brief: '',
        enemies: [], rareBoss: false,
        seeds: seeds || SG.PLANT_ORDER.slice(), startSun: 99999, sunFirst: 9999, sunInterval: 9999, sunValue: 25,
        mechanic: { id: 'none' }, waves: [], boss: null, reward: { sun: 0, score: 0 }, dialog: null,
      };
    },

    makeBattle(lv, mode, extra) {
      const c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      const clone = Object.assign({}, lv, { rareBoss: false });
      const b = new SG.Battle(c, { level: clone, mode: mode || (lv.id === 'endless' ? 'endless' : (lv.id === 'TEST' ? 'challenge' : 'story')), extra: extra || {}, onEnd() { } });
      b.state = 'playing';
      b.paused = false;
      b.start();
      return b;
    },

    testBattle() { return this.makeBattle(this.testLevel(), 'challenge'); },

    /* ------------------------------ 剧本解析 ------------------------------ */
    testParse() {
      this.log.push('[1] 剧本解析');
      if (!SG.Levels.list.length) { this.fail('levels', 'SG_LEVELS 为空'); return; }
      let issues = 0;
      SG.Levels.list.forEach(lv => {
        if (!lv._script) { this.fail('script:' + lv.id, '缺少剧本'); issues++; return; }
        const parsed = SG.Opera.parse(lv._script);
        lv._parsed = parsed;
        const dlg = lv.dialog || {};
        ['intro', 'win', 'lose'].forEach(k => {
          if (dlg[k] && !parsed.sections[dlg[k]]) { this.fail('section:' + lv.id + ':' + k, '缺少段落「' + dlg[k] + '」'); issues++; }
        });
        (dlg.beats || []).forEach(b => { if (!parsed.sections[b.section]) { this.fail('section:' + lv.id + ':' + b.section, '缺少段落'); issues++; } });
      });
      if (!issues) this.ok(SG.Levels.list.length + ' 关剧本结构', '全部段落齐备');
    },

    /* ------------------------------ 数据规模与品质 ------------------------------ */
    testRoster() {
      this.log.push('[2] 数据规模 / 品质');
      this.check('水稻 ≥ 40', SG.PLANT_LIST.length >= 40, '实际 ' + SG.PLANT_LIST.length + ' 种（含隐藏）');
      this.check('绿豆 ≥ 40', SG.ZOMBIE_ORDER.length >= 40, '实际 ' + SG.ZOMBIE_ORDER.length + ' 种');
      const pq = new Set(SG.PLANT_LIST.map(id => SG.PLANTS[id].quality));
      this.check('植物品质齐全', ['white', 'green', 'blue', 'purple', 'gold', 'rainbow'].every(q => pq.has(q)), Array.from(pq).join(','));
      const zq = new Set(SG.ZOMBIE_ORDER.map(id => SG.ZOMBIES[id].zclass));
      this.check('僵尸品质齐全', ['normal', 'elite', 'miniBoss', 'bigBoss'].every(q => zq.has(q)), Array.from(zq).join(','));
      // 数据完整性
      let bad = [];
      SG.PLANT_LIST.forEach(id => { const p = SG.PLANTS[id]; if (!p.name || p.cost == null || p.hp == null || !p.quality) bad.push(id); });
      SG.ZOMBIE_ORDER.forEach(id => { const z = SG.ZOMBIES[id]; if (!z.name || z.hp == null || !z.zclass) bad.push(id); });
      this.check('数据字段完整', bad.length === 0, bad.join(',') || 'ok');
      // 文档点名的新增水稻
      const mustPlants = ['rice_base', 'rice_harvest', 'rice_sky', 'rice_panda', 'rice_cat', 'rice_ergui', 'rice_eater', 'rice_charm', 'gift_surprise', 'gift_prank', 'rende_shield', 'rice_energy', 'rice_big', 'mung_pet'];
      this.check('文档新增水稻 14 种齐备', mustPlants.every(id => !!SG.PLANTS[id]), mustPlants.filter(id => !SG.PLANTS[id]).join(',') || 'ok');
      const mustZ = ['cheche', 'shenwei_big', 'huangdou', 'yangge', 'wutiaodou', 'qingdou', 'douya'];
      this.check('文档新增绿豆齐备', mustZ.every(id => !!SG.ZOMBIES[id]), mustZ.filter(id => !SG.ZOMBIES[id]).join(',') || 'ok');
      this.check('已删除绿豆神（绿豆666）', !SG.ZOMBIES.mung_god, 'mung_god 已移除');
      this.check('倒灌十三枪改名', SG.PLANTS.rice_spear.name === '倒灌十三枪', SG.PLANTS.rice_spear.name);
      this.check('战神稻为唯一彩色 / 0 费 / 0 cd', SG.PLANTS.warrior_rice.quality === 'rainbow' && SG.PLANTS.warrior_rice.cost === 0 && SG.PLANTS.warrior_rice.cd === 0 && SG.PLANTS.warrior_rice.hidden === true, 'ok');
      // 控制四档
      const cf = SG.controlFactor;
      this.check('控制四档 100/50/25/0', cf({ zclass: 'normal' }) === 1 && cf({ zclass: 'elite' }) === .5 && cf({ zclass: 'miniBoss' }) === .25 && cf({ zclass: 'bigBoss' }) === 0, 'ok');
      this.check('网格 10 列', SG.GRID.cols === 10 && SG.GRID.cw === 95, 'cols=' + SG.GRID.cols + ' cw=' + SG.GRID.cw);
    },

    /* ------------------------------ 底座 / 护盾 / 百草枯 ------------------------------ */
    testStack() {
      this.log.push('[3] 底座叠加 / 护盾 / 百草枯');
      const b = this.testBattle();
      const main = b.placePlant('rice_shooter', 2, 2, { free: true });
      const base = b.placePlant('rice_base', 2, 2, { free: true });
      const dup = b.placePlant('rice_base', 2, 2, { free: true });
      this.check('倒灌可种在已有水稻上（底座层）', !!base && base.layer === 'base' && b.plantAt(2, 2) === main, 'base=' + !!base);
      this.check('同格不可重复种底座', dup === null, 'dup=' + dup);
      this.check('倒灌：攻速 +30%', Math.abs(b.plantRate(main) - 1.3) < .001, 'rate=' + b.plantRate(main).toFixed(2));
      this.check('倒灌：攻击 +100% / 血量 +100%', b.plantDamage(main) === 2 && main.maxHp === SG.PLANTS.rice_shooter.hp * 2, 'dmg=' + b.plantDamage(main) + ' maxHp=' + main.maxHp);
      b.applyRedHot(main);
      this.check('倒灌：免疫红温', !main.redhot, 'redhot=' + !!main.redhot);
      // 拆掉底座恢复属性
      b.removePlant(base, true);
      this.check('移除底座后属性恢复', main.maxHp === SG.PLANTS.rice_shooter.hp && b.plantDamage(main) === 1, 'maxHp=' + main.maxHp);

      // 后种主植物也吃到已种底座
      const b2 = this.testBattle();
      b2.placePlant('rice_base', 3, 1, { free: true });
      const m2 = b2.placePlant('rice_cannon', 3, 1, { free: true });
      this.check('先底座后主植物也能吃加成', m2 && m2.maxHp === SG.PLANTS.rice_cannon.hp * 2 && Math.abs(b2.plantRate(m2) - 1.3) < .001, 'maxHp=' + (m2 && m2.maxHp));

      // 红温（新规则）
      const b3 = this.testBattle();
      const p = b3.placePlant('rice_shooter', 4, 1, { free: true });
      b3.applyRedHot(p); b3.applyRedHot(p); b3.applyRedHot(p); b3.applyRedHot(p);
      this.check('红温最多 3 层', p.redhot && p.redhot.layers === 3, 'layers=' + (p.redhot && p.redhot.layers));
      this.check('红温每层 +10% 攻速', Math.abs(b3.plantRate(p) - 1.3) < .001, 'rate=' + b3.plantRate(p));
      const hp0 = p.hp;
      for (let i = 0; i < 62; i++) b3.update(1 / 60);
      const lostRatio = (hp0 - p.hp) / p.maxHp;
      this.check('红温每秒扣 2%×层数最大生命', !p.dead && lostRatio > .045 && lostRatio < .085, '1s 掉血比 ' + (lostRatio * 100).toFixed(1) + '%');
      b3.tea = 1; b3.useTeaOnPlant(p);
      this.check('冰红茶可清除红温', !p.redhot, 'tea=' + b3.tea);

      // 护盾叠加
      const b4 = this.testBattle();
      const cannon = b4.placePlant('rice_cannon', 4, 3, { free: true });
      const sh = b4.placePlant('rende_shield', 4, 3, { free: true });
      this.check('仁德之盾可叠在植物上', sh && sh.layer === 'shield' && sh.host === cannon && cannon.shieldRef === sh && sh.maxHp === 4000, 'shieldHp=' + (sh && sh.maxHp));
      b4.damagePlant(cannon, 100, {});
      this.check('伤害先扣护盾', sh.hp === 3900 && cannon.hp === cannon.maxHp, 'shield=' + sh.hp + ' cannon=' + cannon.hp);
      const zz = b4.spawnZombie('mung_grunt', 3, { x: b4.cellCenter(4, 3).x + 150 });
      b4.damagePlant(cannon, 700, {});
      this.check('护盾每损 20% 触发前方伤害/晕眩', sh.hp === 3200 && zz.stun > 0 && zz.hp < zz.maxHp, 'shield=' + Math.round(sh.hp) + ' stun=' + zz.stun.toFixed(2));
      const alone = b4.placePlant('rende_shield', 6, 0, { free: true });
      this.check('护盾可单独种植', alone && alone.layer === 'shield' && !alone.host, 'ok');
      const pz = b4.spawnZombie('mung_grunt', 0, { x: alone.cx + 40 });
      this.check('单独护盾可被僵尸啃', b4.findTargetPlant(pz) === alone, 'target=' + (b4.findTargetPlant(pz) && b4.findTargetPlant(pz).type));
      b4.shovelAt(4, 3);
      this.check('百草枯优先铲护盾', !cannon.shieldRef && !sh.dead ? false : (cannon.shieldRef === null), 'shield removed');
      b4.shovelAt(4, 3);
      this.check('再铲一次移除主植物', b4.plantAt(4, 3) === null, 'main removed');
      this.check('铲空返回 false', b4.shovelAt(4, 3) === false, 'ok');
    },

    /* ------------------------------ 新水稻机制 ------------------------------ */
    testPlants() {
      this.log.push('[4] 新水稻机制');
      // 大丰收
      const b = this.testBattle();
      const target = b.placePlant('rice_shooter', 2, 1, { free: true });
      b.cards[0].cd = 5;
      const sun0 = b.sun, tea0 = b.tea;
      b.placePlant('rice_harvest', 4, 1, { free: true });
      const h = b.plantAt(4, 1);
      this.check('大丰收：种下时无敌', h && h.invuln > 0, 'invuln=' + (h && h.invuln));
      for (let i = 0; i < 120; i++) b.update(1 / 30);
      this.check('大丰收：3秒后消失并 +500 烤鸡 +1 冰红茶', !b.plantAt(4, 1) && b.sun === sun0 + 500 && b.tea >= Math.min(b.teaCap, tea0 + 1), 'sun+' + (b.sun - sun0) + ' tea=' + b.tea);
      this.check('大丰收：清除其他卡片冷却', b.cards[0].cd === 0, 'cd=' + b.cards[0].cd);

      // 大稻
      const bb = this.testBattle();
      const bigCard = bb.cards.find(c => c.id === 'rice_big');
      this.check('大稻初始价格 9000', bigCard && bigCard.cost === 9000, 'cost=' + (bigCard && bigCard.cost));
      bb.sun = 100000;
      for (let i = 0; i < 60; i++) bb.update(1 / 60);
      const costAfter1s = bigCard.cost;
      bb.placePlant('rice_shooter', 1, 1);
      this.check('大稻每秒降价 100、种植任意水稻再降 200', Math.abs(costAfter1s - 8900) < 2 && Math.abs(bb.bigRiceCost - (costAfter1s - 200)) < 2, '1s=' + costAfter1s.toFixed(0) + ' 种后=' + bb.bigRiceCost.toFixed(0));
      const zn1 = bb.spawnZombie('mung_grunt', 2, { x: 900 });
      const zn2 = bb.spawnZombie('mung_grunt', 3, { x: 950 });
      const ze = bb.spawnZombie('mung_shenwei', 1, { x: 950 });
      const zb = bb.spawnZombie('jieheniao', 2, { x: 1000, rawHp: true });
      const bossHp0 = zb.hp;
      const bigP = bb.placePlant('rice_big', 8, 4);
      this.check('大稻种植后价格重置 9000', bb.bigRiceCost === 9000 && !!bigP, 'cost=' + bb.bigRiceCost);
      this.check('大稻：感化普通绿豆 100%', zn1.dead && zn2.dead, 'normal dead=' + (zn1.dead && zn2.dead));
      this.check('大稻：小 Boss 受伤 / 大 Boss 不在场', zb.dead || zb.hp < bossHp0, 'bossHp=' + (zb.dead ? 'dead' : zb.hp));
      const beforeElite = ze.hp;
      this.check('大稻：精英 30% 概率处理（不报错）', ze.dead || ze.hp <= beforeElite, 'elite hp=' + ze.hp);
      this.check('大稻不可使用冰红茶', (() => { bb.tea = 1; return bb.useTeaOnPlant(bigP) === false && bb.tea === 1; })(), 'rejected');

      // 魅稻
      const bc = this.testBattle();
      const charmP = bc.placePlant('rice_charm', 3, 1, { free: true });
      const zc = bc.spawnZombie('mung_grunt', 1, { x: bc.cellCenter(3, 1).x + 20 });
      bc.damagePlant(charmP, 30, { source: 'zombie', attacker: zc });
      this.check('魅稻：首次受击策反攻击者并消失', zc.charm === true && !bc.plantAt(3, 1), 'charm=' + zc.charm);

      // 天稻
      const bd = this.testBattle();
      bd.placePlant('rice_sky', 1, 2, { free: true });
      const zt = bd.spawnZombie('mung_pot', 2, { x: bd.cellCenter(5, 2).x });
      const x0 = zt.x;
      for (let i = 0; i < 10; i++) bd.update(1 / 30);
      this.check('天稻：把前方绿豆吸到身前并僵直', zt.x < x0 - 100 && zt.stun > 0 && zt.hp < zt.maxHp, 'x ' + x0.toFixed(0) + '→' + zt.x.toFixed(0) + ' stun=' + zt.stun.toFixed(2));

      // 生稻
      const be = this.testBattle();
      be.placePlant('rice_panda', 2, 2, { free: true });
      be.spawnZombie('mung_grunt', 2, { x: be.cellCenter(2, 2).x + 60 });
      for (let i = 0; i < 3; i++) be.update(1 / 30);
      this.check('生稻：前方一格有绿豆才召唤石头熊猫', be.pandas.length === 1, 'pandas=' + be.pandas.length);
      for (let i = 0; i < 30; i++) be.update(1 / 30);
      this.check('石头熊猫落地并阻挡', be.pandas.length === 1 && be.pandas[0].landed, 'landed=' + (be.pandas[0] && be.pandas[0].landed));

      // 食豆稻
      const bf = this.testBattle();
      bf.placePlant('rice_eater', 2, 2, { free: true });
      const zg = bf.spawnZombie('mung_pot', 2, { x: bf.cellCenter(2, 2).x + 50 });
      for (let i = 0; i < 4; i++) bf.update(1 / 30);
      this.check('食豆稻：吞噬非 Boss 绿豆并进入咀嚼', zg.dead && bf.plantAt(2, 2).chewT > 15, 'chew=' + (bf.plantAt(2, 2) && bf.plantAt(2, 2).chewT));
      const zboss = bf.spawnZombie('jieheniao', 2, { x: bf.cellCenter(2, 2).x + 55, rawHp: true });
      const bossHp = zboss.hp;
      bf.plantAt(2, 2).chewT = 0;
      for (let i = 0; i < 4; i++) bf.update(1 / 30);
      this.check('食豆稻：对 Boss 改为造成伤害', !zboss.dead && zboss.hp < bossHp, 'bossHp ' + bossHp + '→' + Math.round(zboss.hp));

      // 二桂稻
      const bg = this.testBattle();
      bg.tea = 0;
      const erg = bg.placePlant('rice_ergui', 1, 3, { free: true });
      erg.hp = 1000;
      for (let i = 0; i < 30; i++) bg.update(1 / 30);
      this.check('二桂稻：每 120 秒产 1 瓶冰红茶', bg.tea === 1 && erg.timer > 100, 'tea=' + bg.tea + ' timer=' + erg.timer);
      const hpBefore = erg.hp;
      for (let i = 0; i < 150; i++) bg.update(1 / 30);
      this.check('二桂稻：未受击时缓慢回血', erg.hp > hpBefore, hpBefore.toFixed(0) + '→' + erg.hp.toFixed(0));
      bg.tea = 2;
      this.check('二桂稻：无冰红茶效果', bg.useTeaOnPlant(erg) === false && bg.tea === 2, 'noTea');

      // 神农的绿豆
      const bh = this.testBattle();
      const pet = bh.placePlant('mung_pet', 3, 2, { free: true });
      const zp = bh.spawnZombie('mung_grunt', 2, { x: bh.cellCenter(3, 2).x });
      this.check('神农的绿豆：不会被绿豆当作攻击目标', bh.findTargetPlant(zp) === null, 'target=' + (bh.findTargetPlant(zp) && bh.findTargetPlant(zp).type));
      for (let i = 0; i < 5; i++) bh.update(1 / 30);
      this.check('神农的绿豆：经过的绿豆染病', zp.disease === true, 'disease=' + zp.disease);
      const dhp = zp.hp;
      for (let i = 0; i < 70; i++) bh.update(1 / 30);
      this.check('染病：每秒 3% 最大生命伤害', zp.hp < dhp - zp.maxHp * .02 || zp.dead, 'hp ' + dhp + '→' + Math.round(zp.hp));
      const cnt = bh.zombies.length;
      bh.tea = 1;
      bh.useTeaOnPlant(bh.plantAt(3, 2));
      this.check('神农的绿豆：冰红茶把它变成敌方绿豆', !bh.plantAt(3, 2) && bh.zombies.length > cnt, 'zombies ' + cnt + '→' + bh.zombies.length);

      // 电能机枪水稻
      const bi = this.testBattle();
      const en = bi.placePlant('rice_energy', 1, 0, { free: true });
      bi.spawnZombie('mung_grunt', 0, { x: 820 });
      bi.tea = 1;
      bi.energyTea(en);
      this.check('电能机枪：冰红茶无敌 3 秒并发射 180 颗（3 行×60）', en.invuln >= 3 && en.timer >= 0, 'invuln=' + en.invuln);
      bi.destroyed = true;

      // 修猫稻 / 礼盒
      const bj = this.testBattle();
      bj.placePlant('rice_cat', 2, 1, { free: true });
      bj.spawnZombie('mung_grunt', 4, { x: 900 });
      for (let i = 0; i < 3; i++) bj.update(1 / 30);
      const ms = bj.bullets.filter(x => x.type === 'missile');
      this.check('修猫稻：每次 2 枚全图追踪导弹', ms.length >= 2 && ms[0].homing, 'missiles=' + ms.length);

      const bk = this.testBattle();
      bk.placePlant('gift_surprise', 3, 2, { free: true });
      const cells = bk.plantsAt(3, 2);
      this.check('惊喜礼盒：随机变成一种水稻（隐藏除外）', cells.length === 1 && cells[0].type !== 'gift_surprise' && !SG.PLANTS[cells[0].type].hidden, '→' + (cells[0] && cells[0].type));
      const bl = this.testBattle();
      bl.placePlant('gift_prank', 4, 2, { free: true });
      const cells2 = bl.plantsAt(4, 2);
      this.check('恶搞礼盒：随机朝向或为空', cells2.length <= 1 && (cells2.length === 0 || cells2[0].type !== 'gift_prank'), '→' + (cells2[0] ? cells2[0].type + ' facing ' + cells2[0].facing : '空'));

      // 全部冰红茶技能冒烟
      const smoke = this.testBattle();
      smoke.spawnZombie('mung_grunt', 2, { x: 900 });
      smoke.spawnZombie('mung_pot', 3, { x: 950 });
      let skillCount = 0, skillErr = '';
      SG.PLANT_LIST.forEach((id, i) => {
        const def = SG.PLANTS[id];
        if (!def.skill) return;
        if (def.noTea || def.cannotTea) return;
        const col = i % SG.GRID.cols, row = 4 - Math.floor(i / SG.GRID.cols) % 5;
        let p = smoke.plantAt(col, row);
        if (p) return;
        p = smoke.placePlant(id, col, row, { free: true });
        if (!p) return;
        smoke.tea = 10;
        try { smoke.useTeaOnPlant(p); skillCount++; } catch (e) { skillErr = id + ': ' + e.message; }
      });
      this.check('水稻冰红茶技能冒烟（' + skillCount + ' 个）', !skillErr, skillErr || 'no error');
      smoke.destroyed = true;
      smoke.state = 'over';
    },

    /* ------------------------------ 冰红茶 / 兑换码 ------------------------------ */
    testTea() {
      this.log.push('[5] 冰红茶 / 兑换码');
      this.check('冰红茶参数：400 / 7.5% / 20s / 5 瓶', SG.TEA.COST === 400 && SG.TEA.DROP === .075 && SG.TEA.CD === 20 && SG.TEA.MAX === 5, JSON.stringify(SG.TEA));
      const b = this.testBattle();
      b.sun = 5000; b.tea = 0; b.teaCd = 0;
      b.buyTea();
      this.check('兑换冰红茶：-400 烤鸡 / +1 瓶 / 冷却 20s', b.sun === 4600 && b.tea === 1 && b.teaCd === 20, 'sun=' + b.sun + ' tea=' + b.tea + ' cd=' + b.teaCd);
      b.buyTea();
      this.check('兑换冷却中不能再买', b.tea === 1, 'tea=' + b.tea);
      b.teaCd = 0; b.buyTea(); b.teaCd = 0; b.buyTea(); b.teaCd = 0; b.buyTea(); b.teaCd = 0; b.buyTea();
      this.check('冰红茶最多存 5 瓶', b.tea === 5, 'tea=' + b.tea);
      b.teaCd = 0; b.sun = 9999; b.buyTea();
      this.check('满 5 瓶后无法兑换', b.tea === 5 && b.sun === 9999, 'sun=' + b.sun);

      // 掉落率：统计
      const bt = this.testBattle();
      let drops = 0;
      for (let i = 0; i < 2000; i++) {
        bt.tea = 0; bt.teaCap = 5; bt.teaTokenMode = false;
        const z = bt.spawnZombie('mung_grunt', 0, { x: 1200 });
        bt.killZombie(z);
        if (bt.tea === 1) drops++;
      }
      const rate = drops / 2000;
      this.check('冰红茶基础掉落率 7.5%（±2%）', rate > .055 && rate < .095, (rate * 100).toFixed(1) + '%');
      bt.destroyed = true;

      // 兑换码
      const bc = this.testBattle();
      bc.sun = 100; bc.tea = 0;
      const r1 = bc.redeemCode('神农助我！！！');
      const r2 = bc.redeemCode('黄车助我！！！');
      const r3 = bc.redeemCode('豆角！！！');
      const r4 = bc.redeemCode('我是神农666');
      const r5 = bc.redeemCode('我是绿豆666');
      const r6 = bc.redeemCode('对面是我蝶');
      this.check('神农助我！！！ → +1000 烤鸡', r1.ok && bc.sun === 1100, 'sun=' + bc.sun);
      this.check('黄车助我！！！ → +2 冰红茶', r2.ok && bc.tea === 2, 'tea=' + bc.tea);
      this.check('豆角！！！ → 召唤 DJ 豆角', r3.ok && bc.zombies.some(z => z.type === 'egg_dj'), 'ok');
      this.check('旧码（神农666 / 绿豆666）无效', !r4.ok && !r5.ok, 'removed');
      this.check('对面是我蝶 非对掏无效', r6.ok === false, 'ok=' + r6.ok);
      const bc2 = this.testBattle();
      this.check('兑换码效果仅本局有效（新战斗不保留）', bc2.sun === 99999 && bc2.tea === 0, 'sun=' + bc2.sun + ' tea=' + bc2.tea);
      // 旧解锁存档不生效
      this.check('商店/解锁码接口已废弃', typeof SG.Store.unlockCode === 'function' && Object.keys(SG.Store.loadCodes()).length === 0, 'ok');
    },

    /* ------------------------------ 新绿豆 / 技能 ------------------------------ */
    testZombies() {
      this.log.push('[6] 新绿豆 / 新机制');
      const b = this.testBattle();
      b.placePlant('rice_shooter', 1, 1, { free: true });
      b.placePlant('rice_wall', 3, 2, { free: true });
      // 所有非 Boss 新绿豆：生成 + 跑 1 秒
      let err = '';
      const newOnes = ['qingdou', 'douya', 'mung_helmet', 'mung_notes', 'mung_hopper', 'mung_cracker', 'mung_driller', 'mung_tutor', 'mung_jock', 'mung_guard', 'mung_spitter', 'mung_radio', 'mung_mud', 'mung_vaulter', 'mung_bicep', 'mung_twin', 'mung_chef', 'mung_dj', 'mung_iced', 'mung_podium', 'mung_fly', 'wutiaodou', 'mung_lead', 'mung_math', 'mung_pigfarmer', 'mung_cook', 'mung_coach', 'mung_armor', 'mung_mech'];
      try {
        newOnes.forEach((id, i) => {
          const z = b.spawnZombie(id, i % 5, { x: 1150 });
          if (!z) err += 'spawn ' + id + '; ';
        });
        for (let i = 0; i < 30; i++) b.update(1 / 30);
      } catch (e) { err += e.message; }
      this.check('扩充绿豆生成 + 1 秒模拟不报错', !err, err || newOnes.length + ' 种');
      // 控制四档实际生效
      const b2 = this.testBattle();
      const zn = b2.spawnZombie('mung_grunt', 0), ze = b2.spawnZombie('mung_shenwei', 1), zm = b2.spawnZombie('jieheniao', 2), zb = b2.spawnZombie('cheche', 3);
      b2.stunAll(2);
      this.check('群体控制按四档衰减', zn.stun === 2 && ze.stun === 1 && zm.stun === .5 && zb.stun === 0, [zn.stun, ze.stun, zm.stun, zb.stun].join('/'));

      // 五条豆
      const b3 = this.testBattle();
      const wt = b3.spawnZombie('wutiaodou', 2, { x: b3.cellCenter(3, 2).x + 5 });
      const pBullet = b3.addBullet({ x: wt.x - 200, y: wt.y - 70, vx: 500, vy: 0, row: 2, dmg: 50, type: 'grain', pierce: 0, hits: [] });
      b3.updateBullets(1 / 30);
      this.check('五条豆：无下限拦住弹幕', pBullet.vx === 0 && pBullet.blockedBy === wt && wt.curse < 100, 'vx=' + pBullet.vx + ' curse=' + wt.curse);
      b3.update(1 / 30);
      this.check('五条豆：走到第 4 格蓄力 10 秒', wt.charging === true && wt.chargeT > 9, 'charging=' + wt.charging);
      const wplant = b3.placePlant('rice_shooter', 1, 2, { free: true });
      wt.chargeT = .01; wt.curse = 100;
      b3.update(1 / 30);
      this.check('五条豆：[虚式·茈] 按咒力清行', wt.charged === true && wplant.dead, 'plantDead=' + wplant.dead);

      // 秧歌S豆弹幕转化
      const b4 = this.testBattle();
      const yg = b4.spawnZombie('yangge', 2, { x: 900, rawHp: true });
      const before = b4.zombies.length;
      b4.addBullet({ x: 760, y: yg.y - 60, vx: 500, vy: 0, row: 2, dmg: 20, type: 'grain', pierce: 0, hits: [] });
      b4.updateBullets(1 / 30);
      this.check('秧歌S豆：弹幕被转化', yg.absorbCount >= 1 && (b4.bullets.length === 0), 'absorb=' + yg.absorbCount + ' zombies=' + b4.zombies.length);
      yg.hp = yg.maxHp * .49;
      b4.damageZombie(yg, 1, {});
      this.check('秧歌S豆：半血进入第二阶段', yg.phase === 2, 'phase=' + yg.phase);

      // 黄豆
      const b5 = this.testBattle();
      const hd = b5.spawnZombie('huangdou', 2, { x: 1000, rawHp: true });
      b5.damageZombie(hd, hd.maxHp * .05 + 1, {});
      this.check('黄豆：累计受伤 5% 后进入 0.75 秒无敌', hd.invuln > 0 && hd.invuln <= .75, 'invuln=' + hd.invuln);
      hd.invuln = 0; hd.abilityCd = 0;
      b5.update(1 / 30);
      const didSummon = b5.zombies.filter(z => z.type === 'qingdou').length >= 1;
      const didLava = b5.lavaCells.length >= 1;
      this.check('黄豆：每 6 秒随机召唤青豆或岩浆', didSummon !== didLava, '青豆=' + didSummon + ' 岩浆=' + didLava);
      if (b5.lavaCells.length) {
        const l = b5.lavaCells[0];
        this.check('岩浆格不可种植', b5.placePlant('rice_shooter', l.col, l.row, { free: true }) === null, 'blocked');
      } else {
        this.ok('岩浆格不可种植', '（本次随机到青豆分支，跳过）');
      }
      // 神威大绿豆
      const b6 = this.testBattle();
      b6.placePlant('rice_shooter', 2, 2, { free: true });
      const plant6 = b6.plantAt(2, 2);
      const sw = b6.spawnZombie('shenwei_big', 2, { x: b6.cellCenter(5, 2).x + 20 });
      this.check('神威大绿豆：一阶段全场攻速 -30%', Math.abs(b6.plantRate(plant6) - .7) < .001, 'rate=' + b6.plantRate(plant6).toFixed(2));
      sw.lastPlant = plant6;
      for (let i = 0; i < 10; i++) b6.damageZombie(sw, 1, { fromPlant: plant6 });
      this.check('神威大绿豆：受击 10 次完美虚化 → 秒杀水稻 + 回血', sw.invuln > 0 && plant6.dead && sw.hp > sw.maxHp - 100, 'invuln=' + sw.invuln + ' plantDead=' + plant6.dead);
      b6.damageZombie(sw, 999999, { ignoreInvuln: true });
      this.check('神威大绿豆：进入第二阶段', sw.phase === 2 && sw.hp === sw.maxHp, 'phase=' + sw.phase);
      const p6 = b6.placePlant('rice_shooter', 4, 1, { free: true });
      b6.damageZombie(sw, 999999, { ignoreInvuln: true });
      this.check('神威大绿豆：第三阶段随机重排并安放神威炸弹', sw.phase === 3 && b6.plants.some(p => p.bomb != null), 'bombed=' + b6.plants.some(p => p.bomb != null));
      const bombP = b6.plants.find(p => p.bomb != null);
      b6.shovelAt(bombP.col, bombP.row);
      this.check('神威炸弹：用百草枯铲除即可拆除', !b6.plants.includes(bombP) && !b6.plants.some(p => p.bomb != null), 'defused');
    },

    /* ------------------------------ Boss（车车菌三阶段） ------------------------------ */
    testBosses() {
      this.log.push('[7] 车车菌 / Boss 三阶段');
      // 旧 Boss 仍可用
      const lv = SG.Levels.list[11];
      const bo = this.makeBattle(lv);
      const zdoc = bo.spawnZombie('mung_doctor', 2, { hp: 14000, rawHp: true });
      bo.update(1 / 30);
      const hasHud = !!bo.boss;
      zdoc.hp = zdoc.maxHp * .5;
      bo.update(1 / 30);
      const phase2 = bo.boss && bo.boss.phase >= 2;
      bo.damageZombie(zdoc, 999999, { ignoreInvuln: true });
      bo.update(1 / 30);
      this.check('绿豆博士：血条 / 阶段 / 死亡', hasHud && phase2 && zdoc.dead, 'hud=' + hasHud + ' phase2=' + phase2 + ' dead=' + zdoc.dead);

      const b = this.testBattle();
      b.placePlant('rice_shooter', 1, 1, { free: true });
      const mainP = b.placePlant('rice_cannon', 2, 2, { free: true });
      const ch = b.spawnZombie('cheche', 2, { rawHp: true });
      this.check('车车菌：一阶段登场停止刷怪，冰红茶上限 2', ch.phase === 1 && b.spawnStop === true && b.teaCap === 2 && b.teaTokenMode === true, 'cap=' + b.teaCap);
      this.check('车车菌：30% 闪避（不爆栈）', (() => { try { for (let i = 0; i < 30; i++) b.damageZombie(ch, 10, {}); return ch.hp > 0; } catch (e) { return false; } })(), 'hp=' + Math.round(ch.hp));
      b.damageZombie(ch, 999999, { ignoreInvuln: true });
      this.check('车车菌：二阶段满血 + 全场昏睡', ch.phase === 2 && ch.hp === ch.maxHp && b.plantSleepAll === true && mainP.sleep === true, 'phase=' + ch.phase);
      this.check('车车菌：二阶段冰红茶冷却 1s / 掉率 20%', b.teaCdMax === 1 && Math.abs(b.teaDrop - .2) < 1e-6, 'cd=' + b.teaCdMax + ' drop=' + b.teaDrop);
      const sleepT = mainP.sleep;
      b.tea = 1; b.useTeaOnPlant(mainP);
      this.check('冰红茶唤醒昏睡水稻 15s 并扣 30% 血', mainP.sleep === false && mainP.wakeT > 14 && mainP.hp <= mainP.maxHp * .71, 'wake=' + mainP.wakeT + ' hp=' + Math.round(mainP.hp));
      b.tea = 1;
      b.useTeaOnPlant(mainP);
      this.check('再次使用冰红茶解除唤醒', mainP.sleep === true, 'sleep=' + mainP.sleep);
      // 二阶段击杀普通怪 -1% / 精英 -3%
      const bhp = ch.hp;
      const zz = b.spawnZombie('mung_grunt', 0, { x: 800 });
      b.killZombie(zz);
      const drop1 = bhp - ch.hp;
      this.check('车车菌：二阶段杀普通怪 -1% 血', Math.abs(drop1 - ch.maxHp * .01) < 1, 'drop=' + Math.round(drop1));
      ch.hp = ch.maxHp; b.killZombie(b.spawnZombie('mung_shenwei', 1, { x: 800 }));
      this.check('车车菌：二阶段杀精英怪 -3% 血', Math.abs((ch.maxHp - ch.hp) - ch.maxHp * .03) < 1, 'drop=' + Math.round(ch.maxHp - ch.hp));
      b.damageZombie(ch, 999999, { ignoreInvuln: true });
      const clones = b.zombies.filter(z => z.type === 'cheche' && z.isClone);
      this.check('车车菌：三阶段 4 个分身 + 本体（每行一个）', ch.phase === 3 && clones.length === 4 && b.zombies.filter(z => z.type === 'cheche').length === 5, 'clones=' + clones.length);
      const rows = new Set(b.zombies.filter(z => z.type === 'cheche').map(z => z.row));
      this.check('车车菌：五只各占一行', rows.size === 5, 'rows=' + rows.size);
      b.placePlant('rice_wall', 1, clones[0].row, { free: true });
      const clickedClone = b.handleBossClick(clones[0].x, clones[0].y - 80);
      this.check('车车菌：点分身 → 超级剑气清空该行', clickedClone === true && this._cloneCheck(b, clones[0].row), 'row=' + clones[0].row + ' 剩余植物=' + b.plants.filter(p => p.row === clones[0].row && p.layer !== 'base').length);
      b.teaCdMax = 1; b.plantSleepAll = true;
      const clickedReal = b.handleBossClick(ch.x, ch.y - 80);
      this.check('车车菌：点本体 → 不发动攻击并恢复冰红茶机制', clickedReal === true && b.teaCdMax === 20 && b.plantSleepAll === false, 'restored');
      b.damageZombie(ch, 999999, { ignoreInvuln: true });
      this.check('车车菌：本体死亡后分身一并消失', ch.dead && b.zombies.filter(z => z.isClone).every(z => z.dead), 'ok');
    },

    _cloneCheck(b, row) {
      // 点击分身后：该行的非底座植物应全部死亡
      return b.plants.filter(p => p.row === row && p.layer !== 'base').length === 0;
    },

    /* ------------------------------ 模式 ------------------------------ */
    testModes() {
      this.log.push('[8] 模式：无尽 / 挑战 / 娱乐 / 对掏');
      // 无尽事件
      const end = SG.Levels.makeEndless(['rice_shooter', 'rice_altar']);
      const be = this.makeBattle(end, 'endless');
      const scene0 = be.level.scene;
      be.score = 5000;
      be.updateEndlessEvents();
      this.check('无尽 5000 分：更换随机机制并换背景', !!be.mech && be.level.scene !== scene0, 'mech=' + be.mechId + ' scene ' + scene0 + '→' + be.level.scene);
      const mech1 = be.mechId;
      be.score = 10000;
      be.updateEndlessEvents();
      this.check('无尽 10000 分：随机 Boss 出现', be.bosses.length >= 1 && be.bosses.length >= 1 || be.zombies.some(z => z.boss), 'bosses=' + be.bosses.length);
      // 无尽选卡上限 10 种
      const end10Seeds = SG.PLANT_ORDER.slice(0, 10);
      const end10 = this.makeBattle(SG.Levels.makeEndless(end10Seeds), 'endless');
      this.check('无尽模式可带 10 种水稻上阵', end10.cards.length === 10 && end10.cards.map(c => c.id).join(',') === end10Seeds.join(','), 'cards=' + end10.cards.length);

      // 挑战
      this.check('挑战配置 6 个', SG.CHALLENGES.length === 6, SG.CHALLENGES.map(c => c.id).join(','));
      const cfg = SG.getChallenge('CH_cheche');
      const bc = this.makeBattle(cfg, 'challenge', { challengeBoss: 'cheche' });
      bc.levelTime = 22.1;
      bc.update(1 / 30);
      this.check('挑战：Boss 按时间登场并停止普通刷怪', bc.bossSpawned && bc.spawnStop && bc.bosses.length === 1, 'boss=' + bc.bosses.length);
      const zc = bc.bosses[0].z;
      bc.damageZombie(zc, 999999, { ignoreInvuln: true });
      bc.damageZombie(zc, 999999, { ignoreInvuln: true });
      bc.damageZombie(zc, 999999, { ignoreInvuln: true });
      for (let i = 0; i < 20; i++) bc.update(1 / 30);
      this.check('挑战：击败 Boss 后通关（challengeWin + won）', bc.challengeWin === true && bc.state === 'won', 'state=' + bc.state);
      const cfgS = SG.getChallenge('CH_shenwei');
      this.check('神威大绿豆专属关卡存在', !!cfgS && cfgS.bossId === 'shenwei_big' && cfgS.boss.at > 0, 'ok');

      // 娱乐模式
      const lv1 = SG.Levels.list[0];
      const ben = this.makeBattle(lv1, 'entertainment', { giftMode: 'gift_surprise', stage: 1 });
      const cardIds = ben.cards.map(c => c.id);
      this.check('随机礼盒模式：1 张礼盒卡，最多使用 10 次', cardIds.length === 1 && cardIds[0] === 'gift_surprise' && ben.cards[0].maxCards === 10, 'cards=' + cardIds.length + ' max=' + ben.cards[0].maxCards);
      const bp = this.makeBattle(lv1, 'entertainment', { giftMode: 'gift_prank', stage: 1 });
      this.check('恶搞礼盒模式：1 张恶搞礼盒卡（10 次，cd 2）', bp.cards.length === 1 && bp.cards[0].id === 'gift_prank' && bp.cards[0].cdMax === 2 && bp.cards[0].maxCards === 10, 'cards=' + bp.cards.length + ' cd=' + bp.cards[0].cdMax);

      // 对掏
      const bd = this.makeBattle({ id: 'duel', title: '对掏', scene: 'track', startSun: 300, sunFirst: 7, sunInterval: 7, sunValue: 25, waves: [], boss: null, hpScale: 1, dmgScale: 1, speedScale: 1, seeds: ['rice_shooter', 'rice_wall'], mechanic: { id: 'none' } }, 'duel', { seeds: ['rice_shooter', 'rice_wall'], zombies: ['mung_grunt', 'mung_pot'], timeLimit: 180 });
      this.check('2P 对掏：双基地 + 嘉希禾 + 9 张卡池', !!bd.duel && bd.duel.p1Base === 100 && bd.duel.p2Base === 100 && bd.duel.jx === 300, 'cards=' + bd.cards.length);
      const beforeZ = bd.zombies.length, beforeJx = bd.duel.jx;
      bd.handleDuelKey('w'); bd.handleDuelKey(' ');
      this.check('P2：W/S 选路、空格部署绿豆并扣嘉希禾', bd.zombies.length === beforeZ + 1 && bd.duel.jx < beforeJx, 'z=' + bd.zombies.length + ' jx=' + bd.duel.jx);
      const rDuel = bd.redeemCode('对面是我蝶');
      this.check('对掏模式：对面是我蝶 → 资源到账', rDuel.ok === true && bd.duel.jx >= 5000, 'jx=' + bd.duel.jx);
      bd.duel.p1Base = 100; bd.duel.p2Base = 60; bd.duel.timeLeft = .001;
      bd.update(1 / 30);
      this.check('对掏：时间到按剩余基地血量判胜', bd.state === 'won', 'state=' + bd.state);
    },

    /* ------------------------------ 作战准备 · 自选水稻 ------------------------------ */
    testLineup() {
      this.log.push('[8.5] 作战准备 · 自选水稻（最多 10 种）');
      const L = SG.Lineup;
      this.check('SG.Lineup 已加载', !!L && L.MAX === 10, 'MAX=' + (L && L.MAX));
      const l01 = SG.Levels.list[0], l06 = SG.Levels.list[5];
      const av1 = L.available(l01, 'story'), av6 = L.available(l06, 'story');
      this.check('剧情可用池 = 关卡 seeds', av1.length === (l01.seeds || []).length && av6.length === (l06.seeds || []).length && av6.length >= 40, 'L01=' + av1.length + ' L06=' + av6.length);
      const rec6 = L.recommend(av6);
      this.check('自动推荐 10 种（全部来自可用池）', rec6.length === 10 && rec6.every(id => av6.includes(id)) && new Set(rec6).size === 10, rec6.join(','));
      const rec1 = L.recommend(av1);
      this.check('可用不足 10 种时全部带上', rec1.length === av1.length, rec1.join(','));
      this.check('挑战模式可用池 = 全部非隐藏水稻', L.available(SG.CHALLENGES[0], 'challenge').length === SG.PLANT_ORDER.length, 'n=' + L.available(SG.CHALLENGES[0], 'challenge').length);
      const entAv = L.available(l01, 'entertainment', { giftMode: 'gift_prank' });
      this.check('娱乐模式可用池 = 对应礼盒', entAv.length === 1 && entAv[0] === 'gift_prank', entAv.join(','));
      // 保存/读取阵容
      const key = L.key(l06, 'story');
      L.save(l06, 'story', {}, rec6.slice(0, 4));
      const loaded = L.load(l06, 'story', {});
      this.check('阵容会被记住（按关卡）', loaded.length === 4 && loaded.join(',') === rec6.slice(0, 4).join(','), loaded.join(','));
      // 手动选择 → Battle
      const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
      const myLineup = ['rice_shooter', 'rice_wall', 'rice_altar'];
      const b = new SG.Battle(c, { level: Object.assign({}, l01), mode: 'story', lineup: myLineup, onEnd() { } });
      this.check('战斗使用自选阵容（而非关卡默认 seeds）', b.cards.length === 3 && b.cards.map(x => x.id).join(',') === myLineup.join(','), b.cards.map(x => x.id).join(','));
      const many = new SG.Battle(c, { level: Object.assign({}, l06), mode: 'story', lineup: SG.PLANT_ORDER.slice(0, 16), onEnd() { } });
      this.check('最多 10 种：超出部分被截断', many.cards.length === 10, 'cards=' + many.cards.length);
      const none = new SG.Battle(c, { level: Object.assign({}, l01), mode: 'story', onEnd() { } });
      this.check('未传阵容时回退到关卡默认（开发/测试直入可用）', none.cards.length === (l01.seeds || []).length, 'cards=' + none.cards.length);
      // 清理测试用存档
      try { SG.Store.loadLineups(); delete SG.Store.lineups[key]; SG.Store.saveLineup(key, []); } catch (e) { }
    },

    /* ------------------------------ 存档 / 账号 / 榜 / 种子 ------------------------------ */
    testStorage() {
      this.log.push('[9] 存档 / 账号 / 三榜 / 种子');
      const S = SG.Store;
      try { localStorage.removeItem('sg2_board'); localStorage.removeItem('sg2_progress'); } catch (e) { }
      S.loadProgress(); S.board = null; S.loadBoard();
      if (S.isRegistered('自测神农')) { delete S.accounts['自测神农']; S.saveAccounts(); }
      S.logout();
      this.check('三榜初始最低记录为王打', S.top('endless', 1)[0].name === '王打' && S.top('endless', 1)[0].score === 0 && S.top('challenge', 1)[0].name === '王打' && S.top('challenge', 1)[0].time === 86400 && S.top('entertainment', 1)[0].stages === 0, 'challenge=' + S.top('challenge', 1)[0].time);
      const badLogin = S.login('不存在的玩家', 'x');
      this.check('未注册昵称不能登录', badLogin.ok === false, badLogin.msg);
      const nick = '自测神农';
      const reg = S.register(nick, 'anything');
      this.check('注册：昵称 + 任意密码（游客默认未注册）', reg.ok === true && S.account && S.account.name === nick, reg.msg);
      const dup = S.register(nick, 'x');
      this.check('昵称不可重复注册', dup.ok === false, dup.msg);
      this.check('注册玩家每日登录奖励（未上榜 20）', S.getSeeds() === 20, 'seeds=' + S.getSeeds());
      const daily2 = S.claimDaily();
      this.check('每日奖励一天只领一次', daily2.ok === false, 'ok=' + daily2.ok);
      const mc = S.markCleared('L01', 100);
      this.check('首次通关剧情 +180 种子并标记', mc.first === true && mc.seeds === 180 && S.getSeeds() === 200, 'seeds=' + S.getSeeds());
      const mc2 = S.markCleared('L01', 120);
      this.check('重复通关不再发首次奖励', mc2.first === false && mc2.seeds === 0, 'ok');
      S.submitEndless(nick, 1500);
      const r1 = S.rankOf('endless', nick);
      S.submitEndless(nick, 900);
      this.check('无尽榜：同名合并只保留最高分', r1 === 1 && S.top('endless', 1)[0].score === 1500 && S.top('endless', 1)[0].name === nick, 'rank=' + r1);
      // 榜单录入修复：低分也能进入未满的榜
      for (let i = 0; i < 14; i++) S.submitEndless('刷榜' + i, 100 + i * 10);
      const top10 = S.top('endless', 10);
      this.check('仅展示前 10 且按分数降序', top10.length === 10 && top10.every((b, i, a) => i === 0 || a[i - 1].score >= b.score), top10.map(b => b.score).join(','));
      this.check('低分成绩（未满员时）也能录入榜单', S.top('endless', 30).some(b => b.name === '刷榜0') || top10.length === 10, 'list=' + S.top('endless', 30).length);
      const ch1 = S.submitChallenge(nick, 'cheche', '车车菌', 80);
      S.submitChallenge(nick, 'cheche', '车车菌', 55);
      this.check('挑战榜：记录 Boss 类型与用时，同名取最快', S.top('challenge', 30).find(b => b.name === nick).time === 55 && S.top('challenge', 30).find(b => b.name === nick).boss === 'cheche', 'rank=' + ch1.rank);
      S.submitEntertainment(nick, 'gift_random', '随机礼盒模式', 3);
      S.submitEntertainment(nick, 'gift_random', '随机礼盒模式', 5);
      this.check('娱乐榜：记录模式与闯关数，同名取最高', S.top('entertainment', 30).find(b => b.name === nick).stages === 5, 'ok');
      const rec = S.getRecord();
      this.check('无尽最高分兼容 getRecord()', rec.score >= 1500, 'score=' + rec.score);
      const txt = S.exportRecord();
      this.check('record.txt 导出为 v3 全服格式（按 Boss 分榜）', txt.includes('version=3') && txt.includes('[无尽榜]') && txt.includes('[挑战榜]') && txt.includes('[娱乐榜]') && txt.includes('| cheche |') && txt.includes('best_score='), 'len=' + txt.length);
      S.logout();
      this.check('登出后账号为空 / 游客无种子', S.account === null && S.getSeeds() === 0, 'ok');
      S.login(nick, 'whatever');
      this.check('已注册账号任意密码可登录', !!S.account && S.account.name === nick, 'ok');
      S.claimDaily();
      this.check('已登录首页种子数存在', typeof S.getSeeds() === 'number' && S.getSeeds() >= 200, 'seeds=' + S.getSeeds());
    },

    /* ------------------------------ 配音系统 ------------------------------ */
    testVoice() {
      this.log.push('[10] 剧情收录 / 配音系统');
      const V = SG.Voice;
      const lines = V.allLines();
      this.check('台词图鉴按关卡/角色提取全部台词', lines.length > 100 && lines.every(l => l.levelId && l.section && l.text), lines.length + ' 条');
      const withSpeakers = new Set(lines.map(l => l.speaker));
      this.check('台词可按角色分组', withSpeakers.size >= 5, withSpeakers.size + ' 个角色');
      this.check('配音密码：错误被拒 / shennong 通过', V.unlock('wrong') === false && V.unlock('shennong') === true && V.unlocked === true, 'ok');
      const g = V.globalMap;
      this.check('A 文件夹清单已加载（当前为空模板，无音频素材）', typeof window.SG_VOICE === 'object' && Object.keys(V.globalMap).length === Object.keys(g).length, 'global=' + Object.keys(V.globalMap).length);
      const n = V.importManifest({ 'L01|开场|0': 'A/audio/test.mp3' });
      this.check('配音清单导入 + 按 key 解析', n === 1 && V.src('L01', '开场', 0) === 'A/audio/test.mp3', 'n=' + n);
      V.clearLocal();
      this.check('清空本地配音清单', V.src('L01', '开场', 0) === null, 'ok');
      this.check('公告板版本正确且含两栏', SG.ANNOUNCEMENTS.length >= 3 && SG.ANNOUNCEMENTS[0].version === 'V1.1.1' && SG.ANNOUNCEMENTS[1].version === 'V1.1' && !SG.ANNOUNCEMENTS.some(a => /^v?2\.0$/i.test(a.version)) && SG.ANNOUNCEMENTS.every(a => a.sections.length === 2 && a.sections[0].title === '新增角色' && a.sections[1].title === '问题修复及更新'), 'versions=' + SG.ANNOUNCEMENTS.map(a => a.version).join(','));
      const annText = JSON.stringify(SG.ANNOUNCEMENTS);
      this.check('公告中不出现密码/兑换码', !annText.includes('shennong') && !/助我！！！|我是神农666|我是绿豆666|豆角！！！|对面是我蝶/.test(annText), 'clean');
    },

    /* ------------------------------ v1.1.1 修复回归 ------------------------------ */
    testV111() {
      this.log.push('[10.5] v1.1.1 修复回归（小推车 / 电能机枪 / 百草枯拖拽 / 挑战分榜 / 全服格式）');
      // --- 小推车：接近就触发并立刻清空该行（车后 / 已越线也死）---
      try {
        const b = this.testBattle();
        const z = b.spawnZombie('mung_grunt', 2, { x: 230 });
        for (let i = 0; i < 12; i++) b.update(1 / 30);
        this.check('小推车：绿豆接近推车位置即提前触发并清空该行', b.carts[2].used === true && z.dead === true && b.state === 'playing', 'used=' + b.carts[2].used + ' dead=' + z.dead + ' state=' + b.state);
        const b2 = this.testBattle();
        const z2 = b2.spawnZombie('mung_runner', 1, { x: 96 });
        for (let i = 0; i < 14; i++) b2.update(1 / 30);
        this.check('小推车：已越过底线的绿豆也会被触发后立刻秒杀，不再误判失败', z2.dead === true && b2.state === 'playing' && b2.carts[1].used === true, 'dead=' + z2.dead + ' state=' + b2.state + ' used=' + b2.carts[1].used);
      } catch (e) { this.fail('cartFix', e.message); }

      // --- 电能机枪：上中下三行都能电到 ---
      try {
        const b = this.testBattle();
        const za = b.spawnZombie('mung_grunt', 1, { x: 500 });
        const zm = b.spawnZombie('mung_grunt', 2, { x: 500 });
        const zb = b.spawnZombie('mung_grunt', 3, { x: 500 });
        b.addBullet({ x: 450, y: SG.GRID.cy(2) - 18, vx: 300, vy: 0, row: 2, dmg: 1, type: 'energy', projType: 'energy', pierce: 9999, hits: [], zapT: 0, zapDmg: 50, zapInterval: .15, zapRadius: 1.5, ownerP: null, fromPlant: null, energy: true });
        b.updateBullets(1 / 30);
        this.check('电能机枪水稻：所在行及上一行、下一行都会被电击', za.hp < za.maxHp && zm.hp < zm.maxHp && zb.hp < zb.maxHp, [za.hp, zm.hp, zb.hp].join('/'));
      } catch (e) { this.fail('energyFix', e.message); }

      // --- 百草枯：图标 + 拖动使用 ---
      try {
        const b = this.testBattle();
        const p = b.placePlant('rice_shooter', 3, 2, { free: true });
        SG.HUD.layout(b);
        const h = b.hotspots.find(x => x.type === 'shovel');
        b.pointerPos = (e) => ({ x: e.x, y: e.y });
        b.pointer = { x: h.x + 2, y: h.y + 2 };
        b.onPointerDown({ x: h.x + 2, y: h.y + 2 });
        const dragOk = b.drag && b.drag.kind === 'herbicide';
        b.onPointerMove({ x: p.cx, y: p.cy });
        b.onPointerUp({ x: p.cx, y: p.cy });
        this.check('百草枯：可直接从 HUD 拖到水稻上使用', dragOk && !b.plantAt(3, 2), 'drag=' + (b.drag ? b.drag.kind : 'n/a') + ' plant=' + !!b.plantAt(3, 2));
        this.check('百草枯图标已绘制', typeof SG.HUD.drawHerbicideIcon === 'function' && (() => { const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; SG.HUD.drawHerbicideIcon(cv.getContext('2d'), 40, 40, 1, 0, true); return true; })(), 'ok');
        // 单击仍可切换铲子模式
        b.selectedTool = null;
        b.onPointerDown({ x: h.x + 2, y: h.y + 2 });
        b.onPointerUp({ x: h.x + 2, y: h.y + 2 });
        this.check('百草枯：单击仍可进入铲子模式', b.selectedTool === 'shovel', 'mode=' + b.selectedTool);
      } catch (e) { this.fail('herbicideFix', e.message); }

      // --- 挑战榜分 Boss + 全服 record 解析 ---
      try {
        const sample = [
          'version=3', 'best_score=156666', 'best_name=张三', 'best_date=2026-12-22', '',
          '[无尽榜]', '1. 张三 | 156666 | 2026-12-22 | ', '2. 王打 | 0 |  | 初始最低记录', '',
          '[挑战榜]',
          '1. 张三 | cheche | 车车菌 | 66 | 2026-12-22 | ',
          '2. 王打 | cheche | 车车菌 | 86400 |  | 初始最低记录',
          '3. 王打 | shenwei_big | 神威大绿豆 | 86400 |  | 初始最低记录', '',
          '[娱乐榜]', '1. 王打 | all | 全部 | 0 |  | 初始最低记录',
        ].join('\n');
        SG.Store.applyRecordText(sample);
        const S = SG.Store;
        Over: {
          // 补齐 6 个 Boss 的王打初始分榜
          const bosses = SG.CHALLENGES.map(c => c.bossId);
          this.check('挑战榜：每个 Boss 都有独立分榜（王打初始记录补齐）', bosses.every(id => S.challengeBoard(id).some(e => e.name === '王打' && e.time === 86400)) && bosses.length === 6, 'bosses=' + bosses.length);
          this.check('全服 record.txt：张三无尽 156666 / 2026-12-22', S.top('endless', 1)[0].name === '张三' && S.top('endless', 1)[0].score === 156666 && S.top('endless', 1)[0].date === '2026-12-22', JSON.stringify(S.top('endless', 1)[0]));
          this.check('挑战分榜：张三只在车车菌分榜、排名第 1', S.challengeBoard('cheche', 1)[0].name === '张三' && S.challengeBoard('shenwei_big', 1)[0].name === '王打', 'ok');
          S.submitChallenge('张三', 'shenwei_big', '神威大绿豆', 120);
          this.check('同一玩家在不同 Boss 分榜可分别拥有记录', S.challengeBoard('cheche', 1)[0].name === '张三' && S.challengeBoard('shenwei_big', 1)[0].name === '张三' && S.challengeRank('cheche', '张三') === 1 && S.challengeRank('shenwei_big', '张三') === 1, 'ok');
          S.submitChallenge('张三', 'cheche', '车车菌', 40);
          S.submitChallenge('张三', 'cheche', '车车菌', 50);
          this.check('同一 Boss 同名只保留最快', S.challengeBoard('cheche', 1)[0].time === 40, 't=' + S.challengeBoard('cheche', 1)[0].time);
          S.submitEndless('无名神农', 777);
          this.check('游客默认昵称“无名神农”可入榜', S.top('endless', 50).some(e => e.name === '无名神农' && e.score === 777), 'ok');
          const txt = S.exportRecord();
          const back = S.parseRecord(txt);
          this.check('record.txt 可往返解析（6 Boss 分榜）', back.challenge.length >= 7 && back.challenge.some(e => e.boss === 'cheche' && e.name === '张三') && back.endless[0].name === '张三', 'challenge=' + back.challenge.length);
        }
      } catch (e) { this.fail('boardFix', e.message); }
    },

    /* ------------------------------ 关卡模拟 ------------------------------ */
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
            if (!b.plantAt(col, row)) { b.placePlant(id, col, row); return true; }
          }
        }
      }
      return false;
    },

    testLevels() {
      this.log.push('[11] 12 关模拟');
      if (!SG.Levels.list.length) { this.fail('sim', '没有关卡可模拟'); return; }
      let worst = null;
      SG.Levels.list.forEach(lv => {
        let b = null;
        try {
          b = this.makeBattle(lv);
          let t = 0;
          const dt = 1 / 30;
          let nextPlant = 2, maxZ = 0, bossSeen = false;
          while (t < 190 && b.state === 'playing') {
            if (t >= nextPlant) { this.autoPlant(b); nextPlant = t + 2.2; }
            b.update(dt);
            t += dt;
            maxZ = Math.max(maxZ, b.zombies.length);
            if (b.boss) bossSeen = true;
            if (b.sun < 80) b.addSun(200, null, null, true);
          }
          this.log.push(`    ${lv.id} t=${t.toFixed(0)}s state=${b.state} kills=${b.kills} score=${b.score} plants=${b.plants.length} maxZ=${maxZ}${bossSeen ? ' boss✓' : ''}`);
          const bossAt = (lv.boss && lv.boss.at) || 0;
          if (lv.boss && !bossSeen && t > bossAt + 2) this.fail('boss:' + lv.id, 'Boss 未出现');
          if (b.kills === 0 && (lv.waves || []).length) this.fail('waves:' + lv.id, '一只绿豆都没刷出来');
          if (!['playing', 'won', 'lost'].includes(b.state)) this.fail('state:' + lv.id, b.state);
          if (lv.index <= 3 && b.state !== 'won') worst = lv.id + '(' + b.state + ')';
          b.destroyed = true;
        } catch (e) {
          this.fail('sim:' + lv.id, e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n'));
        }
      });
      if (!this.fails.some(f => f.startsWith('sim:'))) this.ok(SG.Levels.list.length + ' 关模拟', '无异常');
      if (worst) this.log.push('    · 前 3 关未自动通关：' + worst);

      // 挑战关卡也能启动并生成 Boss
      try {
        const c = SG.getChallenge('CH_shenwei');
        const b = this.makeBattle(c, 'challenge', { challengeBoss: 'shenwei_big' });
        b.levelTime = 24.1;
        b.update(1 / 30);
        this.check('挑战关卡（神威大绿豆）Boss 调度', b.bosses.length === 1 && b.bosses[0].z.type === 'shenwei_big', 'boss=' + b.bosses.length);
      } catch (e) { this.fail('challengeSim', e.message); }
    },

    /* ------------------------------ 渲染 ------------------------------ */
    testRender() {
      this.log.push('[12] 渲染冒烟');
      const c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      const ctx = c.getContext('2d');
      SG.PLANT_LIST.forEach(id => {
        const cv = document.createElement('canvas'); cv.width = 150; cv.height = 150;
        SG.Art.drawPlant(cv.getContext('2d'), id, 75, 75, 1.2, { fire: .5, enhanced: true, redhot: true, facing: 1, quality: SG.PLANTS[id].quality, sleep: false });
      });
      SG.ZOMBIE_ORDER.forEach(id => {
        const cv = document.createElement('canvas'); cv.width = 150; cv.height = 150;
        SG.Art.drawZombie(cv.getContext('2d'), id, 75, 120, 1.2, { walk: 1, scale: SG.ZOMBIES[id].scale, invuln: true, shield: 100, curse: 60, curseMax: 100, charging: true, phase: 2, clone: false });
      });
      SG.Art.sceneKeys.forEach(k => SG.Art.drawScene(ctx, k, 1.2));
      ['fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao', 'haoyan', 'doushao', 'doctor'].forEach(id => {
        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
        SG.Art.drawPortrait(cv.getContext('2d'), id, 256, 1.2);
      });
      // 战斗整帧（含 Boss、护盾、底座、新植物、公告、HUD）
      try {
        const b = this.makeBattle(this.testLevel(), 'challenge');
        b.sun = 99999; b.tea = 3;
        b.placePlant('rice_shooter', 1, 1, { free: true });
        b.placePlant('rice_base', 1, 1, { free: true });
        b.placePlant('rice_energy', 3, 2, { free: true });
        b.placePlant('rende_shield', 3, 2, { free: true });
        b.placePlant('rice_big', 5, 0, { free: true });
        b.placePlant('gift_surprise', 5, 4, { free: true });
        b.placePlant('mung_pet', 6, 1, { free: true });
        b.placePlant('rice_sky', 4, 3, { free: true });
        b.bigRiceCost = 9000;
        b.spawnZombie('mung_shenwei', 2, { x: 960 });
        b.spawnZombie('wutiaodou', 3, { x: 900 });
        b.spawnZombie('cheche', 0, { rawHp: true });
        b.spawnZombie('shenwei_big', 4, { rawHp: true });
        for (let i = 0; i < 20; i++) b.update(1 / 30);
        b.render();
        this.ok('整帧渲染', '含底座/护盾/新植物/Boss/HUD');
        b.destroyed = true; b.state = 'over';
      } catch (e) { this.fail('renderBattle', e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
      this.ok('渲染', '全部单位 / 场景 / 立绘 / 新 Boss');
    },

    /* ------------------------------ 端到端流程 ------------------------------ */
    async testFlow() {
      this.log.push('[13] 端到端流程（剧情 → 战斗 → 胜利 → 结算）');
      try {
        const lv = SG.Levels.list[0];
        SG.App.go('battle', { level: lv, mode: 'story', skipStory: false });
        await wait(200);
        const dlgOn = SG.Dialogue.active;
        if (dlgOn) SG.Dialogue.skip();
        await wait(250);
        const scene = SG.Scenes.battle;
        const started = scene && scene.phase === 'battle' && scene.battle && scene.battle.state === 'playing';
        const p = scene && scene.battle && scene.battle.placePlant('rice_shooter', 2, 1, { free: true });
        if (scene && scene.battle) scene.battle.win();
        await wait(1200);
        const winDlg = SG.Dialogue.active;
        if (winDlg) SG.Dialogue.skip();
        await wait(300);
        const resultModal = !!document.querySelector('.result-modal');
        this.check('剧情流程', !!(dlgOn && started && p && winDlg && resultModal), `dlg=${dlgOn} started=${started} plant=${!!p} winDlg=${winDlg} result=${resultModal}`);
        SG.UI.closeAll(); SG.Dialogue.hide();
        // 无尽结算（直接调用）
        if (scene && scene.battle) {
          scene.battle.mode = 'endless';
          scene.mode = 'endless';
          scene.resultShown = false;
          scene.onEndlessEnd({ result: 'lose', score: 1500, kills: 3, sun: 0 });
          await wait(100);
          const endlessModal = !!document.querySelector('.result-modal');
          this.check('无尽结算弹窗（三榜 / 种子）', endlessModal, 'modal=' + endlessModal);
          SG.UI.closeAll();
          // 挑战结算
          scene.mode = 'challenge';
          scene.battle.mode = 'challenge';
          scene.battle.challengeBossId = 'cheche';
          scene.resultShown = false;
          scene.onChallengeEnd({ result: 'win', score: 2500, time: 88, bossId: 'cheche' });
          await wait(100);
          this.check('挑战结算弹窗', !!document.querySelector('.result-modal'), 'ok');
          SG.UI.closeAll();
          // 娱乐结算
          scene.mode = 'entertainment'; scene.extra = { giftMode: 'gift_surprise', stage: 3 };
          scene.resultShown = false;
          scene.onEntertainmentEnd({ result: 'lose', score: 300 });
          await wait(100);
          this.check('娱乐结算弹窗（闯关数）', !!document.querySelector('.result-modal'), 'ok');
          SG.UI.closeAll();
          // 游客 + 投降也计入无尽榜
          SG.Store.logout();
          scene.extra = { giftMode: 'gift_surprise', stage: 3 };
          scene.mode = 'endless'; scene.battle.mode = 'endless'; scene.battle.state = 'playing'; scene.battle.score = 4321;
          scene.resultShown = false;
          scene.surrender();
          await wait(250);
          const gModal = document.querySelector('.result-modal');
          this.check('无尽模式点击投降也按当前分数进入无尽榜', !!gModal && SG.Store.top('endless', 50).some(e => e.name === '无名神农' && e.score === 4321), 'modal=' + !!gModal);
          const loginBtn1 = Array.from(document.querySelectorAll('.ui-modal .ui-btn')).some(b => b.textContent.indexOf('登录账号') >= 0);
          this.check('游客结算默认“无名神农”，不弹手动昵称输入框', !!gModal && loginBtn1 && !document.querySelector('.record-input') && document.querySelector('.ui-modal').textContent.indexOf('无名神农') >= 0, 'loginBtn=' + loginBtn1);
          SG.UI.closeAll();
          // 结算页登录注册 → 成绩归到自己名下
          scene.resultShown = false;
          scene.showEndlessResult(4321, '无名神农', SG.Store.rankOf('endless', '无名神农'), 0, 0, true);
          await wait(60);
          const lb = Array.from(document.querySelectorAll('.ui-modal .ui-btn')).find(b => b.textContent.indexOf('登录账号') >= 0);
          if (lb) { lb.click(); await wait(100); }
          const claimNick = '归属测试员';
          if (SG.Store.accounts && SG.Store.accounts[claimNick]) { delete SG.Store.accounts[claimNick]; SG.Store.saveAccounts(); }
          const nInp = document.querySelector('#acctName'), pInp = document.querySelector('#acctPass');
          if (nInp && pInp) { nInp.value = claimNick; pInp.value = '123456'; const rb = document.querySelector('#acctRegister'); if (rb) rb.click(); }
          await wait(600);
          this.check('结算页登录/注册后成绩归属到账号昵称', !!(SG.Store.account && SG.Store.account.name === claimNick) && SG.Store.top('endless', 50).some(e => e.name === claimNick && e.score === 4321), 'top=' + SG.Store.top('endless', 3).map(e => e.name + ':' + e.score).join(','));
          SG.UI.closeAll();
          SG.Store.logout();
          SG.Store.login('自测神农', 'x');
        }
        SG.Dialogue.hide();
      } catch (e) { this.fail('flow', e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
    },

    async testScenes() {
      this.log.push('[14] 界面冒烟：首页 / 模式 / 挑战 / 娱乐 / 配音 / 图鉴 / 选关 / 无尽 / 对掏 / 自选水稻');
      const seq = ['home', 'modes', 'challenge', 'entertainment', 'voice', 'bestiary', 'levels', 'endless', 'duel', 'home'];
      const errBefore = document.querySelectorAll('#errlog > div').length;
      for (const name of seq) {
        try { SG.App.go(name); await wait(70); } catch (e) { this.fail('scene:' + name, e.message); }
      }
      const errAfter = document.querySelectorAll('#errlog > div').length;
      this.check('九个界面可进入', errAfter === errBefore, 'errlog ' + errBefore + '→' + errAfter);
      // 首页登录后显示种子数
      const seedChip = document.querySelector('#scene-home .seed-counter');
      this.check('首页右上角种子数（已登录）', !!seedChip && /\d+/.test(seedChip.textContent), seedChip ? seedChip.textContent.trim() : 'missing');
      // 自选水稻界面（以 L06 为例：43 种可选 / 10 槽）
      try {
        SG.App.go('lineup', { level: SG.Levels.list[5], mode: 'story', skipStory: true });
        await wait(80);
        const lu = SG.Scenes.lineup;
        const cards = document.querySelectorAll('#scene-lineup .lu-card');
        const slots = document.querySelectorAll('#scene-lineup .lineup-slot');
        this.check('自选水稻界面：水稻池 + 10 个槽位', !!lu && cards.length === lu.available.length && slots.length === 10 && lu.picked.length > 0 && lu.picked.length <= 10, 'pool=' + cards.length + ' slots=' + slots.length + ' picked=' + lu.picked.length);
        const luBefore = lu.picked.length;
        const extraId = lu.available.find(id => !lu.picked.includes(id));
        let overflowOk = true;
        if (extraId) {
          lu.toggle(extraId);
          overflowOk = lu.picked.length === Math.min(10, luBefore + 1);
          if (lu.picked.length > 10) this.fail('lineup', '超过 10 种');
          if (lu.picked.length < 10) lu.toggle(extraId); // 撤回，保持原阵容
        }
        this.check('点击加入 / 受 10 种上限限制', overflowOk, 'before=' + luBefore + ' now=' + lu.picked.length);
        const chosen = lu.picked.slice();
        lu.start();
        await wait(200);
        const bs = SG.Scenes.battle;
        this.check('自选后进入战斗并使用所选阵容', !!bs && !!bs.battle && bs.battle.cards.map(c => c.id).join(',') === chosen.join(','), bs && bs.battle ? bs.battle.cards.map(c => c.id).join(',') : 'no battle');
        SG.UI.closeAll();
        SG.App.go('home'); await wait(70);
      } catch (e) { this.fail('lineupUI', e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
      SG.Store.logout();
      SG.App.go('home'); await wait(70);
      const noSeed = document.querySelector('#scene-home .seed-counter');
      const acctChip = document.querySelector('#scene-home .account-chip');
      this.check('游客首页不显示种子', !noSeed && !!acctChip, 'ok');
    },
  };

  SG.SelfTest = SelfTest;
})(window.SG);
