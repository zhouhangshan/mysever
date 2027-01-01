/* =========================================================================
 * 神农大战绿豆 · V1.2.0 王大 & 新精英 AI（加载顺序：engine_boss → dlc_engine → dlc_boss）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, U = SG.U, G = SG.GRID, D = SG.D;
  const PLANTS = SG.PLANTS, Z = SG.ZOMBIES;

  /* ================================ 新精英 ================================ */
  B.douzongAI = function (z, dt, speed) {
    // 全程浮空：不受水稻阻挡，直接飘过，经过时丢炸弹
    z.walkPhase += dt * 2;
    z.x -= speed * dt;
    z.state = 'walk';
    z.abilityCd = (z.abilityCd || 0) - dt;
    if (z.abilityCd <= 0) {
      z.abilityCd = 2.3;
      const targets = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx < G.cw * 1.6);
      if (targets.length) {
        const p = U.pick(targets);
        this.fx.ring(p.cx, p.cy, 46, '#ffb03a');
        this.damagePlant(p, z.dmg * 2.2, { source: 'bomb', attacker: z });
        this.fx.explode(p.cx, p.cy, 40, '#ffb03a');
        this.audio.sfx('boom');
        this.fx.text(p.cx, p.cy - 50, '空投炸弹！', '#ffb03a', 15);
      }
    }
  };

  B.xiaohuangcheAI = function (z, dt, speed) {
    z.dodgeCd = Math.max(0, (z.dodgeCd || 0) - dt);
    this.zombieDefaultMove(z, dt, speed);
  };

  B.fenghaoAI = function (z, dt, speed) {
    if (z.rings == null) z.rings = z.def.rings || 9;
    z.abilityCd = (z.abilityCd || 0) - dt;
    const target = this.findTargetPlant(z);
    z.target = target;
    if (target && z.x <= target.cx + 46 && z.abilityCd <= 0 && z.rings > 0) {
      z.abilityCd = 2.5;
      z.rings--;
      this.fx.ring(z.x, z.y - 55, 58, '#ffb03a');
      this.fx.explode(z.x, z.y - 50, 46, '#ffb03a');
      this.damagePlant(target, z.dmg * 3, { source: 'ring', attacker: z });
      // 爆炸波及周围 3×3 的水稻（少量）
      for (const p of this.plants) {
        if (p.dead || p === target || p.layer === 'base') continue;
        if (Math.abs(p.col - target.col) <= 1 && Math.abs(p.row - target.row) <= 1) this.damagePlant(p, z.dmg, { source: 'ring', attacker: z });
      }
      this.audio.sfx('boom');
      this.shake(4);
      if (z.rings <= 0) { this.fx.text(z.x, z.y - 100, '魂环尽碎！', '#ff9b9b', 18); }
    }
    this.zombieDefaultMove(z, dt, speed);
  };

  B.huangdouyuanAI = function (z, dt, speed) {
    // 身前 3 格内所有水稻同时受到攻击；每 4 次攻击使它们眩晕 1 秒并附加较多伤害
    const reach = G.cw * 3;
    const targets = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx <= reach);
    if (targets.length) {
      z.state = 'eat';
      z.abilityCd = (z.abilityCd == null ? 0.4 : z.abilityCd) - dt;
      if (z.abilityCd <= 0) {
        z.abilityCd = z.def.attackInterval || 0.85;
        z.attackCount = (z.attackCount || 0) + 1;
        const burst = z.attackCount % 4 === 0;
        targets.forEach(p => {
          this.damagePlant(p, z.dmg * (burst ? 1.9 : 1) * 1.15, { source: 'smash', attacker: z });
          this.fx.hit(p.cx, p.cy, burst ? '#ffe08a' : '#ffb03a');
          if (burst) { p.stun = Math.max(p.stun || 0, 1); this.fx.ring(p.cx, p.cy, 34, '#ffe08a'); }
        });
        this.audio.sfx('slap');
        if (burst) { this.shake(5); this.fx.text(z.x - 30, z.y - 100, '第四击 · 震晕！', '#ffe08a', 17); }
      }
      return;
    }
    z.abilityCd = 0.4;
    this.zombieDefaultMove(z, dt, speed);
  };

  B.wangdaEggAI = function (z, dt, speed) {
    // 精英蛋怪：无普攻，高血高速；前方 1 格有水稻时蓄力 3s 自爆
    z.walkPhase += dt * 3;
    const target = this.plants
      .filter(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx <= G.cw * 1.25)
      .sort((a, b) => b.cx - a.cx)[0];
    if (target) {
      z.state = 'charge';
      z.eggCharge = (z.eggCharge || 0) + dt;
      if (Math.random() < dt * 8) this.fx.spawn({ x: z.x - 26 + U.rand(-8, 8), y: z.y - 30 + U.rand(-8, 8), vx: U.rand(-20, 20), vy: U.rand(-40, -10), life: .35, size: 4, color: '#ffe08a', shape: 'star', glow: 1 });
      if (z.eggCharge >= 3) {
        z.eggCharge = 0;
        this.fx.explode(target.cx, target.cy, 80, '#ffb03a');
        this.fx.ring(target.cx, target.cy, 95, '#ffb03a');
        this.shake(8); this.audio.sfx('boom');
        for (const p of this.plants) {
          if (p.dead) continue;
          if (Math.abs(p.col - target.col) <= 1 && Math.abs(p.row - target.row) <= 1) {
            p.teaBlockedT = Math.max(p.teaBlockedT || 0, 10);
            this.damagePlant(p, 260 + p.maxHp * 0.25, { source: 'eggExplode' });
          }
        }
        this.fx.text(target.cx, target.cy - 70, '精英蛋怪爆炸！冰红茶封印 10s', '#ff9b6b', 17);
        this.killZombie(z);
      }
      return;
    }
    z.state = 'walk';
    z.eggCharge = 0;
    z.x -= speed * dt;
  };

  /* ================================ 王大：初始化 ================================ */
  B.initWangda = function (z, opts) {
    z.phase = 1;
    z.wdClass = 'class';
    z.wdClassT = 40;
    z.wdLesson = 0;
    z.wdImmuneT = 0;
    z.wdAbsorb = 0;
    z.wdSecStamp = null;
    z.wdDps = 0;
    z.wdNoPlantT = 0;
    z.wdAllSleepCd = 0;
    z.wdSmallSkillCd = 3;
    z.wdCardT = 0;
    z.wdCardCd = 0;
    z.stopX = Math.max(G.x + G.cw * 6, G.right - G.cw * 0.9);
    z.summonCd = 1.2;
    z.wdMoveCd = 3.5;
    z.wdZoneCd = 20;
    z.wdChalkCd = 0.8;
    z.ctrlResist = 1;
    z.arrived = false;
    z.abilityCd = 0;
    this.wangdaBoss = z;
    this.wangdaClassActive = true;
    this.wangdaBreakActive = false;
    this.wangdaZoneActive = false;
    this.wangdaZone = null;
    this.wangdaZoneRect = null;
    this.announceWave('王大 · 课堂开始', true);
    this.toast('王大登场：40s 上课 / 10s 下课。水稻每造成 3 次伤害会打盹 0.5 秒！', '#ffd166', 3.4);
    this.audio.sfx('bossRoar');
  };

  /* ================================ 王大：工具 ================================ */
  B.wangdaSpawnMinion = function (boss, typeId, row, x) {
    const ph = boss.phase;
    const opts = { x: x != null ? x : SG.W + U.rand(40, 170) };
    let hpMul = 1, speedMul = 1, dmgMul = 1;
    if (ph >= 2) { hpMul *= 1.2; speedMul *= 1.15; }
    if (ph >= 3) { hpMul *= 1.15; speedMul *= 1.15; dmgMul *= 1.15; opts.ctrlResist = 0.9; }
    opts.hpMul = hpMul; opts.speedMul = speedMul; opts.dmgMul = dmgMul;
    if (ph >= 3) opts.hitShield = 3;
    const nz = this.spawnZombie(typeId, row, opts);
    if (nz) {
      nz.wdSummon = true;
      if (ph >= 3) nz.ctrlResist = 0.9;
      if (typeId === 'fenghao_douluo') nz.rings = nz.rings || 9;
    }
    return nz;
  };

  B.wangdaPickSummon = function (boss) {
    const eliteChance = boss.phase === 1 ? 0.28 : boss.phase === 2 ? 0.36 : 0.42;
    if (Math.random() < eliteChance) return U.pick(SG.ZOMBIE_ELITE_POOL);
    return U.pick(SG.ZOMBIE_NORMAL_POOL);
  };

  B.wangdaNewZone = function (z) {
    const w = U.randInt(3, 4), h = 3;
    const col = U.randInt(0, G.cols - w), row = U.randInt(0, G.rows - h);
    const set = new Set();
    for (let c = col; c < col + w; c++) for (let r = row; r < row + h; r++) set.add(c + ',' + r);
    this.wangdaZone = set;
    this.wangdaZoneRect = { col, row, w, h };
    this.wangdaZoneActive = true;
    z.wdZoneCd = 20;
    this.fx.ring(G.cx(col + (w - 1) / 2), G.cy(row + 1), 120, '#8fe3ff');
    this.toast('几何学：只有高亮区域内的水稻能攻击，区域外全部昏睡！', '#8fe3ff', 2.6);
    this.audio.sfx('magic');
  };

  B.wangdaRestoreCards = function () {
    if (!this.cards) return;
    for (const c of this.cards) {
      if (!c.wdOrig) continue;
      const o = c.wdOrig;
      c.id = o.id; c.def = SG.PLANTS[o.id] || c.def; c.quality = o.quality;
      c.cost = o.cost; c.cdMax = o.cdMax; c.maxCards = o.maxCards;
      c.cd = Math.min(c.cd, o.cdMax || 0);
      c.wdOrig = null; delete c.wdOrig;
    }
  };

  B.wangdaApplyCardCurse = function (z) {
    const pool = SG.PLANT_ORDER.filter(id => {
      const d = SG.PLANTS[id];
      return d && (d.quality === 'white' || d.quality === 'green') && !d.giftOnly && id !== 'rice_true';
    });
    if (!pool.length) return;
    const cards = this.cards.filter(c => !c.wdOrig && SG.PLANTS[c.id]);
    const picks = [];
    while (picks.length < 3 && cards.length) picks.push(cards.splice(U.randInt(0, cards.length - 1), 1)[0]);
    picks.forEach(c => {
      const rid = U.pick(pool);
      const nd = SG.PLANTS[rid];
      c.wdOrig = { id: c.id, quality: c.quality, cost: c.cost, cdMax: c.cdMax, maxCards: c.maxCards };
      c.id = rid; c.def = nd; c.quality = nd.quality; c.cost = nd.cost;
      c.cdMax = nd.cd || 0; c.cd = nd.cd || 0; c.maxCards = nd.maxCards || Infinity;
    });
    z.wdCardT = 20;
    this.toast('高三：3 个水稻卡槽被替换成白/绿水稻，持续 20s！', '#ff9b6b', 2.4);
    this.fx.ring(SG.W / 2, 70, 120, '#ffb03a');
  };

  B.wangdaSmallBossSkill = function (z) {
    const roll = U.randInt(0, 2);
    const plants = this.plants.filter(p => !p.dead && p.layer === 'main');
    if (roll === 0) {
      // 小 Boss 技能：随机雷击
      const n = Math.min(3, plants.length);
      for (let i = 0; i < n; i++) {
        const p = U.pick(plants);
        if (p) this.strikeLightning(p.col, p.row, { dmgRatio: .3 });
      }
      this.toast('王大：借你们数学老师一用——雷击！', '#ffe08a', 1.8);
    } else if (roll === 1) {
      // 扇形鸡蛋弹幕
        for (let r = 0; r < G.rows; r++) this.addBullet({ x: z.x - 40, y: this.zombieY({ row: r }) - 70, vx: -420, vy: 0, row: r, dmg: 60 * this.dmgScale, type: 'egg', fromZombie: true });
      this.toast('王大：鸡蛋雨！', '#ffd166', 1.6);
      this.audio.sfx('lob');
    } else {
      // 随机缴械：使场上 3 株水稻沉睡 2s
      for (let i = 0; i < Math.min(3, plants.length); i++) {
        const p = U.pick(plants);
        if (p) { p.wdNapT = Math.max(p.wdNapT || 0, 2); this.fx.text(p.cx, p.cy - 50, '困…', '#9be7ff', 15); }
      }
      this.toast('王大：上课不许睡觉！（反了）', '#9be7ff', 1.8);
    }
    this.audio.sfx('magic');
  };

  B.wangdaCleanup = function (z) {
    this.wangdaClassActive = false;
    this.wangdaBreakActive = false;
    this.wangdaZoneActive = false;
    this.wangdaZone = null;
    this.wangdaZoneRect = null;
    if (this.wangdaBoss === z) this.wangdaBoss = null;
    this.plants.forEach(p => { if (!p.dead) { p.wdSleep = false; p.wdZoneSleep = false; p.wdNapT = 0; } });
    this.teaCdMax = SG.TEA.CD;
    if (this.wangdaRestoreCards) this.wangdaRestoreCards();
    this.toast('王大：下课。', '#c9c9c9', 1.8);
  };

  /* ================================ 王大：阶段切换 ================================ */
  B.wangdaEnterPhase2 = function (z) {
    z.phase = 2; z.hp = z.maxHp; z.invuln = 1.2;
    this.teaCdMax = 2.5;
    if (this.teaCd > 2.5) this.teaCd = 2.5;
    this.wangdaNewZone(z);
    this.announceWave('王大 · 高二 · 几何学', true);
    this.toast('高二：几何学区域每 20 秒刷新，冰红茶冷却 2.5s；精英蛋怪登场！', '#8fe3ff', 3);
    this.shake(14); this.flash('#8fe3ff', .3); this.audio.sfx('bossRoar');
  };

  B.wangdaEnterPhase3 = function (z) {
    z.phase = 3; z.maxHp = Math.round(z.maxHp * 1.5); z.hp = z.maxHp; z.invuln = 1.5;
    z.ctrlResist = 0.9;
    z.wdCardT = 0; z.wdCardCd = 0;
    this.wangdaApplyCardCurse(z);
    this.announceWave('王大 · 高三', true);
    this.toast('高三：全属性提升、3 次伤害护盾、召唤物常驻次数盾；3 个卡槽被改写！', '#ff9b6b', 3.2);
    this.shake(18); this.flash('#ffb0b0', .3); this.audio.sfx('bossRoar');
    if (this.wangdaZone) this.wangdaNewZone(z);
  };

  B.wangdaZeroHp = function (z, opts) {
    if (z.phase === 1) { this.wangdaEnterPhase2(z); return true; }
    if (z.phase === 2) { this.wangdaEnterPhase3(z); return true; }
    this.wangdaCleanup(z);
    return false; // 交给 base 正式击杀
  };

  /* ================================ 王大：伤害钩子 ================================ */
  B.wangdaBeforeHit = function (z, dmg, opts) {
    opts = opts || {};
    // 上课/下课被粉笔与斥责伤害绕过限制；小推车（无 fromPlant 的 boar）完全免疫
    if (opts.boar && !opts.fromPlant) return false;
    if (z.wdImmuneT > 0) {
      z.wdAbsorb += dmg;
      return false;
    }
    // 每秒最多承受最大生命 5%
    if (z.wdSecStamp == null || this.t - z.wdSecStamp >= 1) { z.wdSecStamp = this.t; z.wdDps = 0; }
    const cap = z.maxHp * 0.05;
    const allow = cap - z.wdDps;
    if (allow <= 0) return false;
    let d = Math.min(dmg, allow);
    if (this.sun < 100) d *= 0.9;
    else if (this.sun > 400) d *= 1.2;
    z.wdDps += d;
    return d;
  };

  B.onWangdaAfterDamage = function (z, dmg, opts) {
    if (!z || z.dead || z.def.special !== 'boss_wangda') return;
    if (!this.wangdaClassActive || z.wdImmuneT > 0) return;
    const p = opts && opts.fromPlant;
    if (!p || p.dead) return;
    p.wdClassHits = (p.wdClassHits || 0) + 1;
    if (p.wdClassHits >= 3) {
      p.wdClassHits = 0;
      p.wdNapT = Math.max(p.wdNapT || 0, 0.5);
      p.wdSleep = true;
      this.fx.text(p.cx, p.cy - 46, '打盹 0.5s', '#9be7ff', 15);
    }
  };

  B.onWangdaZombieKilled = function (z, typ, cls) {
    const boss = this.wangdaBoss;
    if (!boss || boss.dead) return;
    if (z === boss || z.wdSummon) {
      // 阶段 1：每损失 5 个普通绿豆，召来 1 只随机精英
      if (z !== boss && boss.phase === 1 && cls === 'normal') {
        boss.wdNormalKills = (boss.wdNormalKills || 0) + 1;
        if (boss.wdNormalKills >= 5) {
          boss.wdNormalKills = 0;
          this.wangdaSpawnMinion(boss, U.pick(SG.ZOMBIE_ELITE_POOL), U.randInt(0, G.rows - 1));
          this.toast('王大：五个普通，换一个精英。', '#ffd166', 1.8);
        }
      }
      return;
    }
    if (boss.phase === 1 && cls === 'normal' && !z.isEgg) {
      boss.wdNormalKills = (boss.wdNormalKills || 0) + 1;
      if (boss.wdNormalKills >= 5) {
        boss.wdNormalKills = 0;
        this.wangdaSpawnMinion(boss, U.pick(SG.ZOMBIE_ELITE_POOL), U.randInt(0, G.rows - 1));
        this.toast('王大：五个普通，换一个精英。', '#ffd166', 1.8);
      }
    }
  };

  B.onWangdaPlantKilled = function (p) {
    const boss = this.wangdaBoss;
    if (!boss || boss.dead) return;
    if (boss.phase === 1) {
      boss.hp = Math.min(boss.maxHp, boss.hp + (boss.maxHp - boss.hp) * 0.01);
    } else if (boss.phase === 3) {
      boss.wdPlantKills = (boss.wdPlantKills || 0) + 1;
      if (boss.wdPlantKills % 3 === 0) {
        boss.hp = Math.min(boss.maxHp, boss.hp + (boss.maxHp - boss.hp) * 0.05);
        this.fx.text(boss.x, boss.y - 150, '回血 5%', '#c9ff9a', 17);
      }
    }
  };

  /* ================================ 王大：课堂时钟 ================================ */
  B.wangdaChalk = function (p, z, dmg) {
    if (!p || p.dead) return;
    this.damagePlant(p, dmg, { source: 'chalk', attacker: z });
    p.wdChalkHits = (p.wdChalkHits || 0) + 1;
    this.fx.spawn({ x: p.cx + U.rand(-16, 16), y: p.cy - 20, vx: U.rand(-30, 30), vy: U.rand(-60, 0), life: .4, size: 4, color: '#fff6d0', shape: 'circle', glow: 1 });
    if (p.wdChalkHits >= 6) {
      p.wdChalkHits = 0;
      p.wdHurt = 10;
      p.teaBlockedT = Math.max(p.teaBlockedT || 0, 10);
      this.fx.text(p.cx, p.cy - 60, '受伤 10s！', '#ff9b6b', 17);
      this.fx.ring(p.cx, p.cy, 40, '#ff9b6b');
    }
  };

  B.wangdaClassTick = function (z, dt) {
    // 雷打不动
    if (z.wdImmuneT > 0) {
      z.wdImmuneT -= dt;
      if (z.wdImmuneT <= 0) {
        const absorbed = z.wdAbsorb;
        z.wdImmuneT = 0; z.wdAbsorb = 0;
        if (absorbed > z.maxHp * 0.15) {
          this.toast('雷打不动：吸收 ' + Math.round(absorbed) + ' 伤害 → 每条路 3 只精英！', '#ffb03a', 3);
          for (let r = 0; r < G.rows; r++) for (let k = 0; k < 3; k++) this.wangdaSpawnMinion(z, U.pick(SG.ZOMBIE_ELITE_POOL), r);
        } else {
          this.toast('雷打不动：吸收 ' + Math.round(absorbed) + ' 伤害 → 每条路 9 只普通！', '#ffd166', 3);
          for (let r = 0; r < G.rows; r++) for (let k = 0; k < 9; k++) this.wangdaSpawnMinion(z, U.pick(SG.ZOMBIE_NORMAL_POOL), r);
        }
        this.shake(10);
        this.wangdaClassActive = true;
        z.wdClass = 'class'; z.wdClassT = 40;
        this.toast('王大：继续上课。', '#ffd166', 1.8);
      }
      return;
    }
    const wasClass = z.wdClass === 'class';
    z.wdClassT -= dt;
    if (z.wdClassT <= 0) {
      if (wasClass) {
        z.wdClass = 'break'; z.wdClassT = 10;
        this.wangdaClassActive = false; this.wangdaBreakActive = true;
        this.toast('下课 10 秒：水稻休息（伤害 -20%），每次攻击 20% 被斥责转向！', '#8fe3ff', 2.6);
        this.audio.sfx('bell');
        // 下课期间仍处于沉睡的水稻 → 连续 6 次粉笔
        const sleeping = this.plants.filter(p => !p.dead && p.layer !== 'base' && (p.wdSleep || p.sleep));
        sleeping.forEach(p => {
          for (let k = 0; k < 6; k++) this.after(k * 0.12, () => { if (!p.dead) this.wangdaChalk(p, z, 14); });
        });
        if (sleeping.length) this.toast('下课了还在睡！' + sleeping.length + ' 株水稻被连续粉笔攻击。', '#ff9b9b', 2.4);
      } else {
        this.wangdaBreakActive = false;
        this.wangdaClassActive = false;
        z.wdLesson = (z.wdLesson || 0) + 1;
        if (z.wdLesson >= 6) {
          z.wdLesson = 0;
          z.wdImmuneT = 10; z.wdAbsorb = 0;
          z.wdClass = 'class'; z.wdClassT = 40;
          this.announceWave('王大 · 雷打不动（10s）', true);
          this.toast('王大完成了 6 节课：进入 10 秒「雷打不动」，吸收全部伤害！', '#ffe08a', 3);
          this.audio.sfx('bossRoar');
        } else {
          const left = 6 - z.wdLesson;
          z.wdClass = 'class'; z.wdClassT = 40;
          this.wangdaClassActive = true;
          this.toast('上课 40 秒（剩余 ' + left + ' 节课后雷打不动）', '#ffd166', 2.2);
          this.audio.sfx('bell');
        }
        // 新一节课：清空每株的粉笔计数
        this.plants.forEach(p => { if (!p.dead) p.wdChalkHits = 0; });
      }
    }
    if (this.wangdaClassActive) {
      z.wdChalkCd -= dt;
      if (z.wdChalkCd <= 0) {
        z.wdChalkCd = 0.8;
        const napping = this.plants.filter(p => !p.dead && p.layer !== 'base' && (p.wdNapT || 0) > 0);
        napping.forEach(p => this.wangdaChalk(p, z, 12));
        if (napping.length && Math.random() < .5) this.audio.sfx('tap');
      }
    }
  };

  /* ================================ 王大：主循环 ================================ */
  B.wangdaAI = function (z, dt, speed) {
    z.y = this.zombieY(z);
    // 入场
    if (!z.arrived) {
      z.x -= Math.max(speed || 0, 60) * dt;
      z.walkPhase += dt * 1.5;
      if (z.x <= z.stopX) { z.x = z.stopX; z.arrived = true; this.toast('王大站定讲台，开始上课！', '#ffd166', 2.2); }
      // 入场期间也先不进入课堂计时（到场后才开始），但仍处理雷打不动/阶段钩子
      return;
    }
    if (z.stun > 0) return;

    // 课堂时钟
    this.wangdaClassTick(z, dt);

    // 烤鸡增减伤（数值作用于王大本体；召唤物在 damageZombie 包装中处理）

    // 几何学区域（高二起）
    if (z.phase >= 2) {
      z.wdZoneCd -= dt;
      if (z.wdZoneCd <= 0) this.wangdaNewZone(z);
    }

    // 上课 / 下课倒计时外的召唤
    z.summonCd -= dt;
    if (z.summonCd <= 0) {
      const counts = z.phase === 1 ? 2 : z.phase === 2 ? 2 : 3;
      const intervals = z.phase === 1 ? 2.8 : z.phase === 2 ? 3.4 : 4.2;
      z.summonCd = intervals;
      for (let i = 0; i < counts; i++) {
        this.wangdaSpawnMinion(z, this.wangdaPickSummon(z), U.randInt(0, G.rows - 1));
      }
      this.fx.ring(z.x, z.y - 110, 90, '#c9a0ff');
    }

    // 移动 + 鸡蛋
    z.wdMoveCd -= dt;
    if (z.wdMoveCd <= 0) {
      if (z.phase <= 2) {
        z.wdMoveCd = 3.5;
        const dir = Math.random() < .5 ? -1 : 1;
        let nr = z.row + dir;
        // 王大的立绘很高：只在中间三行间移动，避免走到最上/最下行时被 HUD 或屏幕裁掉
        if (nr < 1) nr = z.row + 1; else if (nr > G.rows - 2) nr = z.row - 1;
        z.row = nr; z.y = this.zombieY(z);
        this.fx.ring(z.x, z.y - 90, 60, '#c9a0ff');
        for (let i = 0; i < 3; i++) {
          const row = U.randInt(0, G.rows - 1);
          this.addBullet({ x: z.x - 20, y: this.zombieY({ row }) - 60, vx: -240, vy: 0, row, dmg: 26 * this.dmgScale, type: 'egg', fromZombie: true });
        }
      } else {
        z.wdMoveCd = 5;
        const dir = Math.random() < .5 ? -1 : 1;
        let nr = z.row + dir;
        if (nr < 1) nr = z.row + 1; else if (nr > G.rows - 2) nr = z.row - 1;
        z.row = nr; z.y = this.zombieY(z);
        // 随机 3 路多只 egg
        const rows = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 3);
        rows.forEach(r => {
          const n = U.randInt(1, 2);
          for (let k = 0; k < n; k++) this.wangdaSpawnMinion(z, 'wangda_egg', r, SG.W + U.rand(40, 200) + k * 40);
        });
        // 5 颗鸡蛋
        for (let i = 0; i < 5; i++) {
          const row = U.randInt(0, G.rows - 1);
          this.addBullet({ x: z.x - 20, y: this.zombieY({ row }) - 60, vx: -260, vy: 0, row, dmg: 28 * this.dmgScale, type: 'egg', fromZombie: true });
        }
        z.wdSmallSkillCd -= 5;
        // 随机小 Boss 技能
        this.wangdaSmallBossSkill(z);
      }
    }

    // 高三：卡槽改写 20s（结束后冷却 20s）
    if (z.phase >= 3) {
      if (z.wdCardT > 0) {
        z.wdCardT -= dt;
        if (z.wdCardT <= 0) { this.wangdaRestoreCards(); z.wdCardCd = 20; this.toast('卡槽恢复原样（20 秒后再次改写）', '#c9ff9a', 1.8); }
      } else if (z.wdCardCd > 0) {
        z.wdCardCd -= dt;
        if (z.wdCardCd <= 0) this.wangdaApplyCardCurse(z);
      }
    }

    // 全部水稻昏睡 → 全屏大量伤害（8s 冷却）
    z.wdAllSleepCd -= dt;
    const mains = this.plants.filter(p => !p.dead && p.layer !== 'base');
    if (mains.length && z.wdAllSleepCd <= 0 && mains.every(p => (p.wdSleep || p.sleep || (p.stun || 0) > 0) )) {
      z.wdAllSleepCd = 8;
      this.toast('全场昏睡！王大：全屏粉笔雨！', '#ff9b9b', 2.4);
      this.fx.flash('#fff2c9', .35);
      mains.forEach(p => this.damagePlant(p, Math.max(60, p.maxHp * 0.25), { source: 'chalkAll', attacker: z }));
      this.shake(10); this.audio.sfx('boom');
    }

    // 场上超过 7.5 秒没有水稻 → 判负
    if (!mains.length) {
      z.wdNoPlantT += dt;
      if (z.wdNoPlantT > 7.5 && this.state === 'playing') {
        this.toast('王大：没有水稻，课还怎么上？判负！', '#ff9b9b', 3);
        this.lose();
      }
    } else z.wdNoPlantT = 0;
  };

  /* ================================ 直接移除（如兑换码“豆绿”）时清理王大机制 ================================ */
  const prevRemove = B.removeZombie;
  B.removeZombie = function (z, silent) {
    if (z && !z.dead && z.def && z.def.special === 'boss_wangda' && this.wangdaCleanup) this.wangdaCleanup(z);
    return prevRemove.call(this, z, silent);
  };

  /* ================================ 分派（包装 updateSpecialZombie） ================================ */
  const prevSpecial = B.updateSpecialZombie;
  B.updateSpecialZombie = function (z, dt, speed) {
    const sp = z.def.special;
    if (sp === 'boss_wangda') { this.wangdaAI(z, dt, speed); return; }
    if (sp === 'wangdaEgg') { this.wangdaEggAI(z, dt, speed); return; }
    if (sp === 'douzong') { this.douzongAI(z, dt, speed); return; }
    if (sp === 'xiaohuangche') { this.xiaohuangcheAI(z, dt, speed); return; }
    if (sp === 'fenghao') { this.fenghaoAI(z, dt, speed); return; }
    if (sp === 'huangdouyuan') { this.huangdouyuanAI(z, dt, speed); return; }
    return prevSpecial.call(this, z, dt, speed);
  };

  /* ================================ 太阳/烤鸡增减伤（召唤物） ================================ */
  const prevDZ2 = B.damageZombie;
  B.damageZombie = function (z, dmg, opts) {
    if (z && z.wdSummon && dmg > 0) {
      if (this.sun < 100) dmg *= 0.9;
      else if (this.sun > 400) dmg *= 1.2;
    }
    return prevDZ2.call(this, z, dmg, opts);
  };

  /* ================================ HUD：课堂计时条 / 几何区域 ================================ */
  if (SG.HUD) {
    SG.HUD.drawWangdaTimer = function (game, ctx, t) {
      const z = (game.bosses || []).map(b => b.z).find(b => b && b.def && b.def.special === 'boss_wangda' && !b.dead) || (game.wangdaBoss && !game.wangdaBoss.dead ? game.wangdaBoss : null);
      if (!z && !(game.wangdaZoneActive)) return;
      // 几何区域高亮
      if (game.wangdaZoneActive && game.wangdaZoneRect) {
        const r = game.wangdaZoneRect;
        const x = G.x + r.col * G.cw, y = G.y + r.row * G.ch, w = r.w * G.cw, h = r.h * G.ch;
        ctx.save();
        ctx.fillStyle = 'rgba(120,200,255,.10)'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(143,227,255,' + (0.6 + .3 * Math.sin(t * 4)) + ')';
        ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (!z) return;
      const w = 440, x = SG.W / 2 - w / 2, y = 112;
      let label, col, k;
      if (z.wdImmuneT > 0) { label = '雷打不动 · 吸收伤害中'; col = '#ffe08a'; k = z.wdImmuneT / 10; }
      else if (game.wangdaBreakActive) { label = '下课 · 休息 (伤害 -20%)'; col = '#8fe3ff'; k = z.wdClassT / 10; }
      else { label = '上课 · 第 ' + ((z.wdLesson || 0) + 1) + '/6 节'; col = '#ff9b6b'; k = z.wdClassT / 40; }
      ctx.save();
      D.rr(ctx, x - 12, y - 20, w + 24, 46, 12);
      ctx.fillStyle = 'rgba(22,16,10,.82)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,120,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      D.rr(ctx, x, y, w, 10, 5); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
      D.rr(ctx, x, y, w * U.clamp(k, 0, 1), 10, 5); ctx.fillStyle = col; ctx.fill();
      D.text(ctx, '王大 · ' + ['', '高一', '高二', '高三'][z.phase] + ' · ' + label + ' · ' + Math.max(0, z.wdClassT || 0).toFixed(1) + 's', SG.W / 2, y - 8, { size: 13, align: 'center', color: col, stroke: 'rgba(0,0,0,.6)', strokeW: 4 });
      if (z.wdImmuneT > 0) D.text(ctx, '已吸收 ' + Math.round(z.wdAbsorb || 0), x + w, y + 22, { size: 11, align: 'right', color: '#ffe08a' });
      else D.text(ctx, '王大生命 ' + Math.ceil(z.hp) + ' / ' + Math.ceil(z.maxHp), x + w, y + 22, { size: 11, align: 'right', color: 'rgba(255,244,214,.7)' });
      ctx.restore();
    };
  }
})(window.SG);
