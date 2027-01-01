/* =========================================================================
 * 神农大战绿豆 · V1.3.0 新 Boss / 新精英 AI + 击败奖励
 * 白蛋 · 健肌蛋白 / 紫黑蛋 · 紫茄伯爵 / 野猪王（肌肉金冠）
 * 在 v13_core.js 之后加载
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, U = SG.U, G = SG.GRID, Z = SG.ZOMBIES;

  const rowsAround = r => [r - 1, r, r + 1].filter(x => x >= 0 && x < G.rows);
  const alive = z => z && !z.dead;

  /* ================================ 生成初始化 ================================ */
  const prevSpawn = B.spawnZombie;
  B.spawnZombie = function (type, row, opts) {
    opts = opts || {};
    const z = prevSpawn.call(this, type, row, opts);
    if (!z) return z;
    const def = Z[type] || {};
    if (def.hitShield && !z.hitShield) z.hitShield = def.hitShield;
    if (type === 'protein_egg') {
      z.proteinShield = 0; z.proteinMax = z.maxHp * 0.15; z.shieldCd = 12;
      z.rage = 0; z.hardT = 0; z.tauntT = 0; z.tauntCd = 8; z.tauntReduce = false;
      z.splitDone = false; z.charging = false; z.chargeT = 0; z.chargeShieldBroken = false;
      z.chargeTarget = null; z.forceExplode = false; z.pushCd = 0; z.chargeInterrupted = false;
    } else if (type === 'violet_egg') {
      z.purpleCloak = 3; z.hideCd = 0; z.untargetableT = 0; z.shadowCd = 10; z.curseCd = 12;
      z.berserkT = 0; z.swapped = false; z.landT = 0; z.stolenSun = 0; z.shadowT = 0;
    } else if (type === 'boar_king') {
      this.initBoarKing(z);
    } else if (type === 'crown_guard') {
      z.tauntT = 0; z.tauntCd = 8; z.tauntReduce = false;
    } else if (type === 'boar_piglet') {
      z.chargeT = 0; z.eggCharge = 0; z.charging = false;
    } else if (type === 'violet_decoy') {
      z.decoyT = 12;
    }
    return z;
  };

  B.initBoarKing = function (z) {
    z.phase = 1; z.gems = 3;
    z.boarSecStamp = null; z.boarDps = 0; z.rage = 0;
    z.hardT = 0; z.hardPantT = 0;
    z.showT = 0; z.showPantT = 0; z.showCd = 25; z.pantTeaCount = 0;
    z.fangCd = 6; z.pigletCd = 4; z.stepCd = 4;
    z.rollCd = 14; z.rollPhase = null; z.rollT = 2; z.rolling = false;
    z.altarEatCd = 2.5; z.altarEatStacks = 0; z.rottenCd = 10;
    z.fangWaveCd = 8; z.cartWaveCd = 15; z.stepCd = 4;
    z.guardCd = 18; z.devourT = 0; z.devourRowCd = 0;
    z.plantDeaths = 0; z.p1Carts = [false, false, false, false];
    z.scaleMul = 1; z.stopX = G.right - G.cw * 1.1; z.arrived = false;
    z.spawnT = this.t; z.cartHealCd = 0; z.noPlantT = 0; z.shardCd = 4;
    this.boarBoss = z;
  };

  /* ================================ 特殊 AI 分派 ================================ */
  const prevSpecial = B.updateSpecialZombie;
  B.updateSpecialZombie = function (z, dt, speed) {
    switch (z.def.special) {
      case 'protein_egg': this.proteinEggAI(z, dt); return;
      case 'violet_egg': this.violetEggAI(z, dt, speed); return;
      case 'boss_boar': this.boarKingAI(z, dt, speed); return;
      case 'boarPiglet': this.boarPigletAI(z, dt, speed); return;
      case 'crownGuard': this.crownGuardAI(z, dt, speed); return;
      case 'proteinMini': this.proteinMiniAI(z, dt, speed); return;
      case 'rageCart': this.rageCartAI(z, dt, speed); return;
      case 'violetDecoy': this.violetDecoyAI(z, dt); return;
      default: return prevSpecial.call(this, z, dt, speed);
    }
  };

  /* ================================ 白蛋 · 健肌蛋白 ================================ */
  B.proteinEggAI = function (z, dt) {
    z.untargetableT = 0;
    z.tauntCd = Math.max(0, (z.tauntCd || 0) - dt);
    z.shieldCd = Math.max(0, (z.shieldCd == null ? 12 : z.shieldCd) - dt);
    z.pushCd = Math.max(0, (z.pushCd || 0) - dt);
    if (z.hardT > 0) z.hardT = Math.max(0, z.hardT - dt);
    if (z.tauntT > 0) {
      z.tauntT = Math.max(0, z.tauntT - dt);
      if (z.tauntT > 0) {
        z.hp = Math.min(z.maxHp, z.hp + z.maxHp * 0.01 * dt);
      } else {
        z.tauntReduce = false;
        // 高蛋白补给：嘲讽缓慢回复结束时结算一次治疗，并额外获得 20% 最大生命护盾
        if (!z.dead && this.healZombie) this.healZombie(z, z.maxHp * 0.02);
      }
    }
    // 强制自爆 / 蓄力被打断：即使处于眩晕也要先结算
    if (z.forceExplode) { z.forceExplode = false; z.charging = true; z.chargeT = 0.01; z.chargeShieldBroken = false; }
    if (z.chargeInterrupted) {
      z.chargeInterrupted = false; z.charging = false; z.chargeT = 0; z.chargeTarget = null; z.chargeShieldBroken = false;
      if (z.proteinShield <= 0) z.stun = Math.max(z.stun || 0, 5);
      this.fx.text(z.x, z.y - 90, '蓄力被打断！', '#ffd166', 18);
    }
    if (z.stun > 0) return;
    // 每 12 秒生成 15% 最大生命值的蛋白护盾
    if (z.shieldCd <= 0) {
      z.shieldCd = 12;
      if (z.proteinShield <= 0) {
        z.proteinShield = z.proteinMax || z.maxHp * 0.15;
        this.fx.ring(z.x, z.y - 44, 56, '#fff4f8');
        this.fx.text(z.x, z.y - 86, '蛋白护膜！', '#ffffff', 16);
        this.audio.sfx('magic');
      }
    }
    // 每 8 秒嘲讽 2 秒
    if (z.tauntCd <= 0 && !z.charging && z.tauntT <= 0) {
      z.tauntCd = 8; z.tauntT = 2; z.tauntReduce = true;
      this.fx.ring(z.x, z.y - 50, 150, '#ffe0ec');
      this.fx.text(z.x, z.y - 110, '叉腰大笑 · 嘲讽！', '#ff9ecb', 18);
      this.toast('白蛋叉腰大笑：附近三行水稻被强制吸引！', '#ff9ecb', 1.8);
      this.audio.sfx('laugh');
    }
    const target = this.proteinEggTarget(z);
    if (z.charging) {
      z.chargeT -= dt;
      if (Math.random() < dt * 8) this.fx.spark(z.x + U.rand(-18, 18), z.y - 50, '#fff');
      if (z.chargeT <= 0) this.proteinEggExplode(z);
      return;
    }
    if (target && z.x - target.cx <= G.cw * 1.25) {
      z.charging = true; z.chargeT = 3; z.chargeTarget = target;
      z.chargeShieldBroken = false; z.chargeInterrupted = false;
      this.fx.text(z.x, z.y - 86, '蓄力 3 秒！', '#ffe08a', 18);
      return;
    }
    if (z.tauntT > 0) return; // 嘲讽时停下摆姿势
    z.walkPhase += dt * 2.4;
    z.x -= z.speed * dt * (z.hardT > 0 ? 1.5 : 1) * (this.sun > 300 ? 0.8 : 1);
    // 硬汉模式：顶退前方接触的水稻一格
    if (z.hardT > 0 && z.pushCd <= 0) {
      const near = this.plants.find(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx <= G.cw * 1.2);
      if (near) {
        z.pushCd = 1.4;
        this.fx.text(near.cx, near.cy - 50, '顶退！', '#ffb0a0', 16);
        this.knockbackMainPlant(near, 1, true);
      }
    }
  };
  B.proteinEggTarget = function (z) {
    let best = null;
    for (const p of this.plants) {
      if (p.dead || p.layer === 'base' || p.row !== z.row) continue;
      if (p.cx < z.x && z.x - p.cx <= G.cw * 3.6) { if (!best || p.cx > best.cx) best = p; }
    }
    return best;
  };
  B.proteinEggExplode = function (z) {
    const small = !!z.chargeShieldBroken;
    const c = z.chargeTarget && !z.chargeTarget.dead ? z.chargeTarget : null;
    const cx = c ? c.cx : z.x - G.cw * 0.6, cy = c ? c.cy : z.y, row = c ? c.row : z.row;
    const col = c ? c.col : Math.max(0, Math.floor((z.x - G.x) / G.cw));
    z.charging = false; z.chargeT = 0;
    this.fx.explode(cx, cy, small ? 70 : 120, '#fff2f6');
    this.fx.flash('#fff2f6', small ? .2 : .4);
    this.shake(small ? 6 : 11); this.audio.sfx('boom');
    const hit = this.plants.filter(p => !p.dead && p.layer !== 'base' && Math.abs(p.row - row) <= (small ? 0 : 1) && (small ? p === c : Math.abs(p.col - col) <= 1));
    hit.forEach(p => {
      if (small && p !== c) return;
      if (p.teaDRT > 0) {
        this.fx.text(p.cx, p.cy - 56, '冰红茶 · 无伤硬抗！', '#8fe3ff', 16);
        return;
      }
      p.teaBlockedT = Math.max(p.teaBlockedT || 0, 10);
      this.damagePlant(p, 420 + p.maxHp * 0.30, { source: 'proteinEgg', silent: false });
    });
    this.fx.text(cx, cy - 80, small ? '蛋白爆炸（1×1）' : '蛋白大爆炸（3×3）', '#ff9ecb', 20);
    const zRef = z;
    zRef.dead = false;
    zRef.hp = 0;
    this.killZombie(zRef);
  };

  /* ================================ 紫黑蛋 · 紫茄伯爵 ================================ */
  B.violetEggAI = function (z, dt, speed) {
    z.hideCd = Math.max(0, (z.hideCd || 0) - dt);
    z.untargetableT = Math.max(0, (z.untargetableT || 0) - dt);
    z.landT = Math.max(0, (z.landT || 0) - dt);
    z.berserkT = Math.max(0, (z.berserkT || 0) - dt);
    z.shadowCd = Math.max(0, (z.shadowCd == null ? 10 : z.shadowCd) - dt * (z.berserkT > 0 ? 1.3 : 1));
    z.curseCd = Math.max(0, (z.curseCd == null ? 12 : z.curseCd) - dt * (z.berserkT > 0 ? 1.3 : 1));
    if (!z.air && z.landT <= 0) {
      z.air = true;
      this.fx.text(z.x, z.y - 86, '重新浮空', '#c9a0ff', 14);
    }
    if (z.stun > 0) return;
    // 暗影突袭：不可锁定 1.5 秒 → 随机三路暗影剑气
    if (z.shadowT > 0) {
      z.shadowT -= dt;
      if (z.shadowT <= 0) {
        const rows = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 3);
        rows.forEach(row => this.addBullet({
          x: z.x - 24, y: G.cy(row) - 22, vx: -600, vy: 0, row, dmg: z.dmg * 1.15,
          type: 'shadowSword', projType: 'shadowSword', sword: true, fromZombie: true,
          slow: 1, slowDur: 2.2, ownerP: null,
        }));
        this.fx.flash('#6a3a9a', .2); this.audio.sfx('magic');
      }
    } else if (z.shadowCd <= 0) {
      z.shadowCd = 10; z.shadowT = 1.5; z.untargetableT = Math.max(z.untargetableT || 0, 1.5);
      this.fx.ring(z.x, z.y - 44, 60, '#7a4ab0');
      this.fx.text(z.x, z.y - 90, '蝙蝠披风 · 暗影突袭', '#c9a0ff', 16);
      this.audio.sfx('whistle');
    }
    // 礼帽诅咒 · 紫茶污染
    if (z.curseCd <= 0) {
      z.curseCd = 12;
      const mains = this.plants.filter(p => !p.dead && p.layer === 'main');
      const picks = mains.sort(() => Math.random() - .5).slice(0, 3);
      picks.forEach(p => {
        p.violetPoisonT = 8;
        this.fx.ring(p.cx, p.cy, 40, '#b680ff');
        this.fx.text(p.cx, p.cy - 48, '紫茶污染 8s', '#c9a0ff', 15);
      });
      if (picks.length) { this.toast('紫黑蛋倾倒紫茶：' + picks.length + ' 棵水稻攻速 -25%、禁用冰红茶与回血！', '#c9a0ff', 2); this.audio.sfx('magic'); }
    }
    // 残血换位
    if (!z.swapped && z.hp <= z.maxHp * 0.30) {
      const others = this.zombies.filter(o => o !== z && !o.dead && !o.charm && o.zclass === 'normal' && o.type !== 'violet_decoy');
      if (others.length) {
        const o = U.pick(others);
        const oldRow = z.row, oldX = z.x;
        z.row = o.row; z.x = o.x; z.y = this.zombieY(z);
        o.row = oldRow; o.x = oldX; o.y = this.zombieY(o);
        z.hitShield = Math.max(z.hitShield || 0, 2);
        z.swapped = true; z.untargetableT = 0.5;
        this.fx.ring(z.x, z.y - 44, 60, '#c9a0ff'); this.fx.text(z.x, z.y - 86, '狡诈换位！', '#c9a0ff', 18);
        this.toast('紫黑蛋与普通绿豆交换了位置，并获得 2 次攻击护盾！', '#c9a0ff', 2);
      }
    }
    // 贪婪门牙：优先啃食附近的烤鸡祭坛 / 大烤鸡
    const target = this.violetEggTarget(z);
    if (target) {
      z.target = target;
      if (z.x <= target.cx + 46) {
        z.state = 'eat'; z.eatT += dt * (z.berserkT > 0 ? 1.3 : 1);
        if (z.eatT >= (z.def.eatInterval || 1)) {
          z.eatT = 0;
          this.damagePlant(target, z.dmg, { source: 'zombie', attacker: z });
          this.fx.hit(target.cx + 8, target.cy, '#c0392b'); this.audio.sfx('splat');
        }
        return;
      }
    }
    z.state = 'walk';
    z.walkPhase += dt * 3;
    z.x -= this.zombieSpeed(z) * dt;
  };
  B.violetEggTarget = function (z) {
    // 先找附近的祭坛/大烤鸡（优先）
    let special = null;
    for (const p of this.plants) {
      if (p.dead || p.layer === 'base' || p.row !== z.row) continue;
      if (p.type !== 'rice_altar' && p.type !== 'wangda_chicken') continue;
      if (p.cx < z.x && z.x - p.cx <= G.cw * 2.2) { if (!special || p.cx > special.cx) special = p; }
    }
    if (special) return special;
    return this.findTargetPlant(z);
  };
  B.onZombieCharmed = function (z) {
    if (z.type === 'protein_egg') {
      z.rage = 0; z.stun = Math.max(z.stun || 0, 3);
      this.fx.ring(z.x, z.y - 46, 50, '#ff9ecb');
      this.fx.text(z.x, z.y - 88, '怒气净化 · 眩晕3s', '#ff9ecb', 16);
    }
  };
  B.onZombiePurified = function (z) {
    if (z.type === 'protein_egg') {
      z.rage = 0; z.stun = Math.max(z.stun || 0, 3);
      this.fx.ring(z.x, z.y - 46, 50, '#ffd166');
      this.fx.text(z.x, z.y - 88, '感化 · 怒气净化 眩晕3s', '#ffd166', 16);
    }
  };

  /* ================================ 野猪王 ================================ */
  B.boarBeforeHit = function (z, dmg, opts) {
    opts = opts || {};
    // 小推车伤害 → 吸收回血（每辆 5%，0.8s 内置冷却避免同一辆车多帧回血）
    if (opts.boar && !opts.fromPlant) {
      if ((z.cartHealCd || 0) <= 0) {
        z.cartHealCd = 0.9;
        this.healZombie(z, z.maxHp * 0.05);
        this.fx.text(z.x, z.y - 130, '吸收小推车 +5%', '#c9ff9a', 18);
        this.fx.ring(z.x, z.y - 60, 70, '#c9ff9a');
      }
      return false;
    }
    let d = dmg;
    const broken = 3 - (z.gems || 0);
    if (broken > 0) d *= (1 - 0.10 * broken);          // 每碎一颗宝石永久 10% 减伤
    if (z.phase >= 2) {
      if (this.sun < 150) d *= 0.85;                   // 烤鸡太少：15% 减伤
    }
    if (z.hardPantT > 0) d *= 1.5;                     // 肌肉充血的喘气：承伤 +50%
    // 普通稻粒（小体型远程子弹）减免 30%
    if (opts.fromPlant && (opts.bulletType === 'grain') && !opts.kingBoar) d *= 0.7;
    // 前两阶段每秒最多受 4% 最大生命；第三阶段失去上限
    if (z.phase < 3) {
      if (z.boarSecStamp == null || this.t - z.boarSecStamp >= 1) { z.boarSecStamp = this.t; z.boarDps = 0; }
      const cap = z.maxHp * 0.04;
      const allow = cap - z.boarDps;
      if (allow <= 0) return false;
      d = Math.min(d, allow);
      z.boarDps += d;
    }
    return d;
  };
  B.boarUpdateScale = function (z) {
    z.scaleMul = Math.pow(1.05, z.altarEatStacks || 0) * (z.hardT > 0 ? 1.5 : 1);
  };
  B.boarKingBreakGem = function (z, cause) {
    if (!z || z.dead || (z.gems || 0) <= 0) return false;
    z.gems--;
    this.fx.flash('#ffe08a', .35);
    this.fx.explode(z.x, z.y - 120, 80, '#ffd166');
    this.fx.text(z.x, z.y - 170, '红宝石碎裂！（剩 ' + z.gems + '）', '#ffd166', 24);
    this.shake(14); this.audio.sfx('smash');
    this.knockbackAllPlants(1, true);
    this.boarUpdateScale(z);
    if (z.phase === 1 && z.gems <= 2) this.boarKingEnterPhase(z, 2);
    if ((z.gems <= 0 || z.hp <= z.maxHp * 0.30) && z.phase < 3) this.boarKingEnterPhase(z, 3);
    return true;
  };
  B.boarKingEnterPhase = function (z, n) {
    if (!z || z.dead || n <= z.phase) return;
    z.phase = n;
    if (n === 2) {
      this.announceWave('野猪王 · 第二阶段 · 粉颊狂暴', true);
      this.toast('野猪王愤怒咆哮：翻滚肉弹、吞噬祭坛、腐败烤鸡！', '#ffb03a', 2.8);
      z.rollCd = Math.min(z.rollCd, 5); z.rottenCd = Math.min(z.rottenCd, 5);
    } else if (n === 3) {
      this.announceWave('野猪王 · 第三阶段 · 万猪奔腾', true);
      this.toast('野猪王彻底狂暴：金冠粉碎，减伤上限失效；王冠碎片、三行獠牙冲击波、万猪奔腾！', '#ff9b6b', 3.2);
      z.stepCd = Math.min(z.stepCd, 2); z.fangWaveCd = 3; z.cartWaveCd = 5; z.guardCd = 8;
    }
    this.shake(16); this.flash(n === 2 ? '#ffb03a' : '#ff6a4a', .3); this.audio.sfx('bossRoar');
  };
  B.boarKingCheckGems = function (z) {
    if (!z || z.dead || z.hp <= 0) return;
    let guard = 0;
    while (z.gems > 0 && guard++ < 4 && z.hp > 0) {
      const th = z.gems === 3 ? 0.75 : z.gems === 2 ? 0.50 : 0.25;
      if (z.hp <= z.maxHp * th) this.boarKingBreakGem(z, 'hp'); else break;
    }
    if (z.gems > 0 && z.hp > 0 && z.hp <= z.maxHp * 0.30) {
      let g2 = 0; while (z.gems > 0 && g2++ < 4) this.boarKingBreakGem(z, 'lowhp');
      if (z.phase < 3) this.boarKingEnterPhase(z, 3);
    }
    // 每损失 20% 最大生命 → 2 辆狂暴小推车（整场阈值只触发一次）
    if (!z.p1Carts) z.p1Carts = [false, false, false, false];
    [0.80, 0.60, 0.40, 0.20].forEach((th, i) => {
      if (!z.p1Carts[i] && z.hp <= z.maxHp * th) {
        z.p1Carts[i] = true;
        for (let k = 0; k < 2; k++) this.spawnZombie('rage_cart', U.randInt(0, G.rows - 1), { x: SG.W + U.rand(20, 120) });
        this.fx.text(z.x, z.y - 150, '狂暴小推车 ×2！', '#ff9b6b', 18);
        this.audio.sfx('boar');
      }
    });
  };
  B.spawnBoarKingProc = function (row) {
    if (this.zombies.some(z => z.type === 'boar_king' && !z.dead)) {
      this.toast('野猪王已经在场上了！', '#ffb03a', 1.8);
      return null;
    }
    const z = this.spawnZombie('boar_king', row == null ? 2 : row, { rawHp: true });
    if (z) {
      this.announceWave('野 猪 王 倒 戈 入 场', true);
      this.toast('野猪王被 999 只烤鸡引来了！', '#ffb03a', 3);
      this.shake(18); this.audio.sfx('bossRoar');
    }
    return z;
  };
  B.boarFangRam = function (z) {
    const rows = rowsAround(z.row);
    const wide = z.hardT > 0 ? 3.2 : 2.2;
    const list = this.plants.filter(p => !p.dead && p.layer !== 'base' && rows.includes(p.row) && p.cx < z.x && z.x - p.cx <= G.cw * wide);
    list.forEach(p => {
      const teaGuard = (p.teaDRT || 0) > 0;
      this.damagePlant(p, z.dmg * 3, { source: 'boarFang', attacker: z });
      if (!p.dead) {
        if (teaGuard) this.fx.text(p.cx, p.cy - 50, '冰红茶抗住击退', '#8fe3ff', 15);
        else this.knockbackMainPlant(p, 1, true);
      }
      this.fx.explode(p.cx, p.cy, 46, '#ffb03a');
    });
    this.fx.ring(z.x - G.cw * 1.2, z.y - 10, 90, '#ffb03a');
    this.fx.text(z.x - G.cw * 1.5, z.y - 110, '獠牙顶撞！', '#ffb03a', 22);
    this.shake(9); this.audio.sfx('horn');
  };
  B.boarShockwave = function (z) {
    const rows = rowsAround(z.row);
    rows.forEach(row => {
      // 清除沿途玩家种子子弹
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        if (b.fromZombie || b.kingBoar) continue;
        if (b.row === row && b.x < z.x && z.x - b.x <= G.cw * 4.5) this.bullets.splice(i, 1);
      }
      this.fx.spawn({ x: z.x - 40, y: G.cy(row) - 22, vx: -650, vy: 0, life: .5, size: 64, color: '#ffb03a', shape: 'slash', rot: Math.PI, glow: 1 });
      const list = this.plants.filter(p => !p.dead && p.layer !== 'base' && p.row === row && p.cx < z.x && z.x - p.cx <= G.cw * 4.2);
      list.forEach(p => this.damagePlant(p, z.dmg * 2.2, { source: 'boarFangWave', attacker: z }));
      this.fx.spawn({ x: z.x - 300, y: G.cy(row) - 22, vx: -350, vy: 0, life: .42, size: 46, color: '#ffe08a', shape: 'slash', rot: Math.PI, glow: 1 });
    });
    this.toast('野猪王：三行獠牙冲击波！', '#ffb03a', 1.6);
    this.shake(8); this.audio.sfx('boom');
  };
  B.boarCrownShards = function (z) {
    const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - .5).slice(0, 3);
    cols.forEach(col => {
      const p = this.plants.find(q => !q.dead && q.layer === 'main' && q.col === col && Math.abs(q.row - z.row) <= 1) || this.plants.find(q => !q.dead && q.layer === 'main' && q.col === col);
      if (p) {
        this.damagePlant(p, z.dmg * 3, { source: 'crownShard', attacker: z });
        if (!p.dead) p.stun = Math.max(p.stun || 0, 2);
        this.fx.explode(p.cx, p.cy, 48, '#ffd166');
        this.fx.text(p.cx, p.cy - 50, '王冠碎片 · 眩晕2s', '#ffd166', 16);
      }
      this.fx.ring(G.cx(col), z.y - 30, 52, '#ffd166');
    });
    this.shake(7); this.audio.sfx('slash');
  };
  B.boarKingAI = function (z, dt, speed) {
    z.cartHealCd = Math.max(0, (z.cartHealCd || 0) - dt);
    z.untargetableT = 0;
    // V1.3：野猪王对减速效果有抗性：普通减速为移速 x0.45，它只承受一半（x0.725）
    const slowF = (z.slow > 0 ? 0.725 : 1);
    // 怒气 / 健美展示计时
    if (z.hardT > 0) {
      z.hardT -= dt;
      if (z.hardT <= 0) {
        z.hardT = 0; z.hardPantT = 5; this.boarUpdateScale(z);
        this.fx.text(z.x, z.y - 160, '肌肉充血结束 · 喘气 5s（承伤 +50%）', '#ffd166', 18);
      }
    } else if (z.hardPantT > 0) z.hardPantT = Math.max(0, z.hardPantT - dt);
    if (z.showT > 0) {
      z.showT -= dt;
      if (z.showT <= 0) {
        z.showT = 0; z.showPantT = 10; z.pantTeaCount = 0;
        this.fx.text(z.x, z.y - 160, '健美展示结束 · 喘气 10s', '#8fe3ff', 18);
      }
    } else if (z.showPantT > 0) {
      z.showPantT -= dt;
      if (z.showPantT <= 0) { z.showPantT = 0; z.showCd = 0; }
    } else {
      z.showCd -= dt;
      if (z.showCd <= 0) {
        z.showT = 15;
        this.fx.ring(z.x, z.y - 100, 160, '#ffd166');
        this.fx.text(z.x, z.y - 170, '健美咆哮！全场水稻攻速 -20%', '#ffd166', 20);
        this.toast('野猪王摆出肌肉姿势：全场水稻攻速 -20%，攻击有 25% 被反震！', '#ffd166', 2.2);
        this.audio.sfx('bossRoar'); this.shake(8);
      }
    }
    if (z.stun > 0) return;
    // 入场
    if (!z.arrived) {
      z.x -= Math.max(speed || 0, 95) * slowF * dt;
      z.walkPhase += dt * 2;
      if (z.x <= z.stopX) { z.x = z.stopX; z.arrived = true; this.toast('野猪王踏上赛场，大地在颤抖！', '#ffb03a', 2.2); }
      return;
    }
    // 翻滚肉弹（第二阶段起）
    if (z.rollPhase) {
      if (z.rollPhase === 'charge') {
        z.rollT -= dt;
        if (z.rollT <= 0) { z.rollPhase = 'left'; z.x = z.stopX; this.toast('野猪王化作肉球冲来了！', '#ffb03a', 1.8); this.audio.sfx('boar'); }
        return;
      }
      const spd = 360 * (this.sun > 400 ? 1.25 : 1) * slowF;
      z.x += (z.rollPhase === 'left' ? -1 : 1) * spd * dt;
      if (Math.random() < dt * 10) this.fx.dust(z.x, z.y + 20, 'rgba(180,150,110,.55)');
      const mains = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row === z.row && Math.abs(p.cx - z.x) < G.cw * 0.8);
      mains.forEach(p => {
        if (p._boarRollT && this.t - p._boarRollT < 0.45) return;
        p._boarRollT = this.t;
        this.damagePlant(p, z.dmg * 4, { source: 'boarRoll', attacker: z });
        this.fx.explode(p.cx, p.cy, 50, '#ffb03a');
      });
      if (z.rollPhase === 'left' && z.x < G.x - 10) { z.rollPhase = 'right'; this.shake(8); this.audio.sfx('smash'); }
      if (z.rollPhase === 'right' && z.x >= z.stopX) { z.x = z.stopX; z.rollPhase = null; z.rolling = false; z.rollCd = 14; this.shake(8); }
      return;
    }
    // 健美展示 / 喘息休息：停止移动和普通攻击
    if (z.showT > 0 || z.showPantT > 0 || z.hardPantT > 0) return;
    // 没有水稻超过 7.5 秒判负
    const mains = this.plants.filter(p => !p.dead && p.layer === 'main');
    if (!mains.length) {
      z.noPlantT += dt;
      if (z.noPlantT > 7.5 && this.state === 'playing') { this.toast('野猪王：田里没有水稻了，判负！', '#ff9b6b', 2.4); this.lose(); }
    } else z.noPlantT = 0;
    const cdMul = 1 + 0.15 * (3 - (z.gems || 0)); // 每碎一颗宝石攻速 +15%
    const cdt = dt * cdMul;
    // 第三阶段：优先吞食霸稻
    let busyDevour = false;
    if (z.phase >= 3) {
      const ov = this.plants.find(p => !p.dead && p.layer === 'main' && p.type === 'rice_overlord');
      if (ov) {
        busyDevour = true;
        if (z.row !== ov.row) {
          z.devourRowCd -= dt;
          if (z.devourRowCd <= 0) { z.row += (ov.row > z.row ? 1 : -1); z.y = this.zombieY(z); z.devourRowCd = 0.8; }
        } else {
          const dist = z.x - ov.cx;
          if (dist > G.cw * 1.6) { z.x = Math.max(z.stopX - G.cw * 2, z.x - 30 * slowF * dt); z.devourT = 0; }
          else {
            z.devourT += dt;
            if (z.devourT >= 2) {
              z.devourT = 0; ov._eatenByBoar = true;
              this.removePlant(ov, true);
              z.hp = Math.min(z.maxHp, z.hp + z.maxHp * 0.30);
              z.x = z.stopX;
              this.fx.text(z.x, z.y - 150, '吞食霸稻！回复 30% 最大生命', '#c9ff9a', 22);
              this.toast('野猪王吞掉了霸稻！', '#ff9b6b', 2.2);
              this.audio.sfx('smash'); this.shake(12);
            }
          }
        }
      }
    }
    if (z.phase === 1 || z.phase === 3) {
      // 每 4 秒换行 + 猪崽 / 王冠碎片
      z.stepCd -= cdt;
      if (z.stepCd <= 0) {
        z.stepCd = 4;
        const dir = Math.random() < .5 ? -1 : 1;
        let nr = z.row + dir;
        if (nr < 1) nr = z.row + 1; else if (nr > G.rows - 2) nr = z.row - 1;
        z.row = nr; z.y = this.zombieY(z);
        if (z.phase === 1) {
          for (let k = 0; k < 3; k++) this.spawnZombie('boar_piglet', U.randInt(0, G.rows - 1), { x: z.x + U.rand(-30, 40) });
          this.fx.text(z.x, z.y - 140, '小猪崽冲撞 ×3', '#ffb03a', 17);
        } else {
          this.boarCrownShards(z);
          this.fx.text(z.x, z.y - 140, '黄金王冠碎片！', '#ffd166', 18);
        }
      }
    }
    if (z.phase === 1 || z.phase === 2) {
      // 獠牙顶撞：6 秒（第二阶段稍慢）
      z.fangCd -= cdt;
      if (z.fangCd <= 0) { z.fangCd = z.phase === 1 ? 6 : 8; this.boarFangRam(z); }
    }
    if (z.phase === 2) {
      z.rollCd -= cdt;
      if (z.rollCd <= 0 && !busyDevour) {
        z.rollCd = 14; z.rollPhase = 'charge'; z.rollT = 2;
        this.fx.flash('#ffb03a', .2);
        this.fx.text(z.x, z.y - 150, '翻滚肉弹 · 蓄力 2s', '#ffb03a', 20);
        this.audio.sfx('horn');
        return;
      }
      // 每 10 秒随机 3 格投放腐败烤鸡
      z.rottenCd -= cdt;
      if (z.rottenCd <= 0) {
        z.rottenCd = 10;
        for (let k = 0; k < 3; k++) {
          const col = U.randInt(0, G.cols - 1), row = U.randInt(0, G.rows - 1);
          const victims = this.plants.filter(p => !p.dead && p.layer === 'main' && p.col === col && p.row === row);
          victims.forEach(p => { p.rottenT = 5; });
          this.fx.spawn({ x: G.cx(col), y: G.cy(row) - 22, vx: 0, vy: 0, life: 5, size: 16, color: '#b680ff', shape: 'chicken', glow: 1, drag: .999 });
          this.fx.ring(G.cx(col), G.cy(row) - 22, 36, '#b680ff');
        }
        this.fx.text(z.x, z.y - 150, '腐败烤鸡 ×3 · 吸引水稻注意力', '#c9a0ff', 17);
      }
    }
    if (z.phase >= 2) {
      // 吞噬烤鸡祭坛：每 2.5 秒一个，回 10% 最大生命，体型 / 攻击 +5%（上限 10 层）
      z.altarEatCd -= cdt;
      if (z.altarEatCd <= 0) {
        const altars = this.plants.filter(p => !p.dead && p.layer === 'main' && p.type === 'rice_altar');
        if (altars.length && (z.altarEatStacks || 0) < 10) {
          z.altarEatCd = 2.5;
          const p = altars.sort((a, b) => Math.abs(a.row - z.row) - Math.abs(b.row - z.row))[0];
          p._eatenByBoar = true;
          this.removePlant(p, true);
          z.altarEatStacks = (z.altarEatStacks || 0) + 1;
          z.dmg *= 1.05;
          this.boarUpdateScale(z);
          z.hp = Math.min(z.maxHp, z.hp + z.maxHp * 0.10);
          this.fx.text(z.x, z.y - 150, '吞噬祭坛：回血 10% · 体型/攻击 +5%', '#c9ff9a', 18);
          this.fx.ring(p.cx, p.cy, 50, '#ffb03a');
          this.audio.sfx('splat');
        } else z.altarEatCd = 1;
      }
    }
    if (z.phase >= 3) {
      // 三行獠牙冲击波
      z.fangWaveCd -= cdt;
      if (z.fangWaveCd <= 0) { z.fangWaveCd = 8; this.boarShockwave(z); }
      // 万猪奔腾：5~8 辆狂暴小推车
      z.cartWaveCd -= cdt;
      if (z.cartWaveCd <= 0) {
        z.cartWaveCd = 15;
        const n = U.randInt(5, 8);
        for (let k = 0; k < n; k++) this.spawnZombie('rage_cart', U.randInt(0, G.rows - 1), { x: SG.W + U.rand(20, 180) });
        this.toast('野猪王：万猪奔腾！' + n + ' 辆狂暴小推车！', '#ff9b6b', 2.2);
        this.audio.sfx('boar'); this.shake(8);
      }
    }
    // 黄金王冠守卫
    if (z.phase >= 2) {
      z.guardCd -= cdt;
      if (z.guardCd <= 0) {
        z.guardCd = 20;
        const n = z.phase >= 3 ? 2 : 1;
        for (let k = 0; k < n; k++) this.spawnZombie('crown_guard', U.randInt(0, G.rows - 1), { x: SG.W + U.rand(20, 80) });
        this.fx.text(z.x, z.y - 150, '黄金王冠守卫 ×' + n, '#ffd166', 17);
      }
    }
  };
  B.boarEggTarget = function (z) {
    let best = null;
    for (const p of this.plants) {
      if (p.dead || p.layer === 'base' || p.row !== z.row) continue;
      if (p.cx < z.x && z.x - p.cx <= G.cw * 1.25) { if (!best || p.cx > best.cx) best = p; }
    }
    return best;
  };

  /* ================================ 野猪崽 / 金冠守卫 / 小蛋白蛋 / 狂暴推车 / 假蛋 ================================ */
  B.boarPigletAI = function (z, dt, speed) {
    z.walkPhase += dt * 4;
    if (z.stun > 0) return;
    const target = this.boarEggTarget(z);
    if (target) {
      z.charging = true;
      z.eggCharge = (z.eggCharge || 0) + dt;
      if (Math.random() < dt * 8) this.fx.spark(z.x - 22 + U.rand(-8, 8), z.y - 34 + U.rand(-8, 8), '#ffe08a');
      if (z.eggCharge >= 2.5) {
        z.eggCharge = 0; z.charging = false;
        const col = target.col, row = target.row;
        this.fx.explode(G.cx(col), G.cy(row), 100, '#ffb03a');
        this.fx.flash('#ffb03a', .2); this.shake(8); this.audio.sfx('boom');
        this.plants.forEach(p => {
          if (p.dead || p.layer === 'base') return;
          if (Math.abs(p.col - col) <= 1 && Math.abs(p.row - row) <= 1) {
            p.teaBlockedT = Math.max(p.teaBlockedT || 0, 10);
            this.damagePlant(p, 300 + (p.maxHp || 0) * 0.22, { source: 'boarEgg', attacker: z });
          }
        });
        this.fx.text(G.cx(col), G.cy(row) - 64, '野猪崽爆炸！冰红茶封印 10s', '#ff9b6b', 18);
        this.killZombie(z);
      }
      return;
    }
    z.charging = false; z.eggCharge = 0;
    z.x -= speed * dt;
  };
  B.crownGuardAI = function (z, dt, speed) {
    z.tauntT = Math.max(0, (z.tauntT || 0) - dt);
    z.tauntCd = Math.max(0, (z.tauntCd == null ? 8 : z.tauntCd) - dt);
    if (z.stun > 0) return;
    if (z.tauntCd <= 0 && z.tauntT <= 0) {
      z.tauntCd = 8; z.tauntT = 2;
      this.fx.ring(z.x, z.y - 40, 100, '#ffd166');
      this.fx.text(z.x, z.y - 84, '黄金王冠 · 嘲讽！', '#ffd166', 16);
      this.toast('黄金王冠守卫挺起胸膛，吸引附近三行水稻的火力！', '#ffd166', 1.6);
      this.audio.sfx('laugh');
    }
    if (z.tauntT > 0) { z.walkPhase += dt * 2; return; }
    this.zombieDefaultMove(z, dt, speed);
  };
  B.proteinMiniAI = function (z, dt, speed) {
    z.walkPhase += dt * 4;
    if (z.stun > 0) return;
    const target = this.plants.find(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx <= 34);
    if (target) {
      this.fx.explode(target.cx, target.cy, 42, '#ffd6e0');
      this.shake(4); this.audio.sfx('splat');
      this.plants.forEach(p => {
        if (!p.dead && p.layer !== 'base' && p.row === z.row && Math.abs(p.cx - target.cx) <= 42) this.damagePlant(p, 95, { source: 'miniProtein', attacker: z });
      });
      this.killZombie(z);
      return;
    }
    z.x -= speed * dt;
  };
  B.rageCartAI = function (z, dt, speed) {
    z.walkPhase += dt * 5;
    if (z.stun > 0) return;
    z.x -= speed * dt;
    const mains = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row === z.row && Math.abs(p.cx - z.x) < 46);
    mains.forEach(p => {
      if (p._rageCartT && this.t - p._rageCartT < 0.35) return;
      p._rageCartT = this.t;
      this.damagePlant(p, z.dmg * 2.2, { source: 'rageCart', attacker: z });
      this.fx.explode(p.cx, p.cy, 42, '#ffb03a');
    });
    if (Math.random() < dt * 12) this.fx.dust(z.x, z.y + 24, 'rgba(180,150,110,.5)');
    if (z.x < G.x - 50) this.removeZombie(z, true);
  };
  B.violetDecoyAI = function (z, dt) {
    z.untargetableT = 0;
    z.decoyT = (z.decoyT == null ? 12 : z.decoyT) - dt;
    if (z.decoyT <= 0) this.removeZombie(z, true);
  };
  B.onKingBoarHitEgg = function (z) {
    if (z.type !== 'protein_egg') return;
    z.forceExplode = true; z.charging = true; z.chargeT = 0.01; z.chargeInterrupted = false;
    z.proteinShield = 0; z.chargeShieldBroken = false;
    this.fx.text(z.x, z.y - 90, '蛋白护盾被碾碎！', '#ffffff', 18);
  };
  B.onProteinShieldBroken = function (z) {
    if (z.type === 'protein_egg' && z.charging) z.chargeShieldBroken = true;
  };

  /* ================================ 伤害/击杀/植物阵亡钩子 ================================ */
  const prevDZ2 = B.damageZombie;
  B.damageZombie = function (z, dmg, opts) {
    if (!z || z.dead || dmg <= 0) return;
    opts = opts || {};
    if (opts.kingBoar) return prevDZ2.call(this, z, dmg, opts);
    if (z.type === 'boar_king') {
      const nd = this.boarBeforeHit(z, dmg, opts);
      if (nd === false || nd <= 0) return;
      dmg = nd;
    }
    return prevDZ2.call(this, z, dmg, opts);
  };
  const prevBefore = B.beforeZombieDamage;
  B.beforeZombieDamage = function (z, dmg, opts) {
    opts = opts || {};
    if (z && z.type === 'violet_egg' && !z.dead && !opts.kingBoar && !opts.ignoreInvuln && (z.hideCd || 0) <= 0 && Math.random() < 0.20) {
      z.hideCd = 0.9;
      z.invuln = Math.max(z.invuln || 0, 0.5);
      z.untargetableT = Math.max(z.untargetableT || 0, 0.5);
      const oldRow = z.row, oldX = z.x;
      let nr = oldRow + (Math.random() < .5 ? -1 : 1);
      if (nr < 0) nr = oldRow + 1; else if (nr >= G.rows) nr = oldRow - 1;
      z.row = nr; z.y = this.zombieY(z);
      const dec = this.spawnZombie('violet_decoy', oldRow, { x: oldX });
      if (dec) dec.decoyOf = z;
      this.fx.text(oldX, z.y - 84, '礼帽戏法！', '#c9a0ff', 18);
      this.fx.ring(oldX, z.y - 40, 44, '#7a4ab0');
      this.audio.sfx('magic');
      return false;
    }
    return prevBefore ? prevBefore.call(this, z, dmg, opts) : true;
  };
  const prevAfter = B.afterZombieDamage;
  B.afterZombieDamage = function (z, dmg, opts) {
    if (prevAfter) prevAfter.call(this, z, dmg, opts);
    if (!z || z.dead) return;
    opts = opts || {};
    if (z.type === 'protein_egg') {
      z.rage = Math.min(1, (z.rage || 0) + 0.03);
      if (z.charging && opts.fromPlant && (opts.fromPlant.type === 'rice_sky' || opts.fromPlant.type === 'rice_reaver')) z.chargeInterrupted = true;
      if (!z.splitDone && z.hp > 0 && z.hp <= z.maxHp * 0.5) {
        z.splitDone = true;
        for (let i = 0; i < 2; i++) this.spawnZombie('protein_mini', z.row, { x: z.x + U.rand(-30, 30) });
        this.fx.ring(z.x, z.y - 44, 60, '#fff4f8');
        this.fx.text(z.x, z.y - 88, '半血分裂！小蛋白蛋 ×2', '#fff', 18);
        this.audio.sfx('magic');
      }
      if (!z.hardT && z.rage >= 1) {
        z.rage = 0; z.hardT = 6;
        this.fx.ring(z.x, z.y - 44, 80, '#ff8a9a');
        this.fx.text(z.x, z.y - 92, '硬汉模式！移速+50%', '#ff9ecb', 20);
        this.toast('白蛋怒气满 100%：进入 6 秒硬汉模式！', '#ff9ecb', 2);
        this.audio.sfx('bossRoar');
      }
    } else if (z.type === 'boar_king' && z.hp > 0) {
      if (!(z.hardT > 0) && !(z.hardPantT > 0)) {
        z.rage = Math.min(1, (z.rage || 0) + 0.02);
        if (z.rage >= 1) {
          z.rage = 0; z.hardT = 8;
          this.boarUpdateScale(z);
          this.fx.ring(z.x, z.y - 100, 120, '#ff8a6a');
          this.fx.text(z.x, z.y - 165, '肌肉充血！8s 体型1.5倍 · 范围3×3', '#ffb03a', 22);
          this.toast('野猪王怒气满 100%：进入 8 秒肌肉充血！', '#ffb03a', 2.2);
          this.audio.sfx('bossRoar');
        }
      }
      this.boarKingCheckGems(z);
    }
  };
  const prevKillZ = B.killZombie;
  B.killZombie = function (z) {
    const wasDead = z && z.dead;
    prevKillZ.call(this, z);
    if (!z || wasDead) return;
    this.v13OnZombieKilled(z);
  };
  B.v13OnZombieKilled = function (z) {
    if (z.type === 'violet_decoy') {
      const row = z.row, x = z.x;
      this.plants.forEach(p => {
        if (!p.dead && p.layer !== 'base' && Math.abs(p.row - row) <= 1 && Math.abs(p.cx - x) <= G.cw * 1.2) {
          p.violetPoisonT = Math.max(p.violetPoisonT || 0, 4);
          this.damagePlant(p, 55, { source: 'violetMist' });
        }
      });
      this.fx.explode(x, (G.cy(row) + 38), 66, '#b680ff');
      this.fx.text(x, G.cy(row) - 10, '紫雾！', '#c9a0ff', 18);
      this.shake(5); this.audio.sfx('magic');
      return;
    }
    if (z.type !== 'protein_egg' && z.type !== 'violet_egg' && z.type !== 'boar_king') return;
    if (z._v13Rewarded) return;
    z._v13Rewarded = true;
    if (z.type === 'protein_egg') {
      this.addSun(150, z.x, z.y - 60);
      this.v13GrantBossReward('protein_egg', 10, 0);
      this.v13SmallBossKills = this.v13SmallBossKills || {};
      this.v13SmallBossKills.protein_egg = true;
      // 白蛋阵亡：紫黑蛋暴怒（技能冷却 +30%）
      const pv = this.zombies.find(q => q.type === 'violet_egg' && !q.dead);
      if (pv) {
        pv.berserkT = 10;
        this.fx.text(pv.x, pv.y - 90, '暴怒！攻速 +30%', '#ff9b6b', 18);
      }
      this.fx.ring(z.x, z.y - 50, 110, '#ffe0ec');
      this.toast('击败白蛋 · 健肌蛋白！烤鸡 +150、水稻种子 +10', '#ffd166', 2.4);
    } else if (z.type === 'violet_egg') {
      this.addSun(200, z.x, z.y - 60);
      const back = Math.floor((z.stolenSun || 0) * 0.5);
      if (back > 0) this.addSun(back, z.x, z.y - 80);
      this.v13GrantBossReward('violet_egg', 15, 'chance');
      this.v13SmallBossKills = this.v13SmallBossKills || {};
      this.v13SmallBossKills.violet_egg = true;
      this.fx.ring(z.x, z.y - 50, 110, '#c9a0ff');
      this.toast('击败紫黑蛋 · 紫茄伯爵！烤鸡 +200、种子 +15' + (back > 0 ? '，返还烤鸡 +' + back : ''), '#c9a0ff', 2.4);
    } else if (z.type === 'boar_king') {
      this.addSun(300, z.x, z.y - 70);
      this.fx.flash('#ffd166', .4); this.shake(16);
      const tm = Math.max(1, Math.round(this.t - (z.spawnT || 0)));
      const name = (SG.Store && SG.Store.account && SG.Store.account.name) || '无名神农';
      if (SG.Store) {
        if (SG.Store.remote) { try { SG.Store.remoteSubmit('boar', { time: tm }).catch(() => { }); } catch (e) { } }
        else if (SG.Store.submitBoar) SG.Store.submitBoar(name, tm);
        this.v13GrantBossReward('boar_king', 50, 1);
      }
      this.toast('屠猪成功！用时 ' + tm + ' 秒 · 额外烤鸡 +300、水稻种子 +50、突变种子 +1', '#ffd166', 3);
      if (this.boarBoss === z) this.boarBoss = null;
      z.rollPhase = null; z.showT = 0; z.showPantT = 0; z.hardT = 0;
    }
    // 双小Boss同场击破
    const k = this.v13SmallBossKills || {};
    if (k.protein_egg && k.violet_egg && !this.v13TwinRewarded) {
      this.v13TwinRewarded = true;
      this.v13GrantBossReward('twin_eggs', 50, 0);
      for (let i = 0; i < 18; i++) {
        this.addSun(25, G.x + U.rand(20, G.w - 20), G.y + U.rand(20, G.h - 20) - 10, true);
      }
      this.fx.flash('#ffe08a', .4);
      this.toast('双蛋同破！额外水稻种子 +50、全屏烤鸡雨！', '#ffd166', 3);
      this.audio.sfx('magic');
    }
  };
  B.v13GrantBossReward = function (kind, seedsHint, mutantsHint) {
    if (!SG.Store || !SG.Store.grantBossReward) return;
    Promise.resolve(SG.Store.grantBossReward(kind)).then(r => {
      if (r && r.ok) {
        const sd = r.seeds != null ? r.seeds : r.reward && r.reward.seeds;
        const mu = r.mutants != null ? r.mutants : (r.reward && r.reward.mutants);
        if (SG.UI) SG.UI.toast('击败奖励已入账：' + (sd != null ? '种子 +' + sd : '') + (mu ? ' · 突变种子 +' + mu : (kind === 'violet_egg' ? ' · 本次未掉突变种子' : '')), '#8ed44f', 2.2);
      } else if (SG.UI) {
        SG.UI.toast('游客模式：登录账号后可将 Boss 种子奖励记入账号', '#ffd166', 2.2);
      }
    }).catch(() => { });
  };
  // 植物阵亡：野猪王回血
  const prevKillP = B.killPlant;
  B.killPlant = function (p, burned, silent) {
    const wasDead = p && p.dead;
    const isMain = p && p.layer === 'main';
    const pt = p && p.type;
    prevKillP.call(this, p, burned, silent);
    if (!p || wasDead || !p.dead) return;
    if (!isMain) return;
    const boar = this.zombies.find(z => z.type === 'boar_king' && !z.dead);
    if (!boar) return;
    // 祭坛被野猪王吞噬不计为水稻阵亡回血（另有吞噬回血）
    if (pt === 'rice_altar') return;
    if (boar.phase === 1) {
      boar.hp = Math.min(boar.maxHp, boar.hp + (boar.maxHp - boar.hp) * 0.015);
      this.fx.text(boar.x, boar.y - 150, '回血 1.5%', '#c9ff9a', 15);
    }
    if (boar.phase === 3) {
      boar.plantDeaths = (boar.plantDeaths || 0) + 1;
      if (boar.plantDeaths % 3 === 0) {
        boar.hp = Math.min(boar.maxHp, boar.hp + (boar.maxHp - boar.hp) * 0.04);
        this.fx.text(boar.x, boar.y - 150, '每3阵亡回血 4%', '#c9ff9a', 16);
      }
    }
  };
  // 白蛋 / 紫黑蛋的贪婪：紫黑蛋啃掉烤鸡祭坛后回 5% 并偷 10 烤鸡
  const prevDP = B.damagePlant;
  B.damagePlant = function (p, dmg, opts) {
    opts = opts || {};
    if (p && opts.attacker) p.v13LastAttacker = opts.attacker;
    const r = prevDP.call(this, p, dmg, opts);
    if (p && p.dead && !p._v13VioletCredit && p.v13LastAttacker && p.v13LastAttacker.type === 'violet_egg' && p.type === 'rice_altar' && p.layer === 'main') {
      const z = p.v13LastAttacker;
      if (!z.dead) {
        p._v13VioletCredit = true;
        const steal = Math.min(10, Math.max(0, Math.floor(this.sun)));
        z.hp = Math.min(z.maxHp, z.hp + z.maxHp * 0.05);
        z.stolenSun = (z.stolenSun || 0) + steal;
        this.sun = Math.max(0, this.sun - steal);
        this.fx.text(z.x, z.y - 84, '啃食祭坛 +5% · 偷 ' + steal + ' 烤鸡', '#c9a0ff', 16);
      }
    }
    return r;
  };
  // 紫茶污染 / 腐败烤鸡的攻速效果 & 计时
  const prevRate2 = B.plantRate;
  B.plantRate = function (p) {
    let r = prevRate2.call(this, p);
    if (p.rottenT > 0) r *= 0.8;
    return r;
  };
  const prevTick2 = B.dlcPlantTick;
  if (prevTick2) {
    B.dlcPlantTick = function (p, dt) {
      prevTick2.call(this, p, dt);
      if (p.rottenT > 0) p.rottenT = Math.max(0, p.rottenT - dt);
    };
  }
  // 冰红茶彩蛋：野猪王喘气阶段累计 10 次冰红茶 → 眩晕 8 秒 + 100 烤鸡
  B.onTeaUsedOnPlant = function (p) {
    const z = this.zombies.find(q => q.type === 'boar_king' && !q.dead && q.showPantT > 0);
    if (!z) return;
    z.stun = Math.max(z.stun || 0, 2);
    z.pantTeaCount = (z.pantTeaCount || 0) + 1;
    this.fx.text(z.x, z.y - 150, '冰红茶 x' + z.pantTeaCount + '/10', '#8fe3ff', 16);
    if (z.pantTeaCount >= 10) {
      z.pantTeaCount = 0;
      z.stun = Math.max(z.stun || 0, 8);
      this.addSun(100, z.x, z.y - 80);
      this.fx.flash('#9be7ff', .3);
      this.toast('冰火两重天！野猪王拉肚子眩晕 8 秒，掉落 100 烤鸡！', '#8fe3ff', 3);
      this.audio.sfx('boom');
    }
  };

  /* ================================ 王大的高二/高三召唤池加入新小Boss ================================ */
  if (B.wangdaPickSummon) {
    const prevPick = B.wangdaPickSummon;
    B.wangdaPickSummon = function (boss) {
      const base = prevPick.call(this, boss);
      if (boss && boss.phase >= 3 && Math.random() < 0.10) return 'violet_egg';
      if (boss && boss.phase >= 2 && Math.random() < 0.09) return 'protein_egg';
      return base;
    };
  }
})(window.SG);
