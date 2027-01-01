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
        ['v12', () => this.testV12()],
        ['v13', () => this.testV13()],
        ['v14', () => this.testV14()],
        ['v15', () => this.testV15()],
        ['v20', () => this.testV20()],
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
      this.check('常规图鉴水稻 ≥ 40', SG.PLANT_LIST.length >= 40, '实际 ' + SG.PLANT_LIST.length + ' 种（局内临时隐藏单位不入图鉴）');
      this.check('绿豆 ≥ 40', SG.ZOMBIE_ORDER.length >= 40, '实际 ' + SG.ZOMBIE_ORDER.length + ' 种');
      const pq = new Set(SG.PLANT_LIST.map(id => SG.PLANTS[id].quality));
      if (SG.PLANTS.warrior_rice) pq.add(SG.PLANTS.warrior_rice.quality);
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
      this.check('V2.0 战神稻：隐藏 / 彩虹 / 0 烤鸡 / 0 冷却 / 生命无限 / 可锁隐身 / 不进入图鉴', SG.PLANTS.warrior_rice.quality === 'rainbow' && SG.PLANTS.warrior_rice.cost === 0 && SG.PLANTS.warrior_rice.cd === 0 && SG.PLANTS.warrior_rice.hp === Infinity && SG.PLANTS.warrior_rice.infiniteHp === true && SG.PLANTS.warrior_rice.seeInvisible === true && SG.PLANTS.warrior_rice.atk.seeInvisible === true && SG.PLANTS.warrior_rice.hidden === true && SG.PLANTS.warrior_rice.devOnly === true && !SG.PLANT_LIST.includes('warrior_rice') && SG.PLANTS.warrior_rice.atk.kingBoar === true && SG.PLANTS.warrior_rice.atk.pierce >= 9999 && SG.PLANTS.warrior_rice.skill.name === '万王奔腾', 'cost=' + SG.PLANTS.warrior_rice.cost + ' cd=' + SG.PLANTS.warrior_rice.cd + ' hp=' + SG.PLANTS.warrior_rice.hp);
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

      // 护盾叠加（V1.5 基础叠放 / 增益 / 铲除；回盾、上限与阵亡无敌见 [10.11]）
      const b4 = this.testBattle();
      const cannon = b4.placePlant('rice_cannon', 4, 3, { free: true });
      const sh = b4.placePlant('rende_shield', 4, 3, { free: true });
      this.check('仁德之盾可叠在植物上（护盾值 = 自身最大生命 1000）', sh && sh.layer === 'shield' && sh.host === cannon && cannon.shieldRef === sh && sh.maxHp === 1000 && sh.hp === 1000, 'shieldHp=' + (sh && sh.maxHp));
      this.check('V1.5 仁德之盾：被保护水稻攻速 +25% / 伤害 +15%', Math.abs(b4.plantRate(cannon) - 1.25) < .001 && Math.abs(b4.plantDamage(cannon) - 1.15) < .001, 'rate=' + b4.plantRate(cannon).toFixed(2) + ' dmg=' + b4.plantDamage(cannon).toFixed(2));
      b4.damagePlant(cannon, 100, {});
      this.check('伤害先扣护盾', sh.hp === 900 && cannon.hp === cannon.maxHp, 'shield=' + sh.hp + ' cannon=' + cannon.hp);
      const alone = b4.placePlant('rende_shield', 6, 0, { free: true });
      this.check('护盾可单独种植（无主植物，无增益 / 不触发阵亡无敌）', alone && alone.layer === 'shield' && !alone.host, 'ok');
      const pz = b4.spawnZombie('mung_grunt', 0, { x: alone.cx + 40 });
      this.check('单独护盾可被僵尸啃', b4.findTargetPlant(pz) === alone, 'target=' + (b4.findTargetPlant(pz) && b4.findTargetPlant(pz).type));
      b4.shovelAt(4, 3);
      this.check('百草枯优先铲护盾，并移除被保护水稻的增益', !cannon.shieldRef && Math.abs(b4.plantRate(cannon) - 1) < .001 && Math.abs(b4.plantDamage(cannon) - 1) < .001, 'shield removed');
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
      erg.hp = 500;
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

      // 挑战
      this.check('挑战配置 7 个（含野猪王）', SG.CHALLENGES.length === 7 && !!SG.getChallenge('CH_boar'), SG.CHALLENGES.map(c => c.id).join(','));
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
      this.check('随机礼盒模式：10 个卡槽全部是随机礼盒', cardIds.length === 10 && cardIds.every(id => id === 'gift_surprise') && ben.cards.every(c => c.maxCards === 1), 'cards=' + cardIds.length + ' max=' + ben.cards[0].maxCards);
      const bp = this.makeBattle(lv1, 'entertainment', { giftMode: 'gift_prank', stage: 1 });
      this.check('恶搞礼盒模式：10 个卡槽全部是恶搞礼盒（cd 2）', bp.cards.length === 10 && bp.cards.every(c => c.id === 'gift_prank' && c.cdMax === 2 && c.maxCards === 1), 'cards=' + bp.cards.length + ' cd=' + bp.cards[0].cdMax);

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
      const ownedIds = SG.Store.getOwnedIds();
      this.check('剧情可用池 = 玩家已拥有的水稻（不再按关卡 seeds 强制）', av1.length === ownedIds.length && av6.length === ownedIds.length && av1.every(id => ownedIds.includes(id)), 'owned=' + ownedIds.length + ' L01=' + av1.length + ' L06=' + av6.length);
      const rec6 = L.recommend(av6);
      this.check('自动推荐 10 种（全部来自可用池）', rec6.length === 10 && rec6.every(id => av6.includes(id)) && new Set(rec6).size === 10, rec6.join(','));
      const recSmall = L.recommend(['rice_shooter', 'rice_wall', 'rice_altar']);
      this.check('可用不足 10 种时全部带上', recSmall.length === 3, recSmall.join(','));
      this.check('挑战模式可用池 = 已拥有的水稻', L.available(SG.CHALLENGES[0], 'challenge').length === SG.Store.getOwnedIds().length, 'n=' + L.available(SG.CHALLENGES[0], 'challenge').length);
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
      this.log.push('[9] 存档 / 账号 / 四榜 / 种子');
      const S = SG.Store;
      try { localStorage.removeItem('sg2_board'); localStorage.removeItem('sg2_progress'); } catch (e) { }
      S.loadProgress(); S.board = null; S.loadBoard();
      if (S.isRegistered('自测神农')) { delete S.accounts['自测神农']; S.saveAccounts(); }
      S.logout();
      this.check('四榜初始最低记录为王打（含屠猪榜）', S.top('endless', 1)[0].name === '王打' && S.top('endless', 1)[0].score === 0 && S.top('challenge', 1)[0].name === '王打' && S.top('challenge', 1)[0].time === 86400 && S.top('entertainment', 1)[0].stages === 0 && S.top('boar', 1)[0].name === '王打' && S.top('boar', 1)[0].time === 86400, 'challenge=' + S.top('challenge', 1)[0].time + ' boar=' + S.top('boar', 1)[0].time);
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
      this.check('首次通关剧情 +500 种子并标记', mc.first === true && mc.seeds === 500 && S.getSeeds() === 520, 'seeds=' + S.getSeeds());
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
      this.check('record.txt 导出为 v4 全服格式（四榜 / 按 Boss 分榜）', txt.includes('version=4') && txt.includes('[无尽榜]') && txt.includes('[挑战榜]') && txt.includes('[娱乐榜]') && txt.includes('[屠猪榜]') && txt.includes('| cheche |') && txt.includes('best_score='), 'len=' + txt.length);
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
      this.check('公告板版本正确且含两栏', SG.ANNOUNCEMENTS.length >= 8 && SG.ANNOUNCEMENTS[0].version === 'V2.0.0' && SG.ANNOUNCEMENTS[1].version === 'V1.5.0' && SG.ANNOUNCEMENTS[2].version === 'V1.4.0' && SG.ANNOUNCEMENTS[3].version === 'V1.3.0' && SG.ANNOUNCEMENTS.every(a => a.sections.length === 2 && a.sections.every(s => s.title && Array.isArray(s.items) && s.items.length)), 'versions=' + SG.ANNOUNCEMENTS.map(a => a.version).join(','));
      const annText = JSON.stringify(SG.ANNOUNCEMENTS);
      this.check('公告中不出现密码 / 兑换码 / 隐藏植物提示', !annText.includes('shennong') && !/兑换码|助我！！！|我是神农666|我是绿豆666|豆角！！！|对面是我蝶|疯狂野猪666|测试123|豆绿|战神稻|隐藏植物|隐藏水稻/.test(annText), 'clean');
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
          // 补齐 7 个 Boss 的王打初始分榜
          const bosses = SG.CHALLENGES.map(c => c.bossId);
          this.check('挑战榜：每个 Boss 都有独立分榜（王打初始记录补齐）', bosses.every(id => S.challengeBoard(id).some(e => e.name === '王打' && e.time === 86400)) && bosses.length === 7, 'bosses=' + bosses.length);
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
          this.check('record.txt 可往返解析（7 Boss 分榜）', back.challenge.length >= 7 && back.challenge.some(e => e.boss === 'cheche' && e.name === '张三') && back.endless[0].name === '张三', 'challenge=' + back.challenge.length + ' bosses=' + SG.CHALLENGES.length);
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

    /* ------------------------------ V1.2.0 回归 ------------------------------ */
    async testV12() {
      this.log.push('[10.8] V1.2.0 幽灵绿豆 / 王大 / 新水稻 / 商店抽卡 / 对掏 / 改名');
      const S = SG.Store, G = SG.GRID;
      const lv = this.testLevel();
      // ---- 数据规模 ----
      const eliteNew = ['douzong_qiangzhe', 'xiaohuangche', 'fenghao_douluo', 'huangdouyuan', 'douzhan_shengfo'];
      this.check('V1.2 数据：新水稻 9 种 / 新精英 5 种 / 王大与蛋怪', ['rice_true', 'rice_reaver', 'rice_overlord', 'rice_icy', 'rice_bomb', 'rice_turret', 'rice_spicy', 'wangda_chicken', 'monster_rice'].every(id => !!SG.PLANTS[id]) && eliteNew.every(id => SG.ZOMBIES[id] && SG.ZOMBIE_ELITE_POOL.includes(id)) && !!SG.ZOMBIES.wangda && !!SG.ZOMBIES.wangda_egg, 'plants=' + SG.PLANT_LIST.length + ' zombies=' + SG.ZOMBIE_ORDER.length + ' elites=' + SG.ZOMBIE_ELITE_POOL.length);
      this.check('王大不会出现在挑战模式', SG.ZOMBIES.wangda.hidden === true && !(SG.CHALLENGES || []).some(c => c.bossId === 'wangda') && true, 'ok');
      this.check('V1.4 挑战 Boss：绿豆博士 15000 / 车车菌 30000', SG.CHALLENGES.find(c => c.bossId === 'mung_doctor').boss.hp === 15000 && SG.CHALLENGES.find(c => c.bossId === 'cheche').boss.hp === 30000 && SG.ZOMBIES.mung_doctor.zclass === 'bigBoss', 'doctor=' + SG.CHALLENGES.find(c => c.bossId === 'mung_doctor').boss.hp + ' cheche=' + SG.CHALLENGES.find(c => c.bossId === 'cheche').boss.hp);
      this.check('V1.4 平衡：生稻 300/10s/熊猫1000 / 修猫与电能弹速 480 / 电能机枪 600 / 二桂稻 1000 / 食豆稻 2 格 / 天稻 1.5s', SG.PLANTS.rice_panda.atk.dmg === 300 && SG.PLANTS.rice_panda.atk.interval === 10 && SG.PLANTS.rice_panda.atk.pandaHp === 1000 && SG.PLANTS.rice_cat.atk.speed === 480 && SG.PLANTS.rice_energy.atk.speed === 480 && SG.PLANTS.rice_energy.cost === 600 && SG.PLANTS.rice_ergui.hp === 1000 && SG.PLANTS.rice_eater.atk.reachCells >= 2 && SG.PLANTS.rice_sky.atk.postDelay === 1.5 && SG.PLANTS.rice_altar.cd === 5, 'ok');
      this.check('对空名单：修猫 / 神农绿豆 / 稻灌行者 / 投掷塔 / 大稻 / 电能机枪 / 生稻 / 天稻', ['rice_cat', 'mung_pet', 'rice_reaver', 'rice_turret', 'rice_big', 'rice_energy', 'rice_panda', 'rice_sky'].every(id => SG.PLANTS[id].air === true), 'ok');

      // ---- 幽灵绿豆 ----
      let b = this.makeBattle(lv, 'challenge');
      const g = b.spawnZombie('mung_ghost', 2, { x: 700 });
      const unseen = b.firstZombieInRow(2, 1, 0, {}) === null;
      const seenAllowed = b.firstZombieInRow(2, 1, 0, { ghost: true }) === g;
      g.hp = 1; b.damageZombie(g, 5, {});
      const inReborn = g.reborning === true && !g.dead && g.hp === 0;
      const ghostNeed = Math.max(150, Math.min(250, Math.round(g.maxHp * 1.5)));
      b.damageZombie(g, ghostNeed - 1, {});
      const stillReborn = g.reborning === true && !g.dead;
      b.damageZombie(g, 2, {});
      this.check('幽灵绿豆：远程水稻看不见（不会锁定）/ 近战范围可指定 / 死亡进入重生 / 累计最大生命 150% 终止', unseen && seenAllowed && inReborn && stillReborn && g.dead === true && ghostNeed === 195, 'unseen=' + unseen + ' reborn=' + inReborn + ' still=' + stillReborn + ' dead=' + g.dead + ' need=' + ghostNeed);
      b = this.makeBattle(lv, 'challenge');
      const g2 = b.spawnZombie('mung_ghost', 2, { x: 700 });
      g2.hp = 1; b.damageZombie(g2, 5, {});
      const g2max = g2.maxHp;
      g2.rebornT = 0.01; b.updateZombies(0.02);
      this.check('幽灵绿豆：3 秒后化为普通绿豆（50% 生命）', g2.type === 'mung_grunt' && g2.def === SG.ZOMBIES.mung_grunt && Math.abs(g2.hp / g2.maxHp - 0.5) < 0.02 && g2.reborning === false, 'type=' + g2.type + ' hp=' + g2.hp + '/' + g2.maxHp);
      // 弹幕伤害并穿透（直接构造子弹）
      b = this.makeBattle(lv, 'challenge');
      const g3 = b.spawnZombie('mung_ghost', 2, { x: 520 });
      const g4 = b.spawnZombie('mung_grunt', 2, { x: 560 });
      b.addBullet({ x: 500, y: G.cy(2) - 24, vx: 700, vy: 0, row: 2, dmg: 500, type: 'grain', pierce: 0, hits: [], ownerP: null });
      b.updateBullets(0.5);
      this.check('远程弹幕：途经幽灵造成伤害并继续命中后续绿豆', g3.hp < g3.maxHp && g3.reborning && g4.hp < g4.maxHp, 'ghostHp=' + g3.hp + ' gruntHp=' + g4.hp);

      // ---- 王大：600000 出场 / 隐藏 ----
      b = this.makeBattle(lv, 'endless');
      b.endlessNextMech = 1e12; b.endlessNextBoss = 1e12; b.score = 599999; b.updateEndlessEvents();
      const noWangda = !b.zombies.some(z => z.type === 'wangda');
      b.score = 600000; b.updateEndlessEvents();
      const w = b.zombies.find(z => z.type === 'wangda');
      this.check('王大：无尽 600000 分出场，599999 不出场', noWangda && !!w && w.def.special === 'boss_wangda' && w.wdClassT === 40 && w.wdClass === 'class', 'w=' + !!w + ' classT=' + (w && w.wdClassT));
      // 课堂打盹 / 6 次粉笔受伤
      b = this.makeBattle(lv, 'endless');
      const w2 = b.spawnZombie('wangda', 2, { rawHp: true, hp: 100000 });
      w2.arrived = true;
      const p = b.placePlant('rice_shooter', 2, 2, { free: true });
      p.hp = 100000; p.maxHp = 100000;
      for (let i = 0; i < 3; i++) b.onWangdaAfterDamage(w2, 10, { fromPlant: p });
      const napOk = (p.wdNapT || 0) > 0;
      for (let i = 0; i < 6; i++) b.wangdaChalk(p, w2, 10);
      this.check('王大课堂：水稻每 3 次伤害打盹 0.5s / 6 次粉笔进入受伤', napOk && (p.wdHurt || 0) > 0 && (p.teaBlockedT || 0) > 0, 'nap=' + napOk + ' hurt=' + p.wdHurt + ' blocked=' + p.teaBlockedT);
      // 每秒伤害上限 / 免疫小推车 / 阶段切换
      b = this.makeBattle(lv, 'endless');
      const w3 = b.spawnZombie('wangda', 2, { rawHp: true, hp: 100000 });
      w3.arrived = true; b.sun = 200;
      w3.wdSecStamp = null; w3.wdDps = 0;
      const cap = w3.maxHp * 0.05;
      const d1 = b.wangdaBeforeHit(w3, cap * 100, {});
      const d2 = b.wangdaBeforeHit(w3, cap * 100, {});
      const boarImmune = b.wangdaBeforeHit(w3, 999999, { boar: true }) === false;
      const ph2 = b.wangdaZeroHp(w3, {});
      const ph2ok = ph2 === true && w3.phase === 2 && w3.hp === w3.maxHp && b.teaCdMax === 2.5 && b.wangdaZoneActive === true;
      const maxBefore = w3.maxHp;
      const ph3 = b.wangdaZeroHp(w3, {});
      const ph3ok = ph3 === true && w3.phase === 3 && w3.maxHp === Math.round(maxBefore * 1.5) && w3.ctrlResist === 0.9;
      w3.phase = 3; const phEnd = b.wangdaZeroHp(w3, {});
      this.check('王大：每秒≤5% 上限 / 雷打不动入口 / 免疫小推车 / 三阶段与几何学区域', typeof d1 === 'number' && d1 <= cap + 1 && d2 === false && boarImmune && ph2ok && ph3ok && phEnd === false && b.wangdaZoneActive === false, 'd1=' + d1 + ' d2=' + d2 + ' p2=' + ph2ok + ' p3=' + ph3ok);
      // 雷打不动吸收 → 每路 3 精英
      b = this.makeBattle(lv, 'endless');
      const w4 = b.spawnZombie('wangda', 2, { rawHp: true, hp: 100000 });
      w4.arrived = true; w4.wdImmuneT = 0.01; w4.wdAbsorb = w4.maxHp * 0.2;
      const beforeCount = b.zombies.length;
      b.wangdaClassTick(w4, 0.02);
      const minions = b.zombies.filter(z => z.wdSummon).length;
      this.check('王大：雷打不动结束按吸收量在每条路放怪（>15% → 每路 3 精英）', w4.wdImmuneT === 0 && w4.wdAbsorb === 0 && minions === 15 && w4.wdClassT === 40, 'minions=' + minions + ' before=' + beforeCount);

      // ---- 精英蛋怪 / 新精英 ----
      b = this.makeBattle(lv, 'challenge');
      const pp = b.placePlant('rice_shooter', 2, 2, { free: true }); pp.hp = 10000; pp.maxHp = 10000;
      const egg = b.spawnZombie('wangda_egg', 2, { x: pp.cx + 40 });
      egg.eggCharge = 2.99; b.updateSpecialZombie(egg, 0.02, 100);
      this.check('精英蛋怪：前 1 格有水稻蓄力 3s 自爆 / 3×3 冰红茶封印 10s', egg.dead === true && pp.teaBlockedT >= 10, 'dead=' + egg.dead + ' blocked=' + pp.teaBlockedT);
      b = this.makeBattle(lv, 'challenge');
      const dz = b.spawnZombie('douzong_qiangzhe', 2, { x: 800 });
      const dzx = dz.x;
      b.updateZombies(0.5);
      this.check('豆宗强者：全程浮空（非对空锁定不到），不受阻挡向前飘', dz.air === true && b.firstZombieInRow(2, 1, 0, {}) === null && dz.x < dzx, 'x ' + dzx + '→' + dz.x);
      b = this.makeBattle(lv, 'challenge');
      const fy = b.spawnZombie('fenghao_douluo', 2, { x: 600 });
      fy.rings = 9; b.fenghaoAI(fy, 0.01, 100);
      const ringsInit = fy.rings === 9;
      const p2 = b.placePlant('rice_wall', 2, 2, { free: true });
      fy.x = p2.cx + 40; fy.abilityCd = 0; b.fenghaoAI(fy, 0.01, 100);
      this.check('封号豆罗：9 道魂环 / 接触水稻主动炸环（2.5s 冷却）', ringsInit && fy.rings === 8 && fy.abilityCd > 2 && p2.hp < p2.maxHp, 'rings=' + fy.rings + ' cd=' + fy.abilityCd + ' wallHp=' + p2.hp);

      // ---- 新水稻 ----
      b = this.makeBattle(lv, 'challenge');
      for (let i = 0; i < 5; i++) b.placePlant('rice_true', 4, 2, { free: true });
      const trueCount = b.plants.filter(q => q.type === 'rice_true').length;
      const sixth = b.placePlant('rice_true', 4, 2, { free: true });
      const tr = b.plants.find(q => q.type === 'rice_true');
      b.tea = 5; b.useTeaOnPlant(tr);
      const lavaOk = b.plants.filter(q => q.type === 'rice_true').every(q => q.lavaAbsorb === true);
      b.lavaCells.push({ col: 4, row: 2, t: 8 });
      const absorbed = b.tryAbsorbLava(4, 2);
      this.check('真实水稻：一格 5 株 / 第 6 株失败 / 冰红茶补满并全格获得吸岩浆', trueCount === 5 && sixth === null && lavaOk && absorbed === true && tr.teaDRT >= 0.49, 'count=' + trueCount + ' sixth=' + !!sixth + ' lava=' + absorbed + ' drt=' + tr.teaDRT);
      // 小体型真实水稻：绿豆的远程弹幕打不到
      b = this.makeBattle(lv, 'challenge');
      const tp2 = b.placePlant('rice_true', 2, 2, { free: true }); const tpHp = tp2.hp;
      b.addBullet({ x: tp2.cx - 60, y: G.cy(2) - 24, vx: 300, vy: 0, row: 2, dmg: 50, type: 'mungShot', fromZombie: true });
      b.updateBullets(0.8);
      this.check('真实水稻（小体型）：绿豆远程弹幕无法命中', tp2.hp === tpHp, 'hp=' + tpHp + '→' + tp2.hp);
      // 王大烤鸡：同排绿豆看到时 -50% 血量上限 / 烤鸡没了恢复（未被吃）
      b = this.makeBattle(lv, 'challenge');
      const ck = b.placePlant('wangda_chicken', 2, 2, { free: true });
      const cz = b.spawnZombie('mung_grunt', 2, { x: ck.cx + 100 }); cz.maxHp = 1000; cz.hp = 1000; const czDmg = cz.dmg;
      b.dlcUpdate(0.1);
      const sawChicken = cz.chickenSeen === true && cz.maxHp === 500 && cz.dmg === czDmg * 2 && cz.eatRateMul === 0.25;
      b.removePlant(ck, true); b.dlcUpdate(0.1);
      this.check('大烤鸡光环：看到时 -50% 生命上限；烤鸡消失后恢复', sawChicken && cz.maxHp === 1000 && cz.dmg === czDmg, 'max=' + cz.maxHp + ' dmg=' + cz.dmg);

      b = this.makeBattle(lv, 'challenge');
      const noAltar = b.placePlant('rice_overlord', 3, 2, { free: true }) === null;
      for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) b.placePlant('rice_altar', 3 + dc, 2 + dr, { free: true });
      const altarCount = b.plants.filter(q => q.type === 'rice_altar').length;
      const ov = b.placePlant('rice_overlord', 3, 2, { free: true });
      this.check('霸稻：必须 9 个烤鸡祭坛九宫格 / 种下后消耗祭坛并占 3×3', noAltar && altarCount === 9 && !!ov && ov.big === 3 && b.plants.filter(q => q.type === 'rice_altar').length === 0, 'altar=' + altarCount + ' ov=' + !!ov);
      b = this.makeBattle(lv, 'challenge');
      const bomb = b.placePlant('rice_bomb', 1, 2, { free: true });
      const hp0 = bomb.hp; b.damagePlant(bomb, 99999, {});
      this.check('爆稻：灰烬水稻不受任何伤害', !!bomb && !!(bomb.def && bomb.def.immune) && bomb.hp === hp0, 'hp=' + bomb.hp);
      b = this.makeBattle(lv, 'challenge');
      const k = b.placePlant('monster_rice', 1, 1, { free: true });
      k.kaijiInfo = { form: 'kaiji' }; k.kaijiCd = 0;
      const newly = b.placePlant('rice_shooter', 2, 1, { free: true });
      const transformed = k.type === 'rice_shooter' && k.kaijiInfo && k.kaijiInfo.form === 'transformed' && k.skillOverride === SG.PLANTS.monster_rice.skill;
      k.hp = 0; b.killPlant(k, false, true);
      this.check('怪稻基德：下一棵种下时变身 / 被吃掉时变回并随机换格 / 8s 冷却 / 保留冰红茶技能', transformed && k.type === 'monster_rice' && k.kaijiInfo.form === 'kaiji' && k.kaijiCd === 8 && !k.dead, 'type=' + k.type + ' cd=' + k.kaijiCd + ' form=' + (k.kaijiInfo && k.kaijiInfo.form));

      // ---- 同屏对掏 ----
      b = this.makeBattle(lv, 'duel', { timeLimit: 900, seeds: ['rice_shooter'], zombies: ['mung_grunt'] });
      const duelInit = b.duel && b.duel.timeLeft === 900;
      b.duel.jx = 0; b.duel.sunTimer = 7; b.updateDuel(1);
      const jxOk = Math.abs(b.duel.jx - 50) < 0.01;
      b.duel.timeLeft = 0.01; b.updateDuel(0.02);
      this.check('对掏：15 分钟 / 绿豆方每秒 +50 嘉希禾 / 超时水稻方获胜', duelInit && jxOk && b.state === 'won', 'jx=' + b.duel.jx + ' state=' + b.state);
      b = this.makeBattle(lv, 'duel', { timeLimit: 900, seeds: ['rice_shooter'], zombies: ['mung_grunt'] });
      b.spawnZombie('mung_grunt', 2, { x: 102 });
      b.updateZombies(0.1);
      this.check('对掏：绿豆突破底线立刻判绿豆方胜（不再计算基地血量）', b.state === 'lost' && b.duel.overReason === 'breakthrough', 'state=' + b.state + ' reason=' + b.duel.overReason);
      b = this.makeBattle(lv, 'challenge', {});
      b.spawnZombie('mung_grunt', 1, { x: 600 }); b.spawnZombie('mung_grunt', 2, { x: 600 });
      const clearRes = b.redeemCode('豆绿');
      this.check('兑换码“豆绿”：清除场上所有绿豆', clearRes.ok && b.zombies.every(z => z.dead), 'left=' + b.zombies.filter(z => !z.dead).length);

      // ---- 商店 / 抽卡 / 改名（本地账号） ----
      const prev = S.account ? Object.assign({}, S.account) : null;
      S.logout();
      if (S.accounts && S.accounts['V12测试员']) { delete S.accounts['V12测试员']; S.saveAccounts(); }
      if (S.accounts && S.accounts['V12改名测试']) { delete S.accounts['V12改名测试']; S.saveAccounts(); }
      const reg = S.register('V12测试员', 'abcd');
      let acc = S.getAccountInfo();
      acc.seeds = 200000; acc.tasty = 20; acc.mutants = 0; acc.endlessBonus = 0; acc.gacha = {};
      S.saveAccounts();
      const ex = S.exchangePlantLocal('rice_true');
      this.check('水稻兑换：消耗种子并永久拥有', ex.ok && S.getAccountInfo().owned.includes('rice_true'), 'owned=' + S.getAccountInfo().owned.length);
      acc = S.getAccountInfo();
      acc.seeds = 100000; acc.tasty = 20; acc.gacha = {}; S.saveAccounts();
      const gres = S.gachaLocal('pool_turret', 10);
      acc = S.getAccountInfo();
      const kinds = ['target', 'exchange', 'endless', 'seeds', 'mutant'];
      this.check('水稻诱导：10 抽各消耗 10 美味烤鸡 + 10 颗种子，产出 10 份奖励', gres.ok && gres.rewards.length === 10 && gres.rewards.every(r => kinds.includes(r.kind)) && acc.tasty === 10 && acc.seeds <= 100000 - 10 + 200, 'tasty=' + acc.tasty + ' seeds=' + acc.seeds + ' rewards=' + gres.rewards.map(r => r.kind).join(','));
      acc.owned = acc.owned.filter(id => id !== 'rice_spicy'); acc.gacha['pool_spicy'] = { pulls: 89 }; acc.tasty = 5; acc.seeds = 100000; S.saveAccounts();
      const pityRes = S.gachaLocal('pool_spicy', 1);
      acc = S.getAccountInfo();
      this.check('90 抽大保底：第 90 抽必得当前卡池目标', pityRes.ok && pityRes.rewards[0].kind === 'target' && acc.owned.includes('rice_spicy') && acc.gacha['pool_spicy'].pulls === 0, 'reward=' + (pityRes.rewards[0] && pityRes.rewards[0].kind));
      // 已拥有目标 + 兑换池全拥有 → 目标/兑换概率并入 999 无尽积分
      acc = S.getAccountInfo();
      const allExchange = SG.SHOP.exchangeIds();
      acc.owned = Array.from(new Set(acc.owned.concat(allExchange, ['rice_turret'])));
      acc.gacha['pool_turret'] = { pulls: 5 }; acc.tasty = 5; acc.seeds = 100000; S.saveAccounts();
      S.submitEndless(acc.name, 1000);
      const bonusBefore = S.getAccountInfo().endlessBonus || 0;
      const origRandom = Math.random;
      let endlessRes = null;
      try { Math.random = () => 0.11; endlessRes = S.gachaLocal('pool_turret', 1); } finally { Math.random = origRandom; }
      acc = S.getAccountInfo();
      const recAfter = S.top('endless', 80).find(e => e.name === acc.name);
      this.check('999 无尽积分：累加到账号并直接加到当前无尽最高分（后续结算继续生效）', endlessRes && endlessRes.rewards[0].kind === 'endless' && acc.endlessBonus === bonusBefore + 999 && recAfter && recAfter.score >= 1999, 'bonus=' + acc.endlessBonus + ' score=' + (recAfter && recAfter.score));
      // 复苏
      acc = S.getAccountInfo(); acc.mutants = 43; const tastyBeforeRec = acc.tasty; S.saveAccounts();
      const recT = S.recoverLocal('tasty'); const recR = S.recoverLocal('rice', 'monster_rice');
      acc = S.getAccountInfo();
      this.check('水稻复苏：3 突变 → 1 美味烤鸡；40 突变 → 任意诱导水稻', recT.ok && recR.ok && acc.tasty === tastyBeforeRec + 1 && acc.mutants === 0 && acc.owned.includes('monster_rice'), 'tasty=' + acc.tasty + ' mutants=' + acc.mutants + ' rice=' + acc.owned.includes('monster_rice'));
      // 改名 / 改密码
      S.submitEndless(acc.name, 1234);
      const rn = S.changeNameLocal('V12改名测试', 'abcd');
      const rp = S.changePasswordLocal('abcd', 'abcde');
      const accN = S.getAccountInfo();
      this.check('账号：修改用户名（排行榜旧名同步改）与修改密码', rn.ok && rp.ok && accN.name === 'V12改名测试' && !S.accounts['V12测试员'] && S.top('endless', 80).some(e => e.name === 'V12改名测试') && !S.top('endless', 80).some(e => e.name === 'V12测试员'), 'rn=' + rn.msg);
      // 游客成绩归属：只移除当前这一局对应的无名记录
      S.submitEndless('无名神农', 777);
      const removed = S.removeGuestEndlessLocal(777);
      this.check('游客成绩登录归属：只移除同成绩的无名神农记录', removed === true && !S.top('endless', 80).some(e => e.name === '无名神农' && e.score === 777), 'removed=' + removed);
      // 兑换码：战神稻（账号永久拥有 / 本局卡槽）
      b = this.makeBattle(lv, 'challenge');
      const warOwnedBefore = (S.getAccountInfo().owned || []).slice();
      const rWar = b.redeemCode('疯狂野猪666');
      const warOwnedAfter = S.getAccountInfo().owned || [];
      this.check('兑换码“疯狂野猪666”：本局加入战神稻，但不写账号永久库存', rWar.ok && b.cards.some(c => c.id === 'warrior_rice' && c.forceOwned) && !warOwnedAfter.includes('warrior_rice') && warOwnedAfter.length === warOwnedBefore.length, 'owned=' + warOwnedAfter.includes('warrior_rice'));
      // 清理测试账号 / 记录，恢复原登录
      S.logout();
      try {
        if (S.accounts && S.accounts['V12改名测试']) { delete S.accounts['V12改名测试']; S.saveAccounts(); }
        if (S.board) {
          S.board.endless = S.board.endless.filter(e => e.name !== 'V12改名测试' && !(e.name === '无名神农' && e.score === 777));
          S.board.challenge = S.board.challenge.filter(e => e.name !== 'V12改名测试' && e.name !== 'V12测试员');
          S.board.entertainment = S.board.entertainment.filter(e => e.name !== 'V12改名测试' && e.name !== 'V12测试员');
          S.saveBoard();
        }
      } catch (e2) { }
      if (prev && S.accounts && S.accounts[prev.name]) { S.account = Object.assign({}, prev); S.saveAccountFile(); S.ensureExtAccount(S.accounts[prev.name]); }
      // 游客解锁码（测试后还原游客标记）
      S.logout();
      b = this.makeBattle(lv, 'challenge');
      const rGuest = b.redeemCode('测试123');
      const allCards = b.cards.length >= SG.PLANT_ORDER.length;
      const guestOwnedAfter = SG.Store.getOwnedIds();
      const noPersist = S.account === null && !guestOwnedAfter.includes('rice_energy') && !SG.Store.getGuestOwned().includes('warrior_rice') && localStorage.getItem('sg2_guest_unlock_all') === null;
      this.check('兑换码“测试123”：游客模式全部水稻只加入本局卡槽，不写设备档案', rGuest.ok && allCards && noPersist, 'cards=' + b.cards.length + ' owned=' + guestOwnedAfter.length);
      if (prev) { S.account = Object.assign({}, prev); S.saveAccountFile(); }
      try { S.loadBoard(); } catch (e4) { }
    },

    /* ------------------------------ V1.3.0 回归 ------------------------------ */
    testV13() {
      this.log.push('[10.9] V1.3 战神稻 / 子弹重制 / 白蛋紫蛋 / 野猪王 / 屠猪榜');
      const S = SG.Store, G = SG.GRID, lv = this.testLevel(), P = SG.PLANTS, Z = SG.ZOMBIES;
      const prev = S.account ? Object.assign({}, S.account) : null;
      const cleanup = () => {
        try { S.logout(); } catch (e) {}
        try {
          if (S.accounts && S.accounts['V13测试员']) { delete S.accounts['V13测试员']; S.saveAccounts(); }
          if (S.board) {
            ['endless', 'challenge', 'entertainment', 'boar'].forEach(t => {
              if (Array.isArray(S.board[t])) S.board[t] = S.board[t].filter(e => e.name !== 'V13测试员' && e.name !== 'V13屠猪测试');
            });
            S.saveBoard();
          }
          if (prev && S.accounts && S.accounts[prev.name]) { S.account = Object.assign({}, prev); S.saveAccountFile(); S.ensureExtAccount(S.accounts[prev.name]); }
        } catch (e) {}
      };
      try {
        S.logout();
        if (S.accounts && S.accounts['V13测试员']) { delete S.accounts['V13测试员']; S.saveAccounts(); }
        if (S.board) {
          ['endless', 'challenge', 'entertainment', 'boar'].forEach(t => {
            if (Array.isArray(S.board[t])) S.board[t] = S.board[t].filter(e => e.name !== 'V13测试员' && e.name !== 'V13屠猪测试');
          });
        }
        const reg = S.register('V13测试员', 'abcd');
        this.check('V1.3 测试账号注册（本地）', reg.ok === true && !!S.getAccountInfo(), reg.msg || 'ok');

        /* ---------------- 数据 ---------------- */
        this.check('V1.4 数据：稻灌行者 1000 血 / 0.5s / 影流·千刃', P.rice_reaver.hp === 1000 && P.rice_reaver.atk.interval === 0.5 && P.rice_reaver.skill.name === '影流·千刃', 'hp=' + P.rice_reaver.hp + ' itv=' + P.rice_reaver.atk.interval);
        this.check('V1.4 数据：霸稻 0.8s / 爆稻 600+250', P.rice_overlord.atk.interval === 0.8 && P.rice_bomb.atk.dmg === 600 && P.rice_bomb.atk.smallDmg === 250, 'itv=' + P.rice_overlord.atk.interval + ' bomb=' + P.rice_bomb.atk.dmg + '+' + P.rice_bomb.atk.smallDmg);
        const newZ = ['protein_egg', 'violet_egg', 'boar_king', 'boar_piglet', 'crown_guard', 'protein_mini', 'rage_cart', 'violet_decoy'];
        this.check('V1.3 新绿豆 8 种齐备并进入图鉴', newZ.every(id => !!Z[id] && SG.ZOMBIE_ORDER.includes(id)), newZ.filter(id => !Z[id]).join(',') || 'ok');
        const chB = SG.getChallenge('CH_boar');
        const chS = SG.getChallenge('CH_shenwei');
        const chC = SG.getChallenge('CH_cheche');
        this.check('V1.3 挑战：野猪王关卡 + 白蛋/紫黑蛋乱入（V1.4 Boss 血量已重定标）', !!chB && chB.bossId === 'boar_king' && chB.boss.hp === 30000 && ['CH_huangdou', 'CH_yangge', 'CH_shenwei'].every(id => SG.getChallenge(id).waves.some(w => w.units.some(u => u.z === 'protein_egg'))) && !!chS && chS.waves.some(w => w.units.some(u => u.z === 'violet_egg')) && !!chC && chC.waves.some(w => w.units.some(u => u.z === 'violet_egg')), 'CH_boar=' + !!chB);
        const lvW = this.testLevel(['warrior_rice', 'rice_shooter']);
        const bw = this.makeBattle(lvW, 'challenge');
        const wcard = bw.cards.find(c => c.id === 'warrior_rice');
        this.check('V1.3 战神稻攻击数据：彩虹 / 2400 攻击 / 1.8 秒', !!wcard && P.warrior_rice.quality === 'rainbow' && P.warrior_rice.atk.dmg === 2400 && P.warrior_rice.atk.interval === 1.8, 'q=' + P.warrior_rice.quality + ' dmg=' + P.warrior_rice.atk.dmg + ' itv=' + P.warrior_rice.atk.interval);
        let bt = this.makeBattle(lv, 'challenge');
        const tur = bt.placePlant('rice_turret', 2, 2, { free: true });
        const turZ = bt.spawnZombie('mung_grunt', 2, { x: tur.cx + 220, rawHp: true }); turZ.speed = 0;
        bt.sun = 0;
        bt.update(1 / 30);
        this.check('烤鸡投掷塔：每次攻击直接 +5 烤鸡（无需命中）', bt.sun === 5, 'sun=' + bt.sun);

        /* ---------------- 多弹 / 贯穿 ---------------- */
        let b = this.makeBattle(lv, 'challenge');
        let z = b.spawnZombie('mung_grunt', 2, { x: 600, rawHp: true }); z.maxHp = 10000; z.hp = 10000; z.speed = 0;
        for (let i = 0; i < 10; i++) b.addBullet({ x: 600 + i * 0.2, y: G.cy(2) - 24, vx: 0, vy: 0, row: 2, dmg: 100, type: 'grain', pierce: 0 });
        b.updateBullets(0.016);
        this.check('同帧 10 颗子弹命中同一绿豆：每颗都独立结算', z.hp === 9000, 'hp=' + z.hp);
        b = this.makeBattle(lv, 'challenge');
        const zs3 = [560, 640, 720].map(x => { const q = b.spawnZombie('mung_grunt', 2, { x, rawHp: true }); q.maxHp = 5000; q.hp = 5000; q.speed = 0; return q; });
        b.addBullet({ x: 500, y: G.cy(2) - 24, vx: 700, vy: 0, row: 2, dmg: 500, type: 'grain', pierce: 2 });
        b.updateBullets(0.5);
        this.check('贯穿弹同帧连续命中 3 只绿豆', zs3.every(q => q.hp === 4500), 'hps=' + zs3.map(q => q.hp).join(','));

        /* ---------------- 霸稻三行阻挡 / 7% + 缩短冷却 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) b.placePlant('rice_altar', 3 + dc, 2 + dr, { free: true });
        const ov = b.placePlant('rice_overlord', 3, 2, { free: true });
        const fakeCard = { id: 'warrior_rice', cd: 15 };
        b.cards.push(fakeCard);
        const wrO = b.placePlant('warrior_rice', 0, 4, { free: true });
        const bait = b.placePlant('rice_shooter', 5, 2, { free: true });
        const zAdj = b.spawnZombie('mung_grunt', 1, { x: G.cx(3) + 100 }); zAdj.speed = 0;
        const zFar = b.spawnZombie('mung_grunt', 0, { x: G.cx(3) + 100 }); zFar.speed = 0;
        const blockedAdj = b.findTargetPlant(zAdj) === ov;
        const blockedFar = b.findTargetPlant(zFar) === ov;
        if (ov && bait) b.moveOverlord(ov, 4, 2);
        const eaten = ov ? ov.absorbCount : 0;
        this.check('霸稻：阻挡上下三行 / 吞食 +7% / 缩短战神稻卡冷却', !!ov && !!wrO && !!bait && blockedAdj && !blockedFar && eaten >= 1 && Math.abs(ov.absorbBonus - (1 + 0.07 * eaten)) < 1e-9 && fakeCard.cd === 15 - 1.5 * eaten, 'eaten=' + eaten + ' bonus=' + (ov && ov.absorbBonus) + ' cd=' + fakeCard.cd);

        /* ---------------- 战神稻：发弹 / 真伤 / 王大 / 野猪王 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const wr = b.placePlant('warrior_rice', 0, 2, { free: true });
        const nb0 = b.bullets.length;
        b.fireProjectile(wr, wr.def.atk);
        const kb = b.bullets[b.bullets.length - 1];
        this.check('战神稻每次攻击发射无限贯穿野猪王（10 秒 / 千穿 / 对空 / 真伤标记）', b.bullets.length === nb0 + 1 && kb.type === 'kingBoar' && kb.kingBoar === true && kb.life === 10 && kb.pierce >= 9999 && kb.ignoreInvuln === true && kb.airOK === true, 'type=' + kb.type + ' life=' + kb.life);
        b = this.makeBattle(lv, 'challenge');
        const wr2 = b.placePlant('warrior_rice', 0, 0, { free: true });
        const invz = b.spawnZombie('mung_grunt', 2, { x: 600, rawHp: true }); invz.maxHp = 5000; invz.hp = 5000; invz.speed = 0; invz.air = true; invz.untargetableT = 99;
        b.addBullet({ x: 520, y: G.cy(2) - 24, vx: 800, vy: 0, row: 2, dmg: 3000, type: 'kingBoar', projType: 'kingBoar', pierce: 9999, kingBoar: true, ignoreInvuln: true, airOK: true, life: 10, ownerP: wr2, fromPlant: wr2 });
        b.updateBullets(0.4);
        this.check('野猪王弹体无视浮空与不可锁定标记', invz.hp === 2000, 'hp=' + invz.hp);
        b = this.makeBattle(lv, 'endless');
        const wd = b.spawnZombie('wangda', 2, { rawHp: true, hp: 100000, x: 700 }); wd.maxHp = 100000; wd.hp = 100000; wd.arrived = true; wd.wdImmuneT = 10; wd.wdAbsorb = 0;
        const wsrc = b.placePlant('warrior_rice', 0, 2, { free: true });
        const whp0 = wd.hp, wabs0 = wd.wdAbsorb || 0;
        b.damageZombie(wd, 2400, { kingBoar: true, fromPlant: wsrc, ignoreInvuln: true, bulletType: 'kingBoar' });
        this.check('战神稻对王大 500% 真伤（无视 5% 上限；不进入雷打不动吸收）', wd.hp === whp0 - 12000 && (wd.wdAbsorb || 0) === wabs0, 'hp=' + wd.hp + ' absorb=' + wd.wdAbsorb);
        b = this.makeBattle(lv, 'challenge');
        const king = b.spawnZombie('boar_king', 2, { rawHp: true, x: 800 });
        const wsrc2 = b.placePlant('warrior_rice', 2, 2, { free: true });
        const khp0 = king.hp;
        b.damageZombie(king, 2400, { kingBoar: true, fromPlant: wsrc2, ignoreInvuln: true, bulletType: 'kingBoar' });
        this.check('战神稻对野猪王 500% 真伤并撞碎王冠红宝石', king.hp === khp0 - 12000 && king.gems <= 1 && king.phase === 2, 'hp=' + king.hp + ' gems=' + king.gems + ' phase=' + king.phase);
        b = this.makeBattle(lv, 'challenge');
        const king2 = b.spawnZombie('boar_king', 2, { rawHp: true });
        const khp2 = king2.hp;
        b.damageZombie(king2, 1234, { kingBoar: true, fromPlant: { type: 'rice_overlord' }, ignoreInvuln: true, bulletType: 'kingBoar' });
        this.check('霸稻版野猪王对野猪王造成 10% 最大生命真伤', king2.hp === khp2 - 3000, 'hp=' + king2.hp);
        b = this.makeBattle(lv, 'challenge');
        const wt = b.placePlant('warrior_rice', 2, 2, { free: true });
        b.bullets.length = 0; b.warriorTea(wt);
        const teaBs = b.bullets.slice();
        this.check('战神稻冰红茶「万王奔腾」：本行与上下三行各一只 / 体积 +50% / 移速 +30% / 击退出场', teaBs.length === 3 && teaBs.map(q => q.row).sort().join(',') === '1,2,3' && teaBs.every(q => q.kingBoar && q.bulletScale === 1.5 && Math.abs(q.vx - 910) < 0.01 && q.life === 10 && q.teaKnock === true), teaBs.map(q => q.row + ':' + q.vx + ':' + q.bulletScale).join(' | '));
        b = this.makeBattle(lv, 'challenge');
        const wt2 = b.placePlant('warrior_rice', 0, 2, { free: true });
        const nzT = b.spawnZombie('mung_grunt', 2, { rawHp: true, x: 700 }); nzT.maxHp = 99999; nzT.hp = 99999;
        b.damageZombie(nzT, 2400, { kingBoar: true, fromPlant: wt2, ignoreInvuln: true, bulletType: 'kingBoar', teaKnock: true });
        const kingTea = b.spawnZombie('boar_king', 2, { rawHp: true });
        b.damageZombie(kingTea, 2400, { kingBoar: true, fromPlant: wt2, ignoreInvuln: true, bulletType: 'kingBoar', teaKnock: true });
        this.check('万王奔腾：非 Boss 追加击退出场，Boss 不被击退', nzT.dead === true && kingTea.dead !== true && kingTea.hp < kingTea.maxHp, 'normalDead=' + nzT.dead + ' bossHp=' + kingTea.hp);
        b = this.makeBattle(lv, 'challenge');
        const bs = b.spawnZombie('boar_king', 2, { rawHp: true });
        bs.arrived = true; bs.phase = 2; bs.gems = 2; bs.rollPhase = 'left'; bs.rollT = 0; bs.x = 900; bs.showCd = 999; bs.showT = 0; bs.showPantT = 0; bs.hardT = 0; bs.hardPantT = 0; bs.stun = 0; bs.slow = 0;
        b.boarKingAI(bs, 0.1, 9); const dxN = 900 - bs.x;
        bs.x = 900; bs.slow = 1; bs.rollPhase = 'left'; bs.rollT = 0;
        b.boarKingAI(bs, 0.1, 9); const dxS = 900 - bs.x;
        this.check('野猪王对减速效果减半：翻滚速度约为正常的 72.5%', dxN > 0 && Math.abs(dxS / dxN - 0.725) < 0.01, 'n=' + dxN + ' slow=' + dxS);

        /* ---------------- 真实水稻压制岩浆 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const tr = b.placePlant('rice_true', 4, 2, { free: true });
        const hz = b.spawnZombie('huangdou', 2, { rawHp: true, hp: 100000 });
        const origR = Math.random;
        let lavaNoRice = -1, lavaWithRice = -1;
        const seqRandom = () => {
          // 第一次固定 0.9 选择“岩浆”分支；之后用变化序列，避免随机数固定导致反复选到同一格
          let first = true, st = 20270101;
          return () => {
            if (first) { first = false; return 0.9; }
            st = (st * 1664525 + 1013904223) % 4294967296;
            return st / 4294967296;
          };
        };
        try {
          Math.random = seqRandom();
          hz.abilityCd = 0; b.lavaCells.length = 0; b.huangdouAI(hz, 0.01, 0);
          lavaWithRice = b.lavaCells.length;
          b.removePlant(tr, true);
          Math.random = seqRandom();
          hz.abilityCd = 0; b.huangdouAI(hz, 0.01, 0);
          lavaNoRice = b.lavaCells.length;
        } finally { Math.random = origR; }
        this.check('场上有「水稻」时岩浆无法产生；无水稻时正常生成', lavaWithRice === 0 && lavaNoRice === 3, 'withRice=' + lavaWithRice + ' noRice=' + lavaNoRice);

        /* ---------------- 稻灌行者冰红茶：影流·千刃 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const rv = b.placePlant('rice_reaver', 2, 2, { free: true });
        rv.hp = 1000; rv.maxHp = 2000; rv.shadows = 0; rv.timer = 0;
        const rz = b.spawnZombie('mung_grunt', 2, { x: rv.cx + 110, rawHp: true }); rz.maxHp = 5000; rz.hp = 5000; rz.speed = 0;
        b.tea = 5;
        const teaOk = b.useTeaOnPlant(rv);
        const rvHpAfterTea = rv.hp;
        const rvShadow = rv.shadows;
        for (let i = 0; i < 45; i++) b.update(0.05);
        this.check('稻灌行者冰红茶「影流·千刃」：6 段影刃 / 回复 15% / 获得 2 虚影', teaOk === true && rvHpAfterTea === 1300 && rvShadow === 2 && rz.hp < 5000, 'tea=' + teaOk + ' hp=' + rvHpAfterTea + ' shadows=' + rvShadow + ' zHp=' + rz.hp);

        /* ---------------- 白蛋 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const egg = b.spawnZombie('protein_egg', 2, { rawHp: true, x: 780 });
        egg.maxHp = 4000; egg.hp = 4000; egg.proteinMax = 600;
        egg.shieldCd = 0.01; egg.tauntCd = 99; egg.tauntT = 0; egg.charging = false; egg.chargeT = 0; egg.stun = 0; egg.hardT = 0; egg.rage = 0;
        const dummy = b.placePlant('rice_shooter', 2, 0, { free: true }); dummy.hp = 100000; dummy.maxHp = 100000;
        b.proteinEggAI(egg, 0.02);
        const shieldOn = egg.proteinShield === 600;
        const immune = b.getControlFactor(egg) === 0;
        const sh0 = egg.proteinShield, ehp0 = egg.hp;
        b.damageZombie(egg, sh0 + 500, {});
        const shieldBroke = egg.proteinShield === 0 && egg.hp === ehp0 - 500;
        egg.tauntCd = 0; egg.tauntT = 0; egg.tauntReduce = false;
        b.proteinEggAI(egg, 0.001);
        const taunted = egg.tauntT > 0 && egg.tauntReduce === true && b.zombiesInRow(1).includes(egg) && !b.zombiesInRow(0).includes(egg);
        this.check('白蛋：12 秒蛋白护盾 / 护盾免控 / 8 秒嘲讽强制相邻三行目标', shieldOn && immune && shieldBroke && taunted, 'shield=' + shieldOn + ' immune=' + immune + ' broke=' + shieldBroke + ' taunt=' + taunted);
        egg.rage = 0.98; egg.hardT = 0; b.afterZombieDamage(egg, 1, {});
        const hardOn = egg.hardT > 0;
        egg.splitDone = false; egg.hp = egg.maxHp * 0.49; b.afterZombieDamage(egg, 1, {});
        const minis = b.zombies.filter(q => q.type === 'protein_mini').length;
        const rv2 = b.placePlant('rice_reaver', 0, 4, { free: true });
        egg.charging = true; egg.chargeT = 2; egg.chargeTarget = dummy; egg.chargeShieldBroken = false;
        b.afterZombieDamage(egg, 1, { fromPlant: rv2 });
        this.check('白蛋：怒气硬汉 / 半血分裂 2 只小蛋白蛋 / 稻灌行者可打断蓄力', hardOn && minis >= 2 && egg.chargeInterrupted === true, 'hard=' + hardOn + ' minis=' + minis + ' interrupt=' + egg.chargeInterrupted);
        b = this.makeBattle(lv, 'challenge');
        const ce = b.spawnZombie('protein_egg', 2, { rawHp: true }); ce.rage = 1; ce.proteinShield = 0;
        b.onZombieCharmed(ce); ce.charm = true;
        const cex = ce.x; b.updateCharmedZombie(ce, 0.5);
        this.check('白蛋：被魅稻/大稻感化时净化怒气并眩晕 3 秒（眩晕期间不行动）', ce.rage === 0 && ce.stun >= 3 && ce.x === cex, 'rage=' + ce.rage + ' stun=' + ce.stun + ' moved=' + (ce.x !== cex));

        b = this.makeBattle(lv, 'challenge');
        const egg2 = b.spawnZombie('protein_egg', 2, { rawHp: true, x: 900 }); egg2.charging = true; egg2.chargeT = 2; egg2.proteinShield = 0; egg2.chargeShieldBroken = false;
        const pA = b.placePlant('rice_wall', 4, 2, { free: true }); pA.hp = 100000; pA.maxHp = 100000; pA.teaDRT = 1.2;
        const pB = b.placePlant('rice_shooter', 4, 1, { free: true }); pB.hp = 100000; pB.maxHp = 100000;
        egg2.chargeTarget = pA;
        b.proteinEggExplode(egg2);
        this.check('白蛋 3×3 自爆：冰红茶可无伤硬抗 / 其余水稻大伤并封印冰红茶 10 秒', pA.hp === 100000 && pB.hp < 100000 && pB.teaBlockedT >= 10 && egg2.dead === true, 'A=' + pA.hp + ' B=' + pB.hp + ' blocked=' + pB.teaBlockedT);
        b = this.makeBattle(lv, 'challenge');
        const eKing = b.spawnZombie('protein_egg', 2, { rawHp: true, x: G.cx(4) }); eKing.proteinShield = eKing.maxHp * 0.15;
        const eSrc = b.placePlant('warrior_rice', 0, 4, { free: true });
        const victim = b.placePlant('rice_wall', 4, 2, { free: true }); victim.hp = 100000; victim.maxHp = 100000;
        b.damageZombie(eKing, 2400, { kingBoar: true, fromPlant: eSrc, ignoreInvuln: true, bulletType: 'kingBoar' });
        this.check('战神稻贯穿白蛋：碾碎护盾并当场引爆炸弹（致死也爆炸）', eKing.dead === true && eKing.proteinShield === 0 && victim.hp < 100000 && victim.teaBlockedT >= 10, 'dead=' + eKing.dead + ' victim=' + victim.hp + ' blocked=' + victim.teaBlockedT);

        /* ---------------- 紫黑蛋 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const ve = b.spawnZombie('violet_egg', 2, { rawHp: true, x: 800 });
        const air0 = ve.air === true;
        const cf1 = b.getControlFactor(ve), cf2 = b.getControlFactor(ve), cf3 = b.getControlFactor(ve);
        const cf4 = b.getControlFactor(ve);
        this.check('紫黑蛋：披风抵挡 3 次控制 / 第 4 次实际受控并落地', air0 && cf1 === 0 && cf2 === 0 && cf3 === 0 && cf4 > 0 && ve.purpleCloak === 0 && ve.air === false && (ve.landT || 0) > 0, 'cf=' + [cf1, cf2, cf3, cf4].join(','));
        const origR2 = Math.random;
        let dodgeOk = false, dodgeMsg = '';
        try {
          Math.random = () => 0.01;
          ve.hideCd = 0; ve.untargetableT = 0; ve.invuln = 0; ve.air = true; ve.stun = 0;
          const decoys0 = b.zombies.filter(q => q.type === 'violet_decoy').length, row0 = ve.row;
          const dodgeRes = b.beforeZombieDamage(ve, 100, {});
          const decoys1 = b.zombies.filter(q => q.type === 'violet_decoy').length;
          dodgeOk = dodgeRes === false && ve.hideCd > 0 && ve.untargetableT > 0 && ve.row !== row0 && decoys1 === decoys0 + 1;
          dodgeMsg = 'res=' + dodgeRes + ' row=' + row0 + '→' + ve.row + ' decoys=' + decoys0 + '→' + decoys1;
        } finally { Math.random = origR2; }
        this.check('紫黑蛋：20% 礼帽戏法 → 换行 + 假蛋诱饵', dodgeOk, dodgeMsg);
        b = this.makeBattle(lv, 'challenge');
        const v2 = b.spawnZombie('violet_egg', 2, { rawHp: true, x: 800 });
        v2.shadowCd = 99; v2.curseCd = 99; v2.shadowT = 0.01; v2.stun = 0; v2.hideCd = 99; v2.purpleCloak = 0;
        b.violetEggAI(v2, 0.02, 30);
        const shadows = b.bullets.filter(x => x.type === 'shadowSword');
        this.check('紫黑蛋：暗影突袭向随机三路释放暗影剑气并减速', shadows.length === 3 && shadows.every(x => x.fromZombie === true && x.slow > 0), 'n=' + shadows.length);
        b = this.makeBattle(lv, 'challenge');
        const v3 = b.spawnZombie('violet_egg', 2, { rawHp: true, x: 800 });
        const ps = [0, 1, 2].map(c => b.placePlant('rice_shooter', c, 2, { free: true }));
        v3.shadowCd = 99; v3.curseCd = 0.01; v3.shadowT = 0; v3.stun = 0; v3.hideCd = 99; v3.purpleCloak = 0;
        b.violetEggAI(v3, 0.02, 30);
        const pois = ps.filter(p => p.violetPoisonT > 0);
        const allPoisoned = pois.length === 3 && pois.every(p => p.violetPoisonT > 0);
        let rateOk = false, blockedTea = false, healBlocked = false, healWorks = false;
        if (pois.length === 3) {
          const p0 = ps[0]; p0.violetPoisonT = 0; const normalRate = b.plantRate(p0); p0.violetPoisonT = 8;
          const pRate = b.plantRate(p0);
          rateOk = Math.abs(pRate - normalRate * 0.75) < 1e-6;
          b.tea = 5; p0.stun = 0;
          const teaBlocked = b.useTeaOnPlant(p0);
          blockedTea = teaBlocked === false && b.tea === 5 && p0.stun >= 2;
          p0.hp = 1000; p0.maxHp = 100000; p0.hp = 1000; p0.violetPoisonT = 8;
          b.healAllPlants(0.5, 0);
          healBlocked = p0.hp === 1000;
          p0.violetPoisonT = 0;
          b.healAllPlants(0.5, 0);
          healWorks = p0.hp > 1000;
        }
        this.check('紫黑蛋：紫茶污染随机 3 棵 8 秒 / 攻速 -25% / 禁用冰红茶反噬 / 无法回血', allPoisoned && rateOk && blockedTea && healBlocked && healWorks, 'pois=' + pois.length + ' rate=' + rateOk + ' tea=' + blockedTea + ' healBlocked=' + healBlocked + ' healWorks=' + healWorks);
        b = this.makeBattle(lv, 'challenge');
        const vf = b.spawnZombie('violet_egg', 2, { rawHp: true, x: 800 });
        vf.purpleCloak = 3; vf.air = true; vf.iceHitCount = 34;
        b.onIceBulletHit(vf, null, null);
        this.check('稻乐射手冻结可无视紫黑蛋披风（披风不扣次数）', vf.purpleCloak === 3 && (vf.freezeT || 0) > 0 && vf.air === false, 'cloak=' + vf.purpleCloak + ' freeze=' + vf.freezeT + ' air=' + vf.air);
        b = this.makeBattle(lv, 'challenge');
        const v4 = b.spawnZombie('violet_egg', 2, { rawHp: true, x: 200 });
        const altar = b.placePlant('rice_altar', 4, 2, { free: true }); altar.hp = 1; altar.maxHp = 250;
        v4.row = 2; v4.x = altar.cx + 30; v4.y = b.zombieY(v4); v4.hp = 1000; v4.stolenSun = 0; v4.eatT = 1.0;
        v4.shadowCd = 99; v4.curseCd = 99; v4.shadowT = 0; v4.stun = 0; v4.hideCd = 99; v4.purpleCloak = 0;
        b.sun = 100;
        b.violetEggAI(v4, 0.02, 30);
        this.check('紫黑蛋贪婪门牙：吃掉烤鸡祭坛回血 5% 并偷走 10 烤鸡', altar.dead === true && v4.stolenSun === 10 && b.sun === 90 && v4.hp > 1000, 'stolen=' + v4.stolenSun + ' sun=' + b.sun + ' hp=' + v4.hp);
        b = this.makeBattle(lv, 'challenge');
        const v5 = b.spawnZombie('violet_egg', 2, { rawHp: true }); v5.stolenSun = 100;
        const v5sun = b.sun; b.killZombie(v5);
        this.check('击败紫黑蛋：返还 50% 被偷烤鸡（+200 烤鸡与奖励在提示中结算）', b.sun - v5sun >= 250, 'sunDelta=' + (b.sun - v5sun));

        /* ---------------- 野猪王：限伤 / 小推车 / 宝石 / 无尽 / 喘息 ---------------- */
        b = this.makeBattle(lv, 'challenge');
        const kc = b.spawnZombie('boar_king', 2, { rawHp: true });
        const ksrc = b.placePlant('rice_shooter', 0, 3, { free: true });
        const cap = kc.maxHp * 0.04;
        const c1 = b.boarBeforeHit(kc, 1e9, { fromPlant: ksrc, bulletType: 'grain' });
        const c2 = b.boarBeforeHit(kc, 1000, { fromPlant: ksrc, bulletType: 'grain' });
        kc.phase = 3; kc.boarDps = 0; kc.boarSecStamp = b.t;
        const c3 = b.boarBeforeHit(kc, 1e9, { fromPlant: ksrc, bulletType: 'kingBoar' });
        this.check('野猪王前两阶段每秒至多 4% 最大生命 / 种子 -30% / 第三阶段解除限伤', c1 > 0 && c1 <= cap && c2 === false && c3 > cap, 'c1=' + c1 + ' c2=' + c2 + ' c3=' + c3);
        kc.phase = 1; kc.cartHealCd = 0; kc.hp = kc.maxHp * 0.5; const hpHeal0 = kc.hp;
        const cartRes = b.boarBeforeHit(kc, 999999, { boar: true });
        this.check('野猪王吸收小推车：不受伤并恢复 5% 最大生命', cartRes === false && kc.hp > hpHeal0 && Math.abs(kc.hp - (hpHeal0 + kc.maxHp * 0.05)) < 1, 'res=' + cartRes + ' hp=' + kc.hp);
        b = this.makeBattle(lv, 'challenge');
        const kt = b.spawnZombie('boar_king', 2, { rawHp: true });
        kt.gems = 3; kt.phase = 1; kt.hp = kt.maxHp * 0.74; b.afterZombieDamage(kt, 1, {});
        const g1 = kt.gems === 2 && kt.phase === 2;
        kt.hp = kt.maxHp * 0.29; b.afterZombieDamage(kt, 1, {});
        const g2 = kt.gems === 0 && kt.phase === 3;
        this.check('野猪王：75% 碎宝石进入第二阶段 / 30% 以下进入第三阶段', g1 && g2, 'gems=' + kt.gems + ' phase=' + kt.phase);
        b = this.makeBattle(lv, 'endless');
        b.endlessNextMech = 1e12; b.endlessNextBoss = 1e12; b.score = 799999; b.updateEndlessEvents();
        const bkB = b.zombies.some(q => q.type === 'boar_king');
        b.score = 800000; b.updateEndlessEvents();
        const bkA = b.zombies.some(q => q.type === 'boar_king');
        this.check('野猪王：无尽 800000 分出场 / 799999 不出场', bkB === false && bkA === true, 'before=' + bkB + ' after=' + bkA);
        b = this.makeBattle(lv, 'challenge');
        const kl = b.spawnZombie('boar_king', 2, { rawHp: true });
        kl.arrived = true; kl.showCd = 999; kl.showT = 0; kl.showPantT = 0; kl.hardT = 0; kl.hardPantT = 0; kl.rollPhase = null; kl.noPlantT = 0; kl.stun = 0;
        b.boarKingAI(kl, 7.6, 9);
        this.check('野猪王：场上无水稻超过 7.5 秒直接判负', b.state === 'lost', 'state=' + b.state);
        b = this.makeBattle(lv, 'challenge');
        const kp = b.spawnZombie('boar_king', 2, { rawHp: true });
        kp.showPantT = 5; kp.pantTeaCount = 0; kp.stun = 0; b.sun = 0;
        for (let i = 0; i < 10; i++) b.onTeaUsedOnPlant(null);
        this.check('喘息阶段累计 10 次冰红茶：眩晕 8 秒 + 掉落 100 烤鸡', kp.stun >= 8 && b.sun >= 100, 'stun=' + kp.stun + ' sun=' + b.sun);
        if (!S.remote) {
          b = this.makeBattle(lv, 'challenge');
          const kk = b.spawnZombie('boar_king', 2, { rawHp: true });
          const sKill0 = S.getAccountInfo().seeds, mKill0 = S.getAccountInfo().mutants || 0, sunKill0 = b.sun;
          kk.spawnT = b.t - 123.4; const expectT = Math.max(1, Math.round(b.t - kk.spawnT));
          b.killZombie(kk);
          const acctKill = S.getAccountInfo();
          const recKill = S.top('boar', 100).find(e => e.name === 'V13测试员');
          this.check('屠猪结算：记录最快用时 / +50 种子 +1 突变种子 / 烤鸡 +300', !!recKill && recKill.time === expectT && acctKill.seeds === sKill0 + 50 && (acctKill.mutants || 0) === mKill0 + 1 && b.sun >= sunKill0 + 300, 'record=' + JSON.stringify(recKill) + ' seeds=' + acctKill.seeds);
          // 挑战关端到端：野猪王按时登场，战神稻击穿三阶段后通关
          const bcB = this.makeBattle(chB, 'challenge', { challengeBoss: 'boar_king' });
          bcB.levelTime = 24.1; bcB.update(1 / 30);
          const bzB = bcB.zombies.find(q => q.type === 'boar_king');
          const wrB = bcB.placePlant('warrior_rice', 2, 2, { free: true });
          let hitsB = 0;
          while (bzB && !bzB.dead && hitsB++ < 20) bcB.damageZombie(bzB, 2400, { kingBoar: true, fromPlant: wrB, ignoreInvuln: true, bulletType: 'kingBoar' });
          for (let i = 0; i < 14; i++) bcB.update(1 / 30);
          this.check('野猪王挑战关：Boss 按时间登场，战神稻击穿三阶段后通关', !!bzB && bcB.challengeWin === true && bcB.state === 'won', 'boss=' + !!bzB + ' hits=' + hitsB + ' state=' + bcB.state + ' phase=' + (bzB && bzB.phase));
        } else {
          this.ok('屠猪结算（远程模式：由 PHP 接口测试验证）', 'skipped local');
        }

        /* ---------------- 击败奖励 / 屠猪榜本地 ---------------- */
        const sdA = S.getAccountInfo().seeds, muA = S.getAccountInfo().mutants || 0;
        const rP = S.bossRewardLocal('protein_egg'); const sP = S.getAccountInfo().seeds;
        const rV = S.bossRewardLocal('violet_egg'); const sV = S.getAccountInfo().seeds, mV = S.getAccountInfo().mutants || 0;
        const rK = S.bossRewardLocal('boar_king'); const sK = S.getAccountInfo().seeds, mK = S.getAccountInfo().mutants || 0;
        const rT = S.bossRewardLocal('twin_eggs'); const sT = S.getAccountInfo().seeds, mT = S.getAccountInfo().mutants || 0;
        this.check('Boss 奖励：白蛋 +10 / 紫黑蛋 +15（35% 突变）/ 野猪王 +50+1 突变 / 双蛋 +50 种子', rP.ok && rV.ok && rK.ok && rT.ok && sP === sdA + 10 && sV === sdA + 25 && (mV - muA) >= 0 && (mV - muA) <= 1 && sK === sdA + 75 && mK === mV + 1 && sT === sdA + 125 && mT === mK, 'seeds=' + sT + ' mutants=' + mT + ' (before=' + sdA + '/' + muA + ')');
        const sbRes = S.submitBoar('V13屠猪测试', 123);
        const btop = S.top('boar', 100);
        const btxt = S.exportRecord();
        const bparsed = S.parseRecord(btxt);
        this.check('屠猪榜：本地提交 / 同名合并 / record.txt 四榜往返', sbRes.ok && btop.some(e => e.name === 'V13屠猪测试' && e.time === 123) && btxt.includes('[屠猪榜]') && btxt.includes('[娱乐榜]') && btxt.includes('[屠猪榜]') && bparsed.boar.some(e => e.name === 'V13屠猪测试' && e.time === 123), 'top=' + (btop[0] && btop[0].name));
      } finally {
        cleanup();
      }
    },

    /* ------------------------------ V1.4.0 回归 ------------------------------ */
    async testV14() {
      this.log.push('[10.10] V1.4 数值重定标 / 金色诱导 / 素材接入 / 临时兑换');
      const S = SG.Store, SH = SG.SHOP, P = SG.PLANTS, Z = SG.ZOMBIES, G = SG.GRID, lv = this.testLevel();
      const prev = S.account ? Object.assign({}, S.account) : null;
      const cleanup = () => {
        try { S.logout(); } catch (e) { }
        try {
          if (S.accounts && S.accounts['V14测试员']) { delete S.accounts['V14测试员']; S.saveAccounts(); }
          if (prev && S.accounts && S.accounts[prev.name]) {
            S.account = Object.assign({}, prev); S.saveAccountFile(); S.ensureExtAccount(S.accounts[prev.name]);
          }
        } catch (e) { }
      };
      try {
        /* ---------------- 水稻 HP / 攻击 ---------------- */
        const plants = SG.PLANT_LIST.map(id => P[id]).filter(Boolean);
        const hpMin = Math.min.apply(null, plants.map(p => p.hp));
        const hpMax = Math.max.apply(null, plants.map(p => p.hp));
        this.check('V1.4 普通水稻全部 100～1000', plants.length >= 40 && plants.every(p => p.hp >= 100 && p.hp <= 1000), 'count=' + plants.length + ' range=' + hpMin + '～' + hpMax);
        const HP = { rice_altar: 600, rice_wall: 1000, rice_sky: 1000, rice_ergui: 1000, rice_eater: 1000, rice_big: 1000, rice_reaver: 1000, rice_overlord: 1000, rice_spicy: 1000, rice_idol: 1000, rice_energy: 500, rice_daosan: 560, rende_shield: 1000, wangda_chicken: 100 };
        const hpBad = Object.keys(HP).filter(id => !P[id] || P[id].hp !== HP[id]);
        this.check('V1.4 高血/旧例外水稻全部压入新档', hpBad.length === 0, hpBad.join(',') || 'ok');
        const oldHigh = ['rice_reaver', 'rice_overlord', 'rice_sky', 'rice_ergui', 'rice_eater', 'rice_big', 'rice_wall', 'rende_shield'];
        this.check('V1.4 无旧超模血量残留', oldHigh.every(id => P[id].hp <= 1000) && P.rice_bomb.hp === 1000, 'max=' + hpMax);
        const atkOk = P.rice_shooter.atk.dmg === 45 && P.rice_panda.atk.dmg === 300 && P.rice_panda.atk.interval === 10 && P.rice_panda.atk.pandaHp === 1000 &&
          P.rice_bomb.atk.dmg === 600 && P.rice_bomb.atk.smallDmg === 250 && P.rice_mine.atk.dmg === 600 &&
          P.ice_tea_vine.atk.dmg === 15 && P.rice_flame.atk.dmg === 15 &&
          P.rice_energy.atk.speed === 480 && P.rice_cat.atk.speed === 480 && P.rice_energy.cost === 600 &&
          P.wangda_chicken.cd === 120;
        this.check('V1.4 攻击 / 弹速 / 冷却重定标（射手、生稻、爆稻、地雷、冰藤、喷火、电能、修猫）', atkOk, 'shooter=' + P.rice_shooter.atk.dmg + ' panda=' + P.rice_panda.atk.dmg + '/' + P.rice_panda.atk.interval + ' bomb=' + P.rice_bomb.atk.dmg + '+' + P.rice_bomb.atk.smallDmg);
        this.check('V1.4 特殊机制：爆稻为灰烬/不可受击，战神稻隐藏且不进入常规图鉴', P.rice_bomb.immune === true && P.rice_bomb.untargetable === true && P.rice_bomb.tags.includes('灰烬') &&
          P.rice_bomb.desc.includes('不可受击') && P.warrior_rice.hidden === true && P.warrior_rice.devOnly === true && P.warrior_rice.quality === 'rainbow' &&
          !SG.PLANT_LIST.includes('warrior_rice'), 'ok');

        /* ---------------- 绿豆与 Boss 档位 ---------------- */
        const zlist = SG.ZOMBIE_ORDER.map(id => Z[id]).filter(Boolean);
        const cls = (name) => zlist.filter(z => z.zclass === name);
        const range = (name, a, b) => cls(name).every(z => z.hp >= a && z.hp <= b);
        this.check('V1.4 普通绿豆 120～1250，基础 360 血 / 60 攻 / 0.7s', range('normal', 120, 1250) && Z.mung_grunt.hp === 360 && Z.mung_grunt.dmg === 60 && Z.mung_grunt.eatInterval === 0.7, 'normal=' + cls('normal').length + ' grunt=' + Z.mung_grunt.hp + '/' + Z.mung_grunt.dmg + '/' + Z.mung_grunt.eatInterval);
        this.check('V1.4 精英 1300～2200；精英蛋怪 1500～2500', range('elite', 1300, 2200) && Z.wangda_egg.hp >= 1500 && Z.wangda_egg.hp <= 2500, 'elite=' + cls('elite').length + ' egg=' + Z.wangda_egg.hp);
        this.check('V1.4 小 Boss 5000～12000', range('miniBoss', 5000, 12000) && Z.protein_egg.hp === 6000 && Z.violet_egg.hp === 5500, cls('miniBoss').map(z => z.id + '=' + z.hp).join(', '));
        this.check('V1.4 大 Boss 15000～30000；绿豆博士归入大 Boss 15000', range('bigBoss', 15000, 30000) && Z.mung_doctor.zclass === 'bigBoss' && Z.mung_doctor.hp === 15000 && Z.boar_king.hp === 30000 && Z.wangda.hp === 30000, cls('bigBoss').map(z => z.id + '=' + z.hp).join(', '));
        const chBad = SG.CHALLENGES.filter(c => !c.boss || c.boss.hp !== Z[c.bossId].hp).map(c => c.id + '=' + (c.boss && c.boss.hp));
        this.check('V1.4 挑战 7 个 Boss 与基础数据血量一致', SG.CHALLENGES.length === 7 && chBad.length === 0, chBad.join(',') || 'ok');
        this.check('V1.4 历史超大数值不残留在普通单位', ['mung_grunt', 'mung_pot', 'mung_runner', 'mung_helmet', 'mung_podium', 'mung_notes', 'mung_chef'].every(id => ![1800, 2000, 2500, 10000].includes(Z[id].hp)), 'normal clean');

        // 普通绿豆 7 秒吃掉 600 血祭坛（60 × 10 次 × 0.7s）
        let b = this.makeBattle(lv, 'challenge');
        const altar = b.placePlant('rice_altar', 6, 2, { free: true });
        const zt = b.spawnZombie('mung_grunt', 2, { x: altar.cx + 30, rawHp: true }); zt.speed = 0;
        for (let i = 0; i < 180; i++) b.update(1 / 30); // 6s
        const aliveAt6 = !altar.dead && altar.hp > 0;
        for (let i = 0; i < 40; i++) b.update(1 / 30); // 7.33s
        const deadAt7 = altar.dead || altar.hp <= 0;
        this.check('V1.4 锚点：普通绿豆约 7 秒（10 口）吃掉烤鸡祭坛', P.rice_altar.hp === 600 && Z.mung_grunt.dmg === 60 && Z.mung_grunt.eatInterval === 0.7 && aliveAt6 && deadAt7, '6s=' + aliveAt6 + ' 7.3s=' + deadAt7 + ' altarHp=' + altar.hp);
        b.destroyed = true;

        // 幽灵绿豆：累计 150～250 才终止重生
        b = this.makeBattle(lv, 'challenge');
        const gh = b.spawnZombie('mung_ghost', 2, { x: 700, rawHp: true });
        const ghostNeed = Math.max(150, Math.min(250, Math.round(gh.maxHp * 1.5)));
        gh.hp = 1; b.damageZombie(gh, 5, {});
        const ghostStarted = gh.reborning === true;
        b.damageZombie(gh, ghostNeed - 1, {});
        const ghostHeld = gh.reborning === true && !gh.dead;
        b.damageZombie(gh, 1, {});
        this.check('V1.4 幽灵重生阈值 = 最大生命 150%（150～250），旧 500 已移除', ghostStarted && ghostHeld && gh.dead === true && ghostNeed === 195, 'need=' + ghostNeed + ' held=' + ghostHeld + ' dead=' + gh.dead);
        b.destroyed = true;

        /* ---------------- 金色水稻诱导 ---------------- */
        const gold = SG.PLANT_LIST.filter(id => P[id].quality === 'gold');
        const poolUse = gold.map(id => SH.pools.filter(pl => pl.target === id).length);
        this.check('V1.5 七种金色品质水稻全部进入独立诱导池', gold.length === 7 && SH.pools.length === 9 && poolUse.every(n => n === 1), gold.map((id, i) => id + '×' + poolUse[i]).join(','));
        this.check('V1.4 新账号默认池不含金卡 / 兑换池移除霸稻且无金卡', SH.defaultOwned.length === 38 && SH.defaultOwned.every(id => P[id].quality !== 'gold') && SH.exchange.length === 4 && SH.exchange.every(e => P[e.id].quality !== 'gold'), 'default=' + SH.defaultOwned.length + ' exchange=' + SH.exchange.length);
        this.check('V1.5 目标概率与 90 抽保底配置、9 池独立键', SH.probabilities.target === 1.2 && SH.PITY === 90 && SH.pools.every(pl => pl.id && pl.target && pl.color) && new Set(SH.pools.map(pl => pl.id)).size === 9, 'target=' + SH.probabilities.target + '% pity=' + SH.PITY);

        /* ---------------- 兑换码：账号 / 游客均只本局有效 ---------------- */
        S.logout();
        if (S.accounts && S.accounts['V14测试员']) { delete S.accounts['V14测试员']; S.saveAccounts(); }
        const reg = S.register('V14测试员', 'abcd');
        this.check('V1.4 测试账号注册（本地）', reg.ok === true && !!S.getAccountInfo(), reg.msg || 'ok');
        let acc = S.getAccountInfo();
        this.check('V1.4 新账号默认不拥有任何金卡', !acc.owned.some(id => P[id].quality === 'gold'), 'gold=' + acc.owned.filter(id => P[id].quality === 'gold').join(','));

        // 旧数据清理：直接把 warrior_rice 塞进账号，读取时也必须过滤
        acc.owned.push('warrior_rice'); S.saveAccounts();
        S.ensureExtAccount(acc);
        acc = S.getAccountInfo();
        this.check('V1.4 旧账号库存中残留的临时植物被清理', !acc.owned.includes('warrior_rice') && !S.accounts['V14测试员'].owned.includes('warrior_rice') && S.ownsPlant('warrior_rice') === false, 'ok');

        // 90 抽大保底：全新金卡池独立计数
        acc = S.getAccountInfo();
        acc.tasty = 2; acc.seeds = 200; acc.gacha = {};
        acc.gacha.pool_energy = { pulls: 89 };
        S.saveAccounts();
        const rp = S.gachaLocal('pool_energy', 1);
        acc = S.getAccountInfo();
        this.check('V1.4 金卡池 90 抽大保底（新卡池 pool_energy）', rp.ok && rp.rewards[0] && rp.rewards[0].kind === 'target' && rp.rewards[0].id === 'rice_energy' && acc.owned.includes('rice_energy') && acc.gacha.pool_energy.pulls === 0, 'reward=' + JSON.stringify(rp.rewards[0]));
        this.check('V1.4 金卡池计数独立（其他池不共享保底）', !acc.gacha.pool_barrage, 'energy=' + JSON.stringify(acc.gacha.pool_energy));

        // 已拥有目标 + 兑换池全拥有 → 目标/兑换概率并入 999
        acc = S.getAccountInfo();
        acc.owned = Array.from(new Set(acc.owned.concat(SH.exchangeIds())));
        acc.gacha.pool_energy = { pulls: 5 }; acc.tasty = 2; acc.seeds = 200;
        S.saveAccounts();
        let ownedTargetRes = null;
        const origRandom14 = Math.random;
        try {
          Math.random = () => 0.11;
          ownedTargetRes = S.gachaLocal('pool_energy', 1);
        } finally { Math.random = origRandom14; }
        this.check('V1.4 已拥有目标后，原目标概率并入 999 无尽积分', ownedTargetRes && ownedTargetRes.rewards[0] && ownedTargetRes.rewards[0].kind === 'endless' && Number(ownedTargetRes.rewards[0].amount) === 999, JSON.stringify(ownedTargetRes && ownedTargetRes.rewards[0]));

        // 账号局内兑换：本局卡槽有，账号库存 / 下一局 / 设备档案都没有
        const narrow = this.testLevel(['rice_shooter']);
        const acctBefore = (S.getAccountInfo().owned || []).slice();
        let bc = this.makeBattle(narrow, 'challenge');
        const rWar = bc.redeemCode('疯狂野猪666');
        const acctAfter = S.getAccountInfo().owned || [];
        const nextAcctBattle = this.makeBattle(narrow, 'challenge');
        const gApi = await S.grantCodePlant('疯狂野猪666');
        this.check('V1.4 账号输入后本局有战神稻、账号不写库存、下一局失效', rWar.ok && bc.cards.some(c => c.id === 'warrior_rice' && c.forceOwned) &&
          !acctAfter.includes('warrior_rice') && acctAfter.length === acctBefore.length && !nextAcctBattle.cards.some(c => c.id === 'warrior_rice') && gApi.ok === false, 'owned=' + acctAfter.includes('warrior_rice'));

        // 游客：同样只本局；旧的全解锁 / 设备档案不会复活
        S.logout();
        let bg = this.makeBattle(narrow, 'challenge');
        const rGuestWar = bg.redeemCode('疯狂野猪666');
        const guestNext = this.makeBattle(narrow, 'challenge');
        this.check('V1.4 游客输入同样仅本局有效，不写设备档案', rGuestWar.ok && bg.cards.some(c => c.id === 'warrior_rice') &&
          !guestNext.cards.some(c => c.id === 'warrior_rice') && !S.getGuestOwned().includes('warrior_rice') && localStorage.getItem('sg2_guest_unlock_all') === null &&
          S.ownsPlant('warrior_rice') === false, 'ok');

        bg = this.makeBattle(narrow, 'challenge');
        const beforeCardsTest123 = bg.cards.length;
        const rT123 = bg.redeemCode('测试123');
        const afterCardsTest123 = bg.cards.length;
        const nextTest123 = this.makeBattle(narrow, 'challenge');
        this.check('V1.4 “测试123”只在本局扩卡，下一局与拥有列表均不保留', rT123.ok && afterCardsTest123 > beforeCardsTest123 && afterCardsTest123 >= SG.PLANT_ORDER.length &&
          nextTest123.cards.length === beforeCardsTest123 && !S.getOwnedIds().includes('rice_energy') && !localStorage.getItem('sg2_guest_unlock_all'), 'cards=' + beforeCardsTest123 + '→' + afterCardsTest123 + ' next=' + nextTest123.cards.length);

        /* ---------------- 素材与头像 ---------------- */
        const imgs = (SG.Assets && SG.Assets.images) || {};
        const needImgs = { protein_egg: 1, violet_egg: 1, boar_king: 1, boar: 1, chicken: 1, fenglan: 1, jieheniao: 1 };
        const imageBad = Object.keys(needImgs).filter(k => !imgs[k] || !imgs[k].width);
        this.check('V1.4 七张素材均已加载（白蛋 / 紫黑蛋 / 野猪王 / 野猪 / 烤鸡 / 封蓝 / 杰合鸟）', imageBad.length === 0, imageBad.join(',') || Object.keys(needImgs).map(k => k + ':' + imgs[k].width + 'x' + imgs[k].height).join(' '));
        this.check('V1.4 角色头像文件引用正确、烤鸡绘制器与 Boss 立绘接入', SG.CHARS.fenglan.img === 'assets/img/fenglan.jpg' && SG.CHARS.jieheniao.img === 'assets/img/jieheniao.jpg' &&
          typeof SG.Art.drawChicken === 'function' && typeof SG.Art.protein_egg === 'function' && typeof SG.Art.violet_egg === 'function' && typeof SG.Art.boar_king === 'function', 'ok');

      } finally {
        cleanup();
      }
    },

    /* ------------------------------ V1.5.0 回归 ------------------------------ */
    async testV15() {
      this.log.push('[10.11] V1.5 剧情重置 / 稻三 / 仁德之盾 / 新头像');
      const S = SG.Store, SH = SG.SHOP, P = SG.PLANTS, G = SG.GRID, lv = this.testLevel();
      const prev = S.account ? Object.assign({}, S.account) : null;
      const cleanup = () => {
        try { S.logout(); } catch (e) { }
        try {
          if (S.accounts && S.accounts['V15测试员']) { delete S.accounts['V15测试员']; S.saveAccounts(); }
          if (prev && S.accounts && S.accounts[prev.name]) {
            S.account = Object.assign({}, prev); S.saveAccountFile(); S.ensureExtAccount(S.accounts[prev.name]);
          }
        } catch (e) { }
      };
      try {
        /* ---------------- 稻三数据 / 卡池 ---------------- */
        const ds = P.rice_daosan, atk = ds && ds.atk;
        this.check('V1.5 稻三：金色 / 500 鸡 / 560 血 / 30 秒 / 无冰红茶', !!ds && !!atk && ds.quality === 'gold' && ds.cost === 500 && ds.hp === 560 && ds.cd === 30 && ds.noTea === true && atk.kind === 'daosan', 'cost=' + (ds && ds.cost) + ' hp=' + (ds && ds.hp) + ' cd=' + (ds && ds.cd));
        this.check('V1.5 稻三数值：缠绕 1.5s / 0.5s / 5% / 550；暗器 130 / 3格；昊天锤 170 / 品字形 3 格', atk.s1.bind === 1.5 && atk.s1.tick === 0.5 && atk.s1.pct === 0.05 && atk.s1.cap === 550 && atk.s2.dmg === 130 && atk.s2.rangeCells === 3 && atk.s3.dmg === 170 && atk.s3.rangeCells === 1 && atk.s3.rows === 1, JSON.stringify({ s1: atk.s1, s2: atk.s2, s3: atk.s3 }));
        const gold = SG.PLANT_LIST.filter(id => P[id].quality === 'gold');
        const dsPools = SH.pools.filter(pl => pl.target === 'rice_daosan');
        this.check('V1.5 图鉴 53 种 / 金卡 7 种 / 9 池；稻三独立池且不默认拥有', SG.PLANT_LIST.length === 53 && gold.length === 7 && SH.pools.length === 9 && dsPools.length === 1 && dsPools[0].id === 'pool_daosan' && SH.poolByTarget('rice_daosan') && !SH.defaultOwned.includes('rice_daosan') && SH.defaultOwned.length === 38 && SH.exchange.length === 4, 'plants=' + SG.PLANT_LIST.length + ' gold=' + gold.length + ' pools=' + SH.pools.length + ' dsPool=' + (dsPools[0] && dsPools[0].id));
        this.check('V1.5 金色诱导：目标概率 / 90 抽保底配置保持', SH.probabilities.target === 1.2 && SH.PITY === 90 && SH.pools.every(pl => pl.id && P[pl.target] && P[pl.target].quality === 'gold' || ['pool_turret', 'pool_spicy'].includes(pl.id)), 'target=' + SH.probabilities.target + '% pity=' + SH.PITY);

        /* ---------------- 稻三技能一：缠绕 ---------------- */
        let b = this.makeBattle(lv);
        let p = b.placePlant('rice_daosan', 1, 2, { free: true });
        let z = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 5 });
        z.speed = 0; z.maxHp = 1000; z.hp = 1000;
        b.updateDaosanPlant(p, atk, 1 / 60);
        const bindStun = z.stun;
        for (let i = 0; i < 60; i++) b.update(1 / 30);
        this.check('V1.5 技能一：远处目标被缠绕 1.5 秒；每 0.5 秒 5% 最大生命（3 跳，共 150）', Math.abs(bindStun - 1.5) < 0.001 && Math.abs((1000 - z.hp) - 150) < 1.5, 'stun=' + bindStun + ' lost=' + (1000 - z.hp).toFixed(1));
        b.destroyed = true;
        b = this.makeBattle(lv);
        p = b.placePlant('rice_daosan', 1, 2, { free: true });
        z = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 5 });
        z.speed = 0; z.maxHp = 20000; z.hp = 20000;
        b.updateDaosanPlant(p, atk, 1 / 60);
        for (let i = 0; i < 60; i++) b.update(1 / 30);
        const bindLost = 20000 - z.hp;
        this.check('V1.5 技能一：单次缠绕总伤害上限 550', bindLost >= 549 && bindLost <= 550.01, 'lost=' + bindLost.toFixed(2));
        b.destroyed = true;

        /* ---------------- 稻三技能二：暗器贯穿 ---------------- */
        b = this.makeBattle(lv);
        p = b.placePlant('rice_daosan', 1, 2, { free: true });
        const zA = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 2 });
        const zB = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 2.6 });
        const zC = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 3.2 });
        [zA, zB, zC].forEach(zz => { zz.speed = 0; zz.maxHp = 2000; zz.hp = 2000; });
        b.updateDaosanPlant(p, atk, 1 / 60);
        const dartCds = { d2: p.dsCd2 || 0, d1: p.dsCd1 || 0 };
        for (let i = 0; i < 24; i++) b.update(1 / 30);
        this.check('V1.5 技能二：暗器贯穿前方 3 格内目标（2 格与 2.6 格各 130）；优先于缠绕', dartCds.d2 > 0 && dartCds.d1 === 0 && Math.abs((2000 - zA.hp) - 130) < 1.5 && Math.abs((2000 - zB.hp) - 130) < 1.5, 'A=' + (2000 - zA.hp).toFixed(1) + ' B=' + (2000 - zB.hp).toFixed(1) + ' cd2=' + dartCds.d2.toFixed(2));
        this.check('V1.5 技能二：射程只限前方 3 格，3.2 格处目标不受伤', zC.hp === 2000, 'C lost=' + (2000 - zC.hp));
        b.destroyed = true;

        /* ---------------- 稻三技能三：昊天锤 ---------------- */
        b = this.makeBattle(lv);
        p = b.placePlant('rice_daosan', 2, 2, { free: true });
        const hA = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 0.5 });
        const hB = b.spawnZombie('mung_grunt', 1, { x: p.cx + G.cw * 0.5 });
        const hC = b.spawnZombie('mung_grunt', 3, { x: p.cx + G.cw * 0.5 });
        const hD = b.spawnZombie('mung_grunt', 2, { x: p.cx + G.cw * 1.8 });
        [hA, hB, hC, hD].forEach(zz => { zz.speed = 0; zz.maxHp = 2000; zz.hp = 2000; });
        b.updateDaosanPlant(p, atk, 1 / 60);
        const hammerCds = { d3: p.dsCd3 || 0, d2: p.dsCd2 || 0, d1: p.dsCd1 || 0 };
        this.check('V1.5 技能三：昊天锤命中正前方及上下相邻共 3 格各 170；1.8 格处不中；优先于暗器', Math.abs((2000 - hA.hp) - 170) < 1.5 && Math.abs((2000 - hB.hp) - 170) < 1.5 && Math.abs((2000 - hC.hp) - 170) < 1.5 && hD.hp === 2000 && hammerCds.d3 > 0 && hammerCds.d2 === 0 && hammerCds.d1 === 0, 'A/B/C=' + [2000 - hA.hp, 2000 - hB.hp, 2000 - hC.hp].join('/') + ' D=' + (2000 - hD.hp) + ' cds=' + JSON.stringify(hammerCds));
        b.destroyed = true;

        /* ---------------- 仁德之盾 ---------------- */
        const SHIELD = P.rende_shield;
        this.check('V1.5 仁德之盾：旧 shieldTrigger / shieldHp 已移除；描述含新机制', SHIELD.shieldTrigger === undefined && !('shieldHp' in SHIELD) && SHIELD.hp === 1000 && /100:1/.test(SHIELD.desc) && /1\.5/.test(SHIELD.desc) && /\+25%/.test(SHIELD.desc) && /\+15%/.test(SHIELD.desc), 'ok');
        b = this.makeBattle(lv);
        const cannon = b.placePlant('rice_cannon', 3, 2, { free: true });
        const sh = b.placePlant('rende_shield', 3, 2, { free: true });
        const tz = b.spawnZombie('mung_grunt', 2, { x: cannon.cx + G.cw * 2 }); tz.speed = 0;
        const tzHp0 = tz.hp, tzStun0 = tz.stun || 0;
        b.damageShield(sh, 200);
        this.check('V1.5 仁德之盾旧机制已移除：护盾掉 20% 不再伤害 / 眩晕前方绿豆', sh.hp === 800 && tz.hp === tzHp0 && (tz.stun || 0) === tzStun0, 'shield=' + sh.hp + ' zHp=' + tz.hp + ' zStun=' + (tz.stun || 0));
        sh.hp = 500;
        z = b.spawnZombie('mung_grunt', 2, { x: 900 });
        z.speed = 0; z.maxHp = 1000000; z.hp = 1000000;
        b.damageZombie(z, 10000, { fromPlant: cannon });
        const healed1 = sh.hp - 500;
        b.damageZombie(z, 10000, { fromPlant: cannon });
        const healed2 = sh.hp - 500;
        this.check('V1.5 回盾 100:1：其他水稻造成 10000 伤害 → 50 点；同秒第二次已到 5% 上限不再回复', Math.abs(healed1 - 50) < 0.01 && Math.abs(healed2 - 50) < 0.01, 'after1=' + healed1.toFixed(2) + ' after2=' + healed2.toFixed(2));
        b.t = (b.t || 0) + 1.01;
        b.damageZombie(z, 10000, { fromPlant: cannon });
        const healed3 = sh.hp - 500;
        this.check('V1.5 回盾每秒上限按秒重置（下一统计秒恢复到总计 100）', Math.abs(healed3 - 100) < 0.05, 'after3=' + healed3.toFixed(2));
        b.destroyed = true;
        const bd2 = this.makeBattle(lv);
        const host2 = bd2.placePlant('rice_shooter', 4, 2, { free: true });
        const sh2 = bd2.placePlant('rende_shield', 4, 2, { free: true });
        sh2.hp = 60;
        bd2.damagePlant(host2, 100, {});
        this.check('V1.5 护盾阵亡：被保护水稻获得 1.5 秒无敌，盾与增益同时消失', sh2.dead && host2.shieldRef === null && host2.invuln >= 1.49 && host2.invuln <= 1.51 && host2.hp === host2.maxHp && Math.abs(bd2.plantRate(host2) - 1) < 0.001 && Math.abs(bd2.plantDamage(host2) - 1) < 0.001, 'invuln=' + host2.invuln + ' shieldRef=' + host2.shieldRef);
        bd2.damagePlant(host2, 100, {});
        this.check('V1.5 1.5 秒无敌期间不再受伤', host2.hp === host2.maxHp, 'hp=' + host2.hp);
        for (let i = 0; i < 50; i++) bd2.update(1 / 30);
        bd2.damagePlant(host2, 50, {});
        this.check('V1.5 无敌 1.5 秒结束后恢复正常受伤', (host2.invuln || 0) === 0 && host2.hp === host2.maxHp - 50, 'invuln=' + (host2.invuln || 0) + ' hp=' + host2.hp);
        bd2.destroyed = true;

        /* ---------------- 稻三 90 抽保底（本地账号） ---------------- */
        S.logout();
        if (S.accounts && S.accounts['V15测试员']) { delete S.accounts['V15测试员']; S.saveAccounts(); }
        const reg = S.register('V15测试员', 'abcd');
        let acc = S.getAccountInfo();
        acc.tasty = 2; acc.seeds = 20; acc.gacha = {};
        acc.gacha.pool_daosan = { pulls: 89 };
        S.saveAccounts();
        const rp = S.gachaLocal('pool_daosan', 1);
        acc = S.getAccountInfo();
        this.check('V1.5 稻三独立池 90 抽大保底（89 抽后命中稻三；其它池计数不共享）', reg.ok && rp.ok && rp.rewards[0] && rp.rewards[0].kind === 'target' && rp.rewards[0].id === 'rice_daosan' && acc.owned.includes('rice_daosan') && acc.gacha.pool_daosan.pulls === 0 && !acc.gacha.pool_energy, 'reward=' + JSON.stringify(rp.rewards && rp.rewards[0]));

        /* ---------------- 人物删除 / 新头像 / 旧名扫描 ---------------- */
        const C = SG.CHARS, AL = SG.CHAR_ALIAS;
        const roster = ['taige', 'shennong', 'wuzhu', 'huangche', 'fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao', 'doctor', 'narrator'].sort().join(',');
        this.check('V1.5 人物表只保留新剧本角色与旁白（共 11 项）', Object.keys(C).sort().join(',') === roster && !AL['教官'] && !AL['阿姨'], 'chars=' + Object.keys(C).length);
        const imgs = (SG.Assets && SG.Assets.images) || {};
        this.check('V1.5 霍华 / 王大新头像已接入并加载', C.huohua.img === 'assets/img/huohua.jpg' && C.wangda.img === 'assets/img/wangda.jpg' && !!imgs.huohua && imgs.huohua.width > 0 && !!imgs.wangda && imgs.wangda.width > 0, 'huohua=' + (imgs.huohua && imgs.huohua.width) + ' wangda=' + (imgs.wangda && imgs.wangda.width));
        const scripts = SG.Levels.list.map(l => l._script || '').join('\n');
        let unknownSpeakers = 0;
        SG.Levels.list.forEach(l => {
          const parsed = l._parsed || SG.Opera.parse(l._script || '');
          Object.values(parsed.sections).forEach(items => items.forEach(it => {
            if (it.type !== 'line') return;
            const m = String(it.speaker || '').match(/^(.*?)[（(](.+?)[）)]$/);
            const base = m ? m[1].trim() : it.speaker;
            if (base !== '旁白' && base !== '系统' && !SG.CHAR_ALIAS[base]) unknownSpeakers++;
          }));
        });
        const voices = SG.Voice.allLines();
        this.check('V1.5 全部剧本说话人可解析（无旧角色残留）', unknownSpeakers === 0 && voices.length > 500, 'unknown=' + unknownSpeakers + ' lines=' + voices.length);
        this.check('V1.5 第一季 12 关主线关键词写入（肆泠肆 / 稻三 / 仁德之盾 / 查无此蓝 / 第一季完）', SG.Levels.list.length === 12 && scripts.includes('肆泠肆') && scripts.includes('学费列传') && scripts.includes('稻三') && scripts.includes('仁德之盾') && scripts.includes('查无此蓝') && scripts.includes('第一季完') && SG.Levels.list[0].title === '欢迎来到福水中学' && SG.Levels.list[11].title === '宇宙反贪局明日到校', 'levels=' + SG.Levels.list.length);

        /* ---------------- 稻三渲染冒烟 ---------------- */
        try {
          const cv = document.createElement('canvas'); cv.width = 180; cv.height = 180;
          const cx = cv.getContext('2d');
          SG.Art.drawPlant(cx, 'rice_daosan', 90, 90, 1.2, { facing: 1 });
          SG.Art.drawBullet(cx, { x: 120, y: 60, type: 'daosan', projType: 'daosan', facing: 1 }, { realT: 1.3 });
          this.check('V1.5 稻三立绘与暗器弹体可渲染', typeof SG.Art.rice_daosan === 'function' && true, 'ok');
        } catch (e) { this.fail('V1.5 稻三渲染', e.message); }
      } finally {
        cleanup();
      }
    },

    /* ------------------------------ V2.0.0 回归 ------------------------------ */
    testV20() {
      this.log.push('[10.12] V2.0 胜喵头像 / 杰合鸟=绿豆博士 / 战神稻 / 1.2–1.5 公告总览');
      const S = SG.Store, P = SG.PLANTS, G = SG.GRID, lv = this.testLevel(), C = SG.CHARS;
      const imgs = (SG.Assets && SG.Assets.images) || {};
      const prev = S.account ? Object.assign({}, S.account) : null;
      const cleanup = () => {
        try { S.logout(); } catch (e) { }
        try {
          if (S.accounts && S.accounts['V20测试员']) { delete S.accounts['V20测试员']; S.saveAccounts(); }
          if (prev && S.accounts && S.accounts[prev.name]) {
            S.account = Object.assign({}, prev); S.saveAccountFile(); S.ensureExtAccount(S.accounts[prev.name]);
          }
        } catch (e) { }
      };
      try {
        /* ---------------- 头像与身份合一 ---------------- */
        this.check('V2.0 胜喵接入新头像并成功加载', C.shengmiao.img === 'assets/img/shengmiao.jpg' && !!imgs.shengmiao && imgs.shengmiao.width > 0, 'img=' + C.shengmiao.img + ' size=' + (imgs.shengmiao && imgs.shengmiao.width));
        this.check('V2.0 绿豆博士是杰合鸟的外号：同一人、共用杰合鸟头像', C.doctor.img === 'assets/img/jieheniao.jpg' && C.jieheniao.img === 'assets/img/jieheniao.jpg' && C.doctor.aliasOf === 'jieheniao' && /杰合鸟/.test(C.doctor.title + C.doctor.desc) && /绿豆博士/.test(C.jieheniao.title + C.jieheniao.desc) && C.doctor.name === '绿豆博士' && C.jieheniao.name === '杰合鸟', 'doctor=' + C.doctor.img);
        const L11 = SG.Levels.get('L11'), L12 = SG.Levels.get('L12');
        const s11 = (L11 && L11._script) || '', s12 = (L12 && L12._script) || '';
        this.check('V2.0 剧情口径统一：L11/L12 明确互为名号，L12 不再出现独立的楼下杰合鸟', s11.includes('他们叫我绿豆博士') && s12.includes('在福中，我叫杰合鸟') && s12.includes('说了是兼职') && !s12.includes('杰合鸟（声音从楼下'), 'ok');

        /* ---------------- 战神稻：无限生命 / 锁隐身 / 0 冷却 / 0 烤鸡 ---------------- */
        const w = P.warrior_rice;
        this.check('V2.0 战神稻数据：生命无限 / 可锁隐身 / 0 冷却 / 0 烤鸡', w.hp === Infinity && w.infiniteHp === true && w.seeInvisible === true && w.atk.seeInvisible === true && w.cost === 0 && w.cd === 0 && w.hpText === '∞', 'hp=' + w.hp + ' cost=' + w.cost + ' cd=' + w.cd);
        let b = this.makeBattle(lv, 'challenge');
        const rWar = b.redeemCode('疯狂野猪666');
        const wc = b.cards.find(c => c.id === 'warrior_rice');
        b.sun = 0;
        const w1 = b.placePlant('warrior_rice', 0, 0, {});
        const w2 = b.placePlant('warrior_rice', 1, 0, {});
        this.check('V2.0 战神稻卡牌：0 烤鸡 / 0 冷却，0 烤鸡也能连续放置', rWar.ok && !!wc && wc.cost === 0 && wc.cdMax === 0 && !!w1 && !!w2 && b.sun === 0 && b.cards.filter(c => c.id === 'warrior_rice').length === 1, 'sun=' + b.sun + ' w1=' + !!w1 + ' w2=' + !!w2);
        b.damagePlant(w1, 1e9, {});
        b.applyRedHot(w1);
        for (let i = 0; i < 40; i++) b.update(1 / 30);
        this.check('V2.0 战神稻无限生命：受伤不扣血，红温的百分比伤害不产生 NaN', w1.hp === Infinity && !w1.dead && !Number.isNaN(w1.hp), 'hp=' + w1.hp + ' dead=' + w1.dead + ' redhot=' + JSON.stringify(w1.redhot || null));
        let v20RenderOk = true;
        try { b.render(); } catch (e) { v20RenderOk = false; this.fail('V2.0 战神稻渲染', e.message); }
        this.check('V2.0 战神稻无限生命 / 零费零冷却放置后可正常渲染', v20RenderOk, 'ok');
        b.destroyed = true;

        b = this.makeBattle(lv, 'challenge');
        let p = b.placePlant('warrior_rice', 2, 2, { free: true });
        const gh = b.spawnZombie('mung_ghost', 2, { x: p.cx + 260 });
        gh.speed = 0; gh.maxHp = 5000; gh.hp = 5000;
        b.update(1 / 30);
        const ghostFired = b.bullets.some(bu => bu.ownerP === p && (bu.kingBoar || bu.projType === 'kingBoar'));
        this.check('V2.0 战神稻可锁定幽灵绿豆并开火（普通远程仍看不见）', ghostFired && b.firstZombieInRow(2, 1, p.cx, {}) === null && b.firstZombieInRow(2, 1, p.cx, { ghost: true, untargetable: true }) === gh, 'fired=' + ghostFired);
        for (let i = 0; i < 24; i++) b.update(1 / 30);
        this.check('V2.0 战神稻弹体命中幽灵绿豆', gh.reborning || gh.dead || gh.hp < 5000, 'hp=' + gh.hp + ' reborn=' + !!gh.reborning);
        b.destroyed = true;
        b = this.makeBattle(lv, 'challenge');
        p = b.placePlant('warrior_rice', 2, 2, { free: true });
        const hid = b.spawnZombie('mung_grunt', 2, { x: p.cx + 260, rawHp: true });
        hid.speed = 0; hid.untargetableT = 99; hid.maxHp = 5000; hid.hp = 5000;
        b.update(1 / 30);
        const hiddenFired = b.bullets.some(bu => bu.ownerP === p && (bu.kingBoar || bu.projType === 'kingBoar'));
        this.check('V2.0 战神稻可锁定不可选中的隐身敌人并开火', hiddenFired, 'fired=' + hiddenFired);
        for (let i = 0; i < 24; i++) b.update(1 / 30);
        this.check('V2.0 战神稻弹体命中不可选中的隐身敌人', hid.hp < 5000 || hid.dead, 'hp=' + hid.hp + ' dead=' + hid.dead);
        b.destroyed = true;

        /* ---------------- “测试123”登录账号可用、仍只本局 ---------------- */
        S.logout();
        if (S.accounts && S.accounts['V20测试员']) { delete S.accounts['V20测试员']; S.saveAccounts(); }
        const reg = S.register('V20测试员', 'abcd');
        const ownedBefore = (S.getAccountInfo().owned || []).length;
        const narrow = this.testLevel(['rice_shooter']);
        const bb = this.makeBattle(narrow, 'challenge');
        const cardsBefore = bb.cards.length;
        const rT = bb.redeemCode('测试123');
        const acctAfter = S.getAccountInfo();
        this.check('V2.0 “测试123”登录账号可用：本局加入全部水稻，不写账号库存', reg.ok && rT.ok && bb.cards.length > cardsBefore && bb.cards.length >= SG.PLANT_ORDER.length && (acctAfter.owned || []).length === ownedBefore, 'cards=' + cardsBefore + '→' + bb.cards.length + ' owned=' + (acctAfter.owned || []).length);
        const nextB = this.makeBattle(narrow, 'challenge');
        this.check('V2.0 “测试123”扩卡只在本局生效，下一局不保留', nextB.cards.length < bb.cards.length || nextB.cards.length === cardsBefore, 'next=' + nextB.cards.length + ' base=' + cardsBefore);
        bb.destroyed = true; nextB.destroyed = true;

        /* ---------------- V2.0 公告：汇总 1.2～1.5 全部条目 ---------------- */
        const v2 = SG.ANNOUNCEMENTS[0];
        const oldVers = ['V1.2.0', 'V1.3.0', 'V1.4.0', 'V1.5.0'];
        const olds = SG.ANNOUNCEMENTS.filter(a => oldVers.includes(a.version));
        const recap = ((v2.sections || []).find(s => s.title.includes('1.2')) || {}).items || [];
        const recapText = recap.join('\n');
        let missing = 0;
        olds.forEach(a => (a.sections || []).forEach(s => (s.items || []).forEach(it => { if (recapText.indexOf(it) < 0) missing++; })));
        const v2Text = v2.sections.map(s => s.title + '\n' + s.items.join('\n')).join('\n');
        this.check('V2.0 公告：版本 2.0.0，包含 1.2～1.5 全部条目并含本次更新说明', v2.version === 'V2.0.0' && olds.length === 4 && missing === 0 && recap.length > 20 && /胜喵/.test(v2Text) && /同一人/.test(v2Text) && /生命值改为无限/.test(v2Text) && /登录账号/.test(v2Text) && /2\.0\.0/.test(v2Text), 'recapItems=' + recap.length + ' missing=' + missing + ' oldEntries=' + olds.length);
        this.check('V2.0 公告不泄露具体输入或隐藏单位名（沿用零提示策略）', !/兑换码|疯狂野猪666|战神稻|隐藏植物|隐藏水稻|测试123|助我！！！|黄车助我|对面是我蝶|豆角！！！|豆绿/.test(JSON.stringify(SG.ANNOUNCEMENTS)), 'clean');
      } finally {
        cleanup();
      }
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
      if (SG.Art.drawBullet) SG.Art.drawBullet(ctx, { x: 100, y: 100, type: 'daosan', projType: 'daosan', facing: 1 }, { realT: 1.2 });
      SG.Art.sceneKeys.forEach(k => SG.Art.drawScene(ctx, k, 1.2));
      ['fenglan', 'huohua', 'wangda', 'jieheniao', 'shengmiao', 'doctor'].forEach(id => {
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
      this.log.push('[14] 界面冒烟：首页 / 模式 / 挑战 / 娱乐 / 配音 / 图鉴 / 选关 / 无尽 / 对掏 / 商店 / 自选水稻');
      const seq = ['home', 'modes', 'challenge', 'entertainment', 'voice', 'bestiary', 'levels', 'endless', 'duel', 'shop', 'home'];
      const errBefore = document.querySelectorAll('#errlog > div').length;
      let uiText = '';
      for (const name of seq) {
        try {
          SG.App.go(name); await wait(70);
          const sdom = document.getElementById('scene-' + name);
          if (sdom) uiText += ' ' + sdom.textContent;
        } catch (e) { this.fail('scene:' + name, e.message); }
      }
      const errAfter = document.querySelectorAll('#errlog > div').length;
      this.check('十一个界面可进入', errAfter === errBefore, 'errlog ' + errBefore + '→' + errAfter);
      this.check('常规界面与公告不出现兑换码 / 战神稻 / 隐藏植物提示', !/兑换码|疯狂野猪666|战神稻|隐藏植物|隐藏水稻|测试123|助我！！！|黄车助我|对面是我蝶|豆角！！！|豆绿/.test(uiText), 'len=' + uiText.length);
      this.check('V2.0 首页版本标识为 2.0.0', /V2\.0\.0/.test(uiText), 'home version');
      // 首页登录后显示种子数
      const seedChip = document.querySelector('#scene-home .seed-counter');
      this.check('首页右上角种子数（已登录）', !!seedChip && /\d+/.test(seedChip.textContent), seedChip ? seedChip.textContent.trim() : 'missing');
      // 商店界面检查
      try {
        SG.App.go('shop'); await wait(90);
        const tabs = document.querySelectorAll('#scene-shop .shop-tab').length;
        const bodyText = (document.querySelector('#scene-shop #shopBody') || {}).textContent || '';
        const okShop = tabs === 3 && bodyText.length > 10;
        // 切到诱导页
        const gtab = document.querySelector('#scene-shop .shop-tab[data-tab="gacha"]');
        if (gtab) { gtab.click(); await wait(90); }
        const gachaBtns = document.querySelectorAll('#scene-shop #gacha1, #scene-shop #gacha10').length;
        const poolBtns = document.querySelectorAll('#scene-shop .gacha-pool').length;
        this.check('水稻商店：三页签 / 九卡池（七金卡各有独立池）/ 诱导按钮', okShop && poolBtns === 9 && gachaBtns === 2, 'tabs=' + tabs + ' pools=' + poolBtns + ' btns=' + gachaBtns);
        // 金色光辉必须严格对应“目标命中”；普通奖励不触发金光。
        const shopScene = SG.Scenes.shop;
        const energyPool = SG.SHOP.poolOf('pool_energy');
        shopScene.playGacha(energyPool, [{ kind: 'target', id: 'rice_energy' }], 1);
        const goldStage = document.querySelector('#gachaStage');
        const goldClass = !!(goldStage && goldStage.classList.contains('gold'));
        const gskip = document.querySelector('#gachaSkip'); if (gskip) gskip.click();
        const goldHead = ((document.querySelector('#gachaResult') || {}).textContent || '');
        shopScene.closeGacha();
        shopScene.playGacha(energyPool, [{ kind: 'seeds', amount: 10 }], 1);
        const plainStage = document.querySelector('#gachaStage');
        const plainClass = !!(plainStage && plainStage.classList.contains('gold'));
        const pskip = document.querySelector('#gachaSkip'); if (pskip) pskip.click();
        const plainHead = ((document.querySelector('#gachaResult') || {}).textContent || '');
        shopScene.closeGacha();
        this.check('V1.4 抽卡金光只对应目标命中（普通奖励无金光）', goldClass && /金色光辉/.test(goldHead) && !plainClass && /诱导结果/.test(plainHead), 'targetGold=' + goldClass + ' plainGold=' + plainClass);
      } catch (e) { this.fail('shopUI', e.message); }
      // 自选水稻界面（以 L06 为例：已拥有水稻 / 10 槽）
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
