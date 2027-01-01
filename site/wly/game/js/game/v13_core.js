/* =========================================================================
 * 神农大战绿豆 · V1.3.0 核心战斗扩展
 * 战神稻无限野猪王 / 白蛋护盾 / 紫黑蛋披风 / 嘲讽 / 紫茶 / 稻灌行者新技能
 * 在 dlc_duel.js 之后加载（v13_boss.js 之前）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, U = SG.U, G = SG.GRID;

  /* ================================ 控制系数 ================================ */
  B.getControlFactor = function (z, opts) {
    if (!z) return 1;
    // 白蛋的蛋白护盾存在时免疫眩晕 / 击退 / 策反
    if (z.proteinShield > 0) return 0;
    // 紫黑蛋的蝙蝠披风可抵挡 3 次控制效果（稻乐射手的冻结可无视披风）
    if (z.purpleCloak > 0 && !(opts && opts.ignoreCloak)) {
      z.purpleCloak--;
      this.fx.text(z.x, z.y - 76, '披风抵挡！', '#c9a0ff', 15);
      this.fx.ring(z.x, z.y - 42, 36, '#c9a0ff');
      return 0;
    }
    const cf = SG.controlFactor(z) || 0;
    // 紫黑蛋被实际控住时会从低空跌落（落地后地面水稻可攻击）
    if (cf > 0 && z.type === 'violet_egg' && z.air) {
      z.air = false; z.landT = Math.max(z.landT || 0, 5);
      this.fx.text(z.x, z.y - 92, '击落！', '#c9a0ff', 18);
      this.fx.ring(z.x, z.y - 42, 48, '#c9a0ff');
    }
    return cf;
  };

  /* ================================ 紫茶 / 冷却 ================================ */
  const origDlcTick = B.dlcPlantTick;
  if (origDlcTick) {
    B.dlcPlantTick = function (p, dt) {
      origDlcTick.call(this, p, dt);
      if (p.violetPoisonT > 0) p.violetPoisonT = Math.max(0, p.violetPoisonT - dt);
    };
  }
  const origPlantRate = B.plantRate;
  B.plantRate = function (p) {
    let r = origPlantRate.call(this, p);
    if (p.violetPoisonT > 0) r *= 0.75;                  // 紫茶污染：攻速 -25%
    const show = this.zombies.some(z => !z.dead && z.type === 'boar_king' && z.showT > 0);
    if (show) r *= 0.8;                                  // 野猪王健美展示：全场攻速 -20%
    return r;
  };
  // 健美展示期间攻击有 25% 概率被反震
  const origUPA = B.updatePlantAttack;
  B.updatePlantAttack = function (p, atk, dt) {
    const hadFire = p.fire || 0;
    const r = origUPA.apply(this, arguments);
    const show = this.zombies.some(z => !z.dead && z.type === 'boar_king' && z.showT > 0);
    if (show && (p.fire || 0) > hadFire && !p.dead && Math.random() < 0.25) {
      this.damagePlant(p, 18, { source: 'boarRoar', silent: true });
      this.fx.text(p.cx + U.rand(-8, 8), p.cy - 38, '反震', '#ffd166', 13);
    }
    return r;
  };
  // 冰红茶使用：紫茶污染时强行使用会反噬；成功使用后触发野猪王相关计数
  const origUseTea = B.useTeaOnPlant;
  B.useTeaOnPlant = function (p) {
    if (!p || p.dead) return false;
    if (p.violetPoisonT > 0) {
      p.stun = Math.max(p.stun || 0, 2);
      this.fx.ring(p.cx, p.cy, 46, '#b680ff');
      this.fx.text(p.cx, p.cy - 54, '紫茶反噬 · 眩晕2s', '#b680ff', 16);
      this.toast('紫茶污染：无法使用冰红茶，强行使用会眩晕自身 2 秒', '#c9a0ff', 1.8);
      return false;
    }
    const ok = origUseTea.call(this, p);
    if (ok && !p.dead) {
      if (this.onTeaUsedOnPlant) this.onTeaUsedOnPlant(p);
    }
    return ok;
  };

  /* ================================ 稻灌行者：被动噬稻 & V1.3 冰红茶 ================================ */
  B.reaverTeaV13 = function (p) {
    if (!p || p.dead) return;
    const atk = p.def.atk, f = p.facing || 1;
    const dmg = atk.dmg * this.plantDamage(p) * 0.8;
    for (let i = 0; i < 6; i++) {
      this.after(i * 0.075, () => {
        if (this.state !== 'playing' || p.dead || this.destroyed) return;
        const zs = this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg && Math.abs(z.row - p.row) <= 1 &&
          (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 15 && z.x <= p.cx + G.cw * 3 + 20) : (z.x < p.cx + 15 && z.x >= p.cx - G.cw * 3 - 20)));
        zs.forEach(z => {
          this.damageZombie(z, dmg, { fromPlant: p });
          this.fx.hit(z.x, z.y - 40, '#d8e0ff');
        });
        for (let k = 0; k < 3; k++) {
          this.fx.spawn({ x: p.cx + (40 + k * 26) * f, y: p.cy + U.rand(-26, 18), vx: U.rand(360, 580) * f, vy: U.rand(-24, 24), life: 0.28, size: 38 + k * 9, color: k === 1 ? '#ffffff' : '#b8c8dc', shape: 'slash', rot: (k - 1) * 0.16, glow: 0 });
        }
        this.fx.ring(p.cx + G.cw * 1.2 * f, p.cy, 62 + i * 9, 'rgba(220,230,255,.7)');
        this.audio.sfx('slash');
      });
    }
    if (!(p.violetPoisonT > 0)) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.15);   // 紫茶污染：无法回血
    p.shadows = Math.min(5, (p.shadows || 0) + 2);
    if (p.shadows >= 5 && !(p.chargeT > 0)) { p.shadows = 0; p.chargeT = 1.5; p.chargeShadows = 5; }
    this.fx.text(p.cx, p.cy - 62, '影流·千刃', '#dfe8ff', 20);
    this.fx.ring(p.cx, p.cy, 80, '#cfd8ee');
    this.shake(5);
  };

  // 普通斩击的月牙特效（旧 0.4 秒蓄力斩保留）
  function addSlashFx(battle, p, big) {
    const f = p.facing || 1;
    const n = big ? 4 : 2;
    for (let i = 0; i < n; i++) {
      battle.fx.spawn({
        x: p.cx + (34 + i * 18 + (big ? 22 : 0)) * f, y: p.cy + U.rand(-20, 12),
        vx: (big ? 420 : 300) * f, vy: 0, life: big ? 0.42 : 0.28,
        size: (big ? 64 : 40) + i * 8, color: i % 2 ? '#f2f5ff' : '#b8c8dc',
        shape: 'slash', rot: (i % 2 ? 0.16 : -0.12), glow: 0,
      });
    }
  }
  B.v13SlashFx = function (p, big) { return addSlashFx(this, p, big); };

  /* ================================ 战神稻：无限贯穿野猪王 ================================ */
  B.warriorTea = function (p) {
    if (!p || p.dead) return;
    const atk = p.def.atk, f = p.facing || 1;
    const rows = [p.row - 1, p.row, p.row + 1].filter(r => r >= 0 && r < G.rows);
    rows.forEach(row => {
      this.addBullet({
        x: p.cx + 26 * f, y: G.cy(row) - 22, vx: (atk.speed || 700) * 1.3 * f, vy: 0, row,
        dmg: atk.dmg * this.plantDamage(p), type: 'kingBoar', projType: 'kingBoar',
        pierce: 9999, ignoreInvuln: true, airOK: true, kingBoar: true, kingTea: true, teaKnock: true,
        life: 10, bulletScale: 1.5, ownerP: p, fromPlant: p, facing: f,
      });
    });
    this.fx.flash('#ffe08a', 0.25);
    this.shake(10);
    this.audio.sfx('boar');
    this.toast('万王奔腾！三行无限贯穿野猪王，非 Boss 一律击退出场', '#ffd166', 2.4);
  };

  /** 战神稻野猪王造成的伤害（独立于一切常规伤害减免/锁血/无敌/护盾/阶段免疫） */
  B.kingBoarDamage = function (z, dmg, opts) {
    if (!z || z.dead || dmg <= 0) return;
    opts = opts || {};
    if (z.charm) return;
    const from = opts.fromPlant;
    const fromType = from && from.type;
    const isBoss = z.zclass === 'miniBoss' || z.zclass === 'bigBoss';
    let final = dmg;
    if (z.type === 'boar_king' && fromType === 'rice_overlord') {
      // 霸稻的野猪王：对野猪王造成最大生命 10% 的真实伤害（无视减伤上限）
      final = z.maxHp * 0.10;
    } else if (isBoss) {
      // 对 Boss 的 500% 特攻真伤（无视锁血 / 减伤上限 / 阶段护盾）
      final = dmg * 5;
    }
    // 次数护盾：无视其免伤，直接碾碎一层
    if (z.hitShield > 0) z.hitShield = Math.max(0, z.hitShield - 1);
    // 蛋白护盾：直接碾碎
    if (z.proteinShield > 0) {
      z.proteinShield = 0;
      if (z.chargeT > 0) z.chargeShieldBroken = true;
      if (this.onProteinShieldBroken) this.onProteinShieldBroken(z);
    }
    if (z.reborning) { z.reborning = false; }
    z.hp -= final;
    z.hurtT = 0.12;
    this.fx.text(z.x + U.rand(-10, 10), z.y - 86, (isBoss ? '战神 · ' : '') + Math.round(final), '#ffd166', isBoss ? 22 : 17);
    this.afterZombieDamage && this.afterZombieDamage(z, final, opts);
    // 白蛋：被战神稻贯穿时强制提前自爆
    if (z.type === 'protein_egg' && fromType === 'warrior_rice') {
      if (z.chargeT <= 0 || !z.charging) { z.forceExplode = true; }
      if (this.onKingBoarHitEgg) this.onKingBoarHitEgg(z);
    }
    // 野猪王：战神稻可额外撞碎一颗王冠红宝石
    if (z.type === 'boar_king' && fromType === 'warrior_rice' && z.hp > 0 && this.boarKingBreakGem) {
      this.boarKingBreakGem(z, 'warrior');
    }
    // 冰红茶强化的野猪王：非 Boss 一律击退出场
    if (opts.teaKnock && !isBoss && !z.dead) {
      this.fx.text(z.x, z.y - 60, '击退出场！', '#ffd166', 16);
      this.removeZombie(z, true);
      return;
    }
    if (z.hp <= 0) {
      // V1.3：战神稻贯穿白蛋时，碾碎护盾并当场引爆其体内（即使这一击是致死伤害）
      if (z.type === 'protein_egg' && fromType === 'warrior_rice' && this.proteinEggExplode) {
        z.dead = false; z.hp = 0;
        this.proteinEggExplode(z);
        return;
      }
      if (this.onZombieZeroHp && this.onZombieZeroHp(z, opts)) return;
      this.killZombie(z);
    }
  };

  /* ================================ 白蛋蛋白护盾吸收 ================================ */
  const prevDZ = B.damageZombie;
  B.damageZombie = function (z, dmg, opts) {
    if (!z || z.dead || dmg <= 0) return;
    opts = opts || {};
    if (opts.kingBoar) { return this.kingBoarDamage(z, dmg, opts); }
    if (z.charm) return;
    // 白蛋·蛋白护膜
    if (z.proteinShield > 0 && !opts.ignoreShield) {
      const a = Math.min(z.proteinShield, dmg);
      z.proteinShield -= a; dmg -= a;
      z.shieldBlockTimer = 0.25;
      this.fx.spark(z.x + U.rand(-12, 12), z.y - 50, '#fff4f8');
      if (z.proteinShield <= 0) {
        z.proteinShield = 0;
        if (z.chargeT > 0) z.chargeShieldBroken = true;
        this.fx.ring(z.x, z.y - 44, 52, '#ffffff');
        this.fx.text(z.x, z.y - 84, '蛋白护盾破碎！', '#ffffff', 17);
        if (this.onProteinShieldBroken) this.onProteinShieldBroken(z);
      }
      if (dmg <= 0) return;
    }
    // 白蛋嘲讽期间减伤 30%
    if (z.tauntT > 0 && z.tauntReduce) dmg *= 0.7;
    return prevDZ.call(this, z, dmg, opts);
  };

  // 治疗白蛋时额外获得 20% 护盾值
  const prevHeal = B.healZombie;
  B.healZombie = function (z, heal) {
    if (z && !z.dead && z.type === 'protein_egg' && heal > 0) {
      z.proteinShield = Math.min(z.maxHp * 0.6, (z.proteinShield || 0) + z.maxHp * 0.2);
    }
    return prevHeal.call(this, z, heal);
  };

  /* ================================ 植物被击退 / 移出屏幕 ================================ */
  /** 将一个主植物向左击退若干格（会连带其底座/护盾；被击出左边界则阵亡） */
  B.knockbackMainPlant = function (p, steps, killOffscreen, visited) {
    if (!p || p.dead) return false;
    steps = steps || 1;
    visited = visited || new Set();
    if (visited.has(p)) return false;
    visited.add(p);
    let nc = p.col - steps;
    if (nc < 0) {
      if (killOffscreen === false) nc = 0;
      else {
        const b = this.baseAt(p.col, p.row);
        const sh = p.shieldRef;
        if (sh) sh.dead = true;
        if (b) this.removePlant(b, true);
        this.fx.text(G.x - 10, p.cy - 30, '击飞出界！', '#ff9b6b', 18);
        this.killPlant(p, false, true);
        return true;
      }
    }
    // 目标格已有主植物：先把对方击退（连锁）
    const occ = this.plants.find(q => !q.dead && q.layer === 'main' && q.row === p.row && q.col === nc && q !== p);
    if (occ) {
      const moved = this.knockbackMainPlant(occ, steps, killOffscreen, visited);
      if (!moved) return false;
    }
    const oldCol = p.col;
    const base = this.baseAt(oldCol, p.row);
    const shield = p.shieldRef;
    p.col = nc; p.cx = G.cx(nc); p.x = p.cx;
    if (base) { base.col = nc; base.cx = p.cx; base.x = p.cx; }
    if (shield && !shield.host) { shield.col = nc; shield.cx = p.cx; shield.x = p.cx; }
    return true;
  };
  /** 全场水稻震退 steps 格（宝石碎裂 / Boss 大招）；所有层一起整体左移，出界阵亡 */
  B.knockbackAllPlants = function (steps, killOffscreen) {
    steps = steps || 1;
    const all = this.plants.filter(p => !p.dead);
    all.forEach(p => {
      p.col -= steps;
      if (p.col < 0) {
        if (p.layer === 'main' && killOffscreen !== false) {
          if (p.shieldRef) p.shieldRef.dead = true;
          this.killPlant(p, false, true);
        } else {
          p.dead = true; p.hp = 0;
        }
      } else {
        p.cx = G.cx(p.col); p.x = p.cx;
      }
    });
    this.plants = this.plants.filter(p => !p.dead);
    this.fx.flash('#ffe08a', 0.2);
    this.shake(8);
  };
  /** 局部（若干行、若干列）水稻向左击退 steps 格 */
  B.knockbackPlantsInBox = function (rowA, rowB, colA, colB, steps) {
    const list = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row >= rowA && p.row <= rowB && p.col >= colA && p.col <= colB);
    list.sort((a, b) => a.col - b.col);
    const visited = new Set();
    list.forEach(p => { if (!p.dead && !visited.has(p)) this.knockbackMainPlant(p, steps || 1, true, visited); });
  };
})(window.SG);
