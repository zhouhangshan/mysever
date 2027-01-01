/* =========================================================================
 * 神农大战绿豆 · V1.2.0 DLC 战斗引擎（新水稻机制 / 幽灵绿豆 / 空军 / 平衡）
 * 依赖 engine.js 与 engine_boss.js 之后加载
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, U = SG.U, G = SG.GRID;
  const PLANTS = SG.PLANTS, Z = SG.ZOMBIES;

  /* ================================ 通用状态 ================================ */
  B.dlcPlantTick = function (p, dt) {
    if (p.wdNapT > 0) p.wdNapT = Math.max(0, p.wdNapT - dt);
    if (p.wdHurt > 0) p.wdHurt = Math.max(0, p.wdHurt - dt);
    if (p.teaBlockedT > 0) p.teaBlockedT = Math.max(0, p.teaBlockedT - dt);
    if (p.kaijiCd > 0) p.kaijiCd = Math.max(0, p.kaijiCd - dt);
    if (p.absorbT > 0) p.absorbT = Math.max(0, p.absorbT - dt);
    if (p.wdTurnT > 0) {
      p.wdTurnT -= dt;
      p.wdScoldTick = (p.wdScoldTick || 0) + dt;
      if (p.wdScoldTick >= 1) { p.wdScoldTick -= 1; this.damagePlant(p, 16, { silent: true, scold: true }); }
      if (p.wdTurnT <= 0) p.facing = p.baseFacing || 1;
    }
    if (p.vanishT > 0) {
      p.vanishT -= dt;
      if (p.vanishT <= 0 && !p.dead) {
        for (let i = 0; i < 14; i++) this.fx.spawn({ x: p.cx + U.rand(-20, 20), y: p.cy + U.rand(-20, 20), vx: U.rand(-50, 50), vy: U.rand(-150, -40), life: .8, size: 6, color: '#ffd166', shape: 'star', glow: 1, gravity: 100 });
        this.killPlant(p, false, true);
        return;
      }
    }
    if (p.type === 'rice_true') {
      // 每 20 秒自动补一棵（由格子中第一棵负责计时）
      const mates = this.plants.filter(q => !q.dead && q.type === 'rice_true' && q.col === p.col && q.row === p.row && q.layer === 'main');
      if (mates[0] === p) {
        if (!this.trueRiceTimers) this.trueRiceTimers = {};
        const key = p.col + ',' + p.row;
        let tm = this.trueRiceTimers[key];
        if (!tm) tm = this.trueRiceTimers[key] = { t: 0 };
        if (p.lavaAbsorb) tm.lava = true;
        if (mates.length >= 5) tm.t = 0; else tm.t += dt;
        if (tm.t >= 20) {
          tm.t = 0;
          if (mates.length < 5) {
            const np = this.addTrueRice(p.col, p.row, { free: true, silent: true });
            if (np) { this.fx.ring(G.cx(p.col), G.cy(p.row), 28, '#c9ff9a'); }
          }
        }
      }
    }
    if (p.def && p.def.attract && !p.sleep && !p.wdSleep && !p.stun) {
      p.attractT = (p.attractT || 0) - dt;
      if (p.attractT <= 0) {
        p.attractT = 0.6;
        let moved = 0;
        for (const z of this.zombies) {
          if (z.dead || z.charm || z.isEgg) continue;
          if (z.zclass === 'bigBoss' || z.zclass === 'miniBoss' || z.zclass === 'special') continue;
          if (Math.abs(z.row - p.row) === 1) { z.row = p.row; z.y = this.zombieY(z); moved++; }
        }
        if (moved) this.fx.ring(p.cx, p.cy, 70, 'rgba(255,140,60,.4)');
      }
    }
    if (p.wdSleep) {
      // wdSleep 由王大王大AI设置；不在王大王区域时清除
      if (!(this.wangdaZone && this.wangdaZone.has(p.col + ',' + p.row) === false && this.wangdaZoneActive)) p.wdSleep = false;
    }
  };

  B.dlcPlantDamage = function (p) {
    let d = 1;
    if (p.absorbBonus) d *= p.absorbBonus;
    if (this.wangdaBreakActive) d *= 0.8;
    return d;
  };

  /* ================================ 新水稻攻击 ================================ */
  B.plantAttackDLC = function (p, atk, dt) {
    const kind = atk.kind;
    if (kind === 'trueRice') {
      const z = this.firstZombieInRow(p.row, p.facing || 1, p.cx, { air: !!p.def.air });
      if (z && p.timer <= 0) {
        p.timer = atk.interval / this.plantRate(p);
        p.fire = 1;
        this.fireProjectile(p, atk);
      }
      return true;
    }
    if (kind === 'reaver') {
      if (p.chargeT > 0) {
        p.chargeT -= dt;
        if (Math.random() < dt * 6) this.fx.ring(p.cx, p.cy, 30, '#b0b0b0');
        if (p.chargeT <= 0) this.reaverLeap(p, atk);
        return true;
      }
      if (p.timer > 0) return true;
      const f = p.facing || 1;
      const zs = this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg && Math.abs(z.row - p.row) <= 1 && (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 20 && z.x <= p.cx + G.cw * 2 + 10) : (z.x < p.cx + 20 && z.x >= p.cx - G.cw * 2 - 10)));
      if (!zs.length) return true;
      p.timer = atk.interval / this.plantRate(p); p.fire = 1;
      const dmg = atk.dmg * this.plantDamage(p);
      zs.forEach(z => { this.damageZombie(z, dmg, { fromPlant: p }); this.fx.hit(z.x, z.y - 40, '#b0b0b0'); });
      for (let i = 0; i < 4; i++) this.fx.spawn({ x: p.cx + 30 * f + U.rand(-10, 40) * f, y: p.cy + U.rand(-40, 24), vx: U.rand(120, 260) * f, vy: U.rand(-30, 30), life: .28, size: 8, color: '#4a4a4a', shape: 'line', rot: .6, glow: 0 });
      if (this.v13SlashFx) this.v13SlashFx(p, false);   // V1.3：稻灌行者灰白月牙斩击特效
      this.audio.sfx('slash');
      p.hp = Math.max(1, p.hp - Math.max(1, p.hp * 0.03));
      p.shadows = (p.shadows || 0) + 1;
      if (p.shadows >= 5) {
        p.shadows = 0; p.chargeT = 1.5; p.chargeShadows = 5;
        this.fx.text(p.cx, p.cy - 62, '虚影·斩', '#d8d8d8', 18);
        this.audio.sfx('magic');
      }
      return true;
    }
    if (kind === 'overlord') {
      if (p.timer > 0) return true;
      p.timer = atk.interval / this.plantRate(p); p.fire = 1;
      const base = atk.dmg * this.plantDamage(p);
      for (let dr = -1; dr <= 1; dr++) {
        const row = p.row + dr; if (row < 0 || row >= G.rows) continue;
        const y = G.cy(row) - 18;
        const roll = Math.random();
        if (Math.random() < 0.00001) {
          if (this.sun > 999 && this.spawnBoarKingProc) {
            // V1.3：0.00001% 野猪王触发时若场上烤鸡超过 999，野猪王会倒戈入场
            this.spawnBoarKingProc(row);
            this.toast('霸稻：野猪王？！……它倒戈了！', '#ffb03a', 3);
          } else {
            this.addBullet({ x: p.cx + 30, y, vx: 700, vy: 0, row, dmg: 999999, type: 'kingBoar', projType: 'kingBoar', pierce: 9999, ignoreInvuln: true, airOK: true, kingBoar: true, life: 10, ownerP: p, fromPlant: p, bulletScale: 1.1 });
            this.toast('霸稻：野猪王！！', '#ffd166', 2.4);
          }
        } else if (roll < .3) {
          this.addBullet({ x: p.cx + 30, y, vx: 520, vy: 0, row, dmg: base, type: 'grain', pierce: 0, ownerP: p, fromPlant: p });
        } else if (roll < .55) {
          this.addBullet({ x: p.cx + 30, y, vx: 500, vy: 0, row, dmg: base * .8, type: 'ice', slow: .5, slowDur: 2.5, pierce: 0, ownerP: p, fromPlant: p });
        } else if (roll < .8) {
          this.addBullet({ x: p.cx + 30, y, vx: 460, vy: 0, row, dmg: base * 1.2, type: 'cannon', splash: 64, pierce: 0, ownerP: p, fromPlant: p });
        } else {
          this.addBullet({ x: p.cx + 30, y, vx: 620, vy: 0, row, dmg: base * .9, type: 'spear', pierce: 2, ownerP: p, fromPlant: p });
        }
      }
      this.audio.sfx('shoot');
      return true;
    }
    if (kind === 'boomburst') {
      p.swellT = (p.swellT || 0) + dt;
      if (p.swellT >= (atk.swell || 1.2) && !p.burstDone) {
        p.burstDone = true;
        const dmg = atk.dmg * this.plantDamage(p);
        const x = p.cx, y = p.cy;
        for (let i = 0; i < 3; i++) this.after(i * .16, () => { if (this.state !== 'playing') return; this.explodeAt(x, y, G.cw * 1.55, dmg); this.shake(8); });
        for (let i = 0; i < (atk.smallCount || 4); i++) this.after(.25 + i * .1, () => {
          if (this.state !== 'playing') return;
          this.explodeAt(G.x + U.randInt(0, G.cols - 1) * G.cw + G.cw / 2, G.y + U.randInt(0, G.rows - 1) * G.ch + G.ch / 2, 72, atk.smallDmg || 140);
        });
        this.after(.62, () => { if (!p.dead) this.killPlant(p, false, true); });
      }
      return true;
    }
    if (kind === 'turret') {
      if (p.timer <= 0) {
        const z = this.firstZombieInRow(p.row, p.facing || 1, p.cx, { air: !!p.def.air });
        if (z) {
          p.timer = atk.interval / this.plantRate(p); p.fire = 1;
          // V1.3：每次攻击直接获得 5 烤鸡（无需命中；叠种的额外烤鸡只增加弹幕与伤害）
          this.addSun(5, p.cx, p.cy - 56);
          const n = 1 + (p.altarStack || 0);
          for (let i = 0; i < n; i++) {
            this.after(i * .05, () => {
              if (this.state !== 'playing' || p.dead) return;
              this.addBullet({ x: p.cx + 18, y: p.cy - 20, vx: atk.speed || 520, vy: 0, row: p.row, dmg: atk.dmg * this.plantDamage(p), type: 'drumstick', projType: 'drumstick', pierce: 0, ownerP: p, fromPlant: p, facing: p.facing || 1 });
              this.audio.sfx('lob');
            });
          }
        }
      }
      return true;
    }
    return false;
  };

  B.reaverLeap = function (p, atk) {
    const f = p.facing || 1;
    const zs = this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg && Math.abs(z.row - p.row) <= 1 && (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 10 && z.x <= p.cx + G.cw * 3) : (z.x < p.cx + 10 && z.x >= p.cx - G.cw * 3)));
    const dmg = atk.dmg * this.plantDamage(p);
    for (let i = 0; i < 3; i++) this.after(i * .08, () => {
      if (this.state !== 'playing' || p.dead) return;
      zs.forEach(z => { if (!z.dead) this.damageZombie(z, dmg * 1.45, { fromPlant: p }); });
      if (this.v13SlashFx) this.v13SlashFx(p, true);   // V1.3：跃斩巨型月牙
      this.fx.ring(p.cx + 80 * f, p.cy, 90 + i * 8, '#c9c9c9');
    });
    this.shake(8); this.audio.sfx('slash');
    const sh = p.chargeShadows || 5; p.chargeShadows = 0;
    if (!(p.violetPoisonT > 0)) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.04 * sh);   // 紫茶污染：无法回血
    this.fx.text(p.cx, p.cy - 60, '三式·月牙斩', '#e8e8e8', 20);
  };

  /* ================================ 烤鸡 / 冰红茶技能 ================================ */
  B.trueRiceTea = function (p) {
    const col = p.col, row = p.row;
    let group = this.plants.filter(q => !q.dead && q.type === 'rice_true' && q.col === col && q.row === row && q.layer === 'main');
    let guard = 0;
    while (group.length < 5 && guard++ < 6) { const np = this.addTrueRice(col, row, { free: true, silent: true }); if (np) group.push(np); }
    if (this.trueRiceTimers) { const k = col + ',' + row; this.trueRiceTimers[k] = { t: 0, lava: true }; }
    group.forEach(q => {
      q.lavaAbsorb = true;
      for (let i = 0; i < 30; i++) this.after(i * .045 + Math.random() * .02, () => {
        if (this.state !== 'playing' || q.dead) return;
        this.fireProjectile(q, q.def.atk);
      });
    });
    this.fx.ring(p.cx, p.cy, 80, '#c9ff9a');
    this.toast('满田！该格水稻获得吸收岩浆能力', '#c9ff9a', 1.8);
  };

  /** 尝试用真水稻吸收岩浆格；成功返回 true（岩浆不生成，随机一棵真水稻掉 25% 最大生命） */
  B.tryAbsorbLava = function (col, row) {
    const list = this.plants.filter(q => !q.dead && q.type === 'rice_true' && q.col === col && q.row === row && q.layer === 'main' && q.lavaAbsorb);
    if (!list.length) return false;
    const q = U.pick(list);
    this.damagePlant(q, q.maxHp * 0.25, { silent: false });
    this.fx.text(G.cx(col), G.cy(row) - 30, '吸收岩浆 -25%', '#ffb03a', 14);
    return true;
  };

  B.reaverTea = function (p) {
    p.buffT = Math.max(p.buffT || 0, 12); p.buffRate = Math.max(p.buffRate || 1, 1.7); p.buffDmg = Math.max(p.buffDmg || 1, 1); p.buffName = '噬稻';
    p.absorbT = 20;
    this.toast('稻灌行者：攻速提高！20秒内可拖动其他水稻喂给它（每个 +20% 攻击，上限12）', '#ffd166', 2.4);
  };

  B.turretTea = function (p) {
    this.plants.forEach(q => { if (q.dead) return; if (q.wdHurt > 0) return; if (!(q.violetPoisonT > 0)) q.hp = Math.min(q.maxHp, q.hp + q.maxHp * 0.25); this.fx.ring(q.cx, q.cy, 30, '#9be7ff'); });
    this.zombies.forEach(z => { if (z.dead || z.charm) return; this.addSun(25, z.x, z.y - 34, true); this.damageZombie(z, 120, { fromPlant: p, airOK: true }); this.fx.spawn({ x: z.x, y: z.y - 40, vx: 0, vy: -60, life: .6, size: 9, color: '#8a5a2b', shape: 'circle' }); });
    this.fx.flash('#ffd166', .18);
  };

  B.spicyTea = function (p) { p.spicyTea = true; this.fx.ring(p.cx, p.cy, 80, '#ff8a3a'); this.toast('热辣烤鸡：死亡火焰将覆盖三行，并返还 100 烤鸡', '#ffb03a', 1.8); };

  B.overlordWill = function (p) {
    this.zombieSkillBanT = 10;
    this.zombieVulnT = 10;
    this.fx.flash('#ffd166', .35);
    this.announceWave('霸 之 意 志', true);
    this.toast('全场绿豆技能禁用，受到伤害 +50%（10秒）', '#ffd166', 2.2);
    this.shake(10);
  };

  B.icyTea = function (p) {
    const f = p.facing || 1;
    for (let i = 0; i < 100; i++) {
      const ang = (Math.random() - 0.5) * 0.9; // 扇形
      this.after(i * .02, () => {
        if (this.state !== 'playing' || p.dead) return;
        this.addBullet({ x: p.cx + 16 * f, y: p.cy - 24, vx: Math.cos(ang) * (atkSpeedFor(p) || 560) * f, vy: Math.sin(ang) * 260, row: p.row, dmg: p.def.atk.dmg * this.plantDamage(p) * .55, type: 'iceGrain', projType: 'iceGrain', iceHit: true, slow: .45, slowDur: 2.2, pierce: 0, ownerP: p, fromPlant: p, facing: f });
        void ang;
      });
    }
    p.icePierceT = 15;
    this.toast('寒冰节拍！约100颗扇形寒冰弹；15秒内子弹穿透3个绿豆（伤害递减）', '#9be7ff', 2.2);
    this.audio.sfx('magic');
  };
  function atkSpeedFor(p) { return (p.def.atk && p.def.atk.speed) || 560; }

  B.kaijiTea = function (p) {
    const info = p.kaijiInfo || {};
    const copyId = info.form === 'transformed' ? info.as : null;
    // 周围空格：距离 p 不超过 2 格
    const empties = [];
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const c = p.col + dc, r = p.row + dr;
      if (c < 0 || c >= G.cols || r < 0 || r >= G.rows) continue;
      if (Math.abs(dr) + Math.abs(dc) > 3 || (dr === 0 && dc === 0)) continue;
      if (!this.plantAt(c, r, 'main') && !(this.lavaCells || []).some(l => l.col === c && l.row === r)) empties.push({ c, r });
    }
    U.shuffle(empties).slice(0, 4).forEach(({ c, r }) => {
      if (copyId) this.placePlant(copyId, c, r, { free: true, fromGift: false, silent: true, noKaiji: true });
      else this.placePlant('monster_rice', c, r, { free: true, silent: true, noKaiji: true });
      this.fx.ring(G.cx(c), G.cy(r), 36, '#ffd166');
    });
    this.zombies.forEach(z => { if (!z.dead) z.stun = Math.max(z.stun || 0, 10 * this.getControlFactor(z)); });
    this.fx.flash('#ffe08a', .25);
    this.announceWave('基德 · 声波瓦斯', true);
  };

  /* ================================ 叠种 / 巨型 / 真水稻 放置 ================================ */
  B.addTrueRice = function (col, row, opt) {
    opt = opt || {};
    const def = PLANTS.rice_true;
    const mates = this.plantsAt(col, row).filter(q => !q.dead && q.type === 'rice_true' && q.layer === 'main');
    if (mates.length >= 5) return null;
    if (!this.canPlantAt(col, row)) return null;
    if (!opt.free) {
      const card = this.cards.find(c => c.id === 'rice_true' && c.used < c.maxCards);
      if (!card) { this.toast('没有可用的水稻卡', '#ff9b9b', 1); return null; }
      if (card.cd > 0) { this.toast('还没冷却好', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
      if (this.sun < card.cost) { this.toast('烤鸡不够', '#ff9b9b', 1); return null; }
      this.sun -= card.cost; card.cd = card.cdMax; card.used++;
      if (!def.dynamicCost) this.bigRiceCost = Math.max(0, this.bigRiceCost - 200);
    }
    const idx = mates.length;
    const offs = [[-17, -8], [17, -8], [0, 10], [-12, 13], [12, 13]];
    const cx = G.cx(col) + (opt.offs ? opt.offs[idx][0] : (offs[idx][0] || 0));
    const cy = G.cy(row) + (opt.offs ? opt.offs[idx][1] : (offs[idx][1] || 0));
    const p = {
      id: 'rice_true', type: 'rice_true', def, layer: 'main', row, col, cx, cy, x: cx, y: cy, quality: def.quality,
      hp: def.hp, maxHp: def.hp, timer: 0, t: U.rand(0, 6), fire: 0, dead: false, enhanced: false, stun: 0, invuln: 0, thorns: 0, slowAtk: 0,
      buffRate: 1, buffDmg: 1, buffT: 0, buffName: '', seed: U.rand(0, 10), hurtT: 0, flashT: 0, zapT: 0, facing: 1, sleep: false, wakeT: 0,
      redhot: null, bomb: null, host: null, shieldRef: null, baseBuff: false, chewT: 0, lastHurtT: -99, charmDone: false,
      trueSlot: idx, lavaAbsorb: !!(opt.lavaAbsorb || (this.trueRiceTimers && this.trueRiceTimers[col + ',' + row] && this.trueRiceTimers[col + ',' + row].lava)),
    };
    const base = this.baseAt(col, row);
    if (base) this.applyBaseBuff(p);
    const sh = this.plantAt(col, row, 'shield');
    if (sh && !sh.host && idx === 0) { sh.host = p; p.shieldRef = sh; }
    this.plants.push(p);
    this.fx.ring(cx, cy, 22, '#c9ff9a'); this.audio.sfx('plant');
    SG.Store.see && SG.Store.see('rice_true');
    if (!opt.silent) this.toast('水稻 +1（' + (idx + 1) + '/5）', '#c9ff9a', 1.1);
    return p;
  };

  B.placeOverlord = function (col, row, opt) {
    opt = opt || {};
    const def = PLANTS.rice_overlord;
    if (this.plants.some(q => !q.dead && q.type === 'rice_overlord')) { this.toast('场上最多只能存在一株霸稻', '#ff9b9b', 1.3); return null; }
    if (col < 1 || col > G.cols - 2 || row < 1 || row > G.rows - 2) { this.toast('霸稻需要完整的 3×3 九宫格祭坛', '#ff9b9b', 1.5); return null; }
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const a = this.plantAt(col + dc, row + dr, 'main');
      if (!a || a.type !== 'rice_altar') { this.toast('霸稻必须种在 9 个烤鸡祭坛组成的九宫格上', '#ff9b9b', 1.6); return null; }
    }
    if (this.overlordCovering && this.overlordCovering(col, row)) return null;
    let card = null;
    if (!opt.free) {
      card = this.cards.find(c => c.id === 'rice_overlord' && c.used < c.maxCards);
      if (!card) { this.toast('没有霸稻卡', '#ff9b9b', 1); return null; }
      if (card.cd > 0) { this.toast('霸稻冷却中', '#ff9b9b', 1); return null; }
      if (this.sun < card.cost) { this.toast('烤鸡不够', '#ff9b9b', 1); return null; }
      this.sun -= card.cost; card.cd = card.cdMax; card.used++;
    }
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const a = this.plantAt(col + dc, row + dr, 'main');
      if (a) this.removePlant(a, true);
    }
    const p = {
      id: 'rice_overlord', type: 'rice_overlord', def, layer: 'main', row, col, cx: G.cx(col), cy: G.cy(row), x: G.cx(col), y: G.cy(row),
      quality: def.quality, hp: def.hp, maxHp: def.hp, timer: 0, t: 0, fire: 0, dead: false, enhanced: false, stun: 0, invuln: 0,
      thorns: 0, slowAtk: 0, buffRate: 1, buffDmg: 1, buffT: 0, buffName: '', seed: 0, hurtT: 0, flashT: 0, zapT: 0, facing: 1,
      sleep: false, wakeT: 0, redhot: null, bomb: null, host: null, shieldRef: null, baseBuff: false, chewT: 0, lastHurtT: -99, charmDone: false,
      big: 3, absorbCount: 0, absorbBonus: 1,
    };
    this.plants.push(p);
    this.fx.ring(p.cx, p.cy, 100, '#ffd166'); this.audio.sfx('magic');
    this.toast('霸稻已种下！点击它可以移动到别的 3×3 区域（会吃掉覆盖的水稻）', '#ffd166', 2.4);
    SG.Store.see && SG.Store.see('rice_overlord');
    if (!opt.free) this.bigRiceCost = Math.max(0, this.bigRiceCost - 200);
    return p;
  };

  B.overlordCovering = function (col, row) {
    for (const p of this.plants) {
      if (p.dead || p.type !== 'rice_overlord') continue;
      if (Math.abs(p.col - col) <= 1 && Math.abs(p.row - row) <= 1) return p;
    }
    return null;
  };

  // 原 placePlant 包装
  const origPlace = B.placePlant;
  B.placePlant = function (typeId, col, row, opt) {
    opt = opt || {};
    const def = PLANTS[typeId];
    if (!def) return null;
    if (typeId === 'rice_true') return this.addTrueRice(col, row, opt);
    const mainAt = this.plantAt(col, row, 'main');
    // 烤鸡投掷塔叠种烤鸡祭坛
    if (typeId === 'rice_altar' && mainAt && mainAt.type === 'rice_turret' && (mainAt.altarStack || 0) < 7) {
      if (!opt.free) {
        const card = this.cards.find(c => c.id === 'rice_altar' && c.used < c.maxCards);
        if (!card) { if (!opt.silent) this.toast('没有烤鸡祭坛卡', '#ff9b9b', 1); return null; }
        if (card.cd > 0) { if (!opt.silent) this.toast('还没冷却好', '#ff9b9b', 1); return null; }
        if (this.sun < card.cost) { if (!opt.silent) this.toast('烤鸡不够', '#ff9b9b', 1); return null; }
        this.sun -= card.cost; card.cd = card.cdMax; card.used++;
      }
      mainAt.altarStack = (mainAt.altarStack || 0) + 1;
      this.fx.ring(mainAt.cx, mainAt.cy, 36, '#ffd166'); this.audio.sfx('plant');
      if (!opt.silent) this.toast('烤鸡祭坛叠种：' + mainAt.altarStack + '/7（每次多投 1 只烤鸡）', '#ffd166', 1.6);
      return mainAt;
    }
    if (typeId === 'rice_overlord') return this.placeOverlord(col, row, opt);
    // 巨型霸稻覆盖区禁止种其他
    const cover = this.overlordCovering && this.overlordCovering(col, row);
    if (cover && def.stack !== 'base' && mainAt !== cover) { if (!opt.silent) { this.toast('霸稻的领地被占据了', '#ff9b9b', 1); } return null; }
    const p = origPlace.call(this, typeId, col, row, opt);
    if (p) this.afterPlaceDLC(p, opt);
    return p;
  };

  B.afterPlaceDLC = function (p, opt) {
    opt = opt || {};
    if (!p || p.dead) return;
    if (p.type === 'wangda_chicken') {
      this.addSun(500, p.cx, p.cy - 30); this.toast('立刻获得 500 烤鸡！', '#ffd166', 1.4);
    }
    if (p.type === 'monster_rice') p.kaijiInfo = { form: 'kaiji' };
    if (!opt.noKaiji) this.tryKaijiTransform(p);
  };

  B.tryKaijiTransform = function (newP) {
    if (!newP || newP.dead) return;
    const nd = newP.def; if (!nd) return;
    if (nd.kaiji || nd.stack || nd.big || (nd.atk && nd.atk.kind === 'gift')) return;
    const k = this.plants.find(q => !q.dead && q.type === 'monster_rice' && q.kaijiInfo && q.kaijiInfo.form === 'kaiji' && (q.kaijiCd || 0) <= 0);
    if (!k) return;
    k.kaijiInfo = { form: 'transformed', as: nd.id };
    k.type = nd.id; k.def = nd; k.quality = nd.quality || 'white';
    k.hp = nd.hp; k.maxHp = nd.hp; k.timer = 0;
    k.skillOverride = PLANTS.monster_rice.skill;
    k.kaijiCd = 0;
    if (!k.baseFacing) k.baseFacing = k.facing || 1;
    this.fx.ring(k.cx, k.cy, 60, '#ffd166');
    this.fx.text(k.cx, k.cy - 50, '基德 → ' + (nd.short || nd.name), '#ffd166', 18);
    this.audio.sfx('magic');
  };

  B.revertKaiji = function (p) {
    const empties = [];
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) if (!this.plantAt(c, r, 'main') && !(this.lavaCells || []).some(l => l.col === c && l.row === r)) empties.push({ c, r });
    this.fx.ring(p.cx, p.cy, 50, '#ffd166');
    if (!empties.length) return false;
    const cell = U.pick(empties);
    const d = PLANTS.monster_rice;
    p.type = 'monster_rice'; p.def = d; p.quality = d.quality;
    p.col = cell.c; p.row = cell.r; p.cx = G.cx(cell.c); p.cy = G.cy(cell.r); p.x = p.cx; p.y = p.cy;
    p.maxHp = d.hp; p.hp = d.hp; p.timer = 0; p.skillOverride = null; p.kaijiInfo = { form: 'kaiji' }; p.kaijiCd = 8;
    p.stun = 0; p.sleep = false; p.wdSleep = false; p.wdHurt = 0; p.sleep = false;
    this.fx.text(p.cx, p.cy - 50, '基德又回来了！', '#ffd166', 18);
    this.audio.sfx('magic');
    return true;
  };

  /* ================================ 替换：默认伤害包装 ================================ */
  const origDZ = B.damageZombie;
  B.damageZombie = function (z, dmg, opts) {
    if (!z || z.dead || dmg <= 0) return;
    opts = opts || {};
    if (z.charm) return;
    // 对空
    if (z.air && !(opts.fromPlant && opts.fromPlant.def && opts.fromPlant.def.air) && !opts.airOK) return;
    // 幽灵重生期间：累计承伤达到「最大生命的 150%」终止重生，夹在 150～250。
    if (z.reborning) {
      z.rebornDmg = (z.rebornDmg || 0) + dmg;
      this.fx.text(z.x, z.y - 70, Math.round(dmg), '#c9c9c9', 14);
      const rebornNeed = Math.max(150, Math.min(250, Math.round((z.maxHp || z.hp || 130) * 1.5)));
      if (z.rebornDmg >= rebornNeed) { z.reborning = false; z.hp = 0; this.killZombie(z); }
      return;
    }
    // 霸之意志：受到伤害 +50%
    if (this.zombieVulnT > 0 && !opts._noVuln) dmg *= 1.5;
    // 王大的伤害限制（每秒 ≤5% 最大生命；雷打不动吸收；烤鸡高低影响减伤）
    if (z.def.special === 'boss_wangda' && this.wangdaBeforeHit) {
      const nd = this.wangdaBeforeHit(z, dmg, opts);
      if (nd === false || nd <= 0) return;
      dmg = nd;
    }
    // 冻结期间受到其他伤害 → 破冰
    if (z.freezeT > 0 && !opts.iceShot && !opts.freezeBreak) {
      z.freezeT = 0;
      dmg += 220;
      this.fx.text(z.x, z.y - 90, '破冰！+220', '#bfe9ff', 18);
      this.fx.ring(z.x, z.y - 40, 40, '#bfe9ff');
    }
    // 伤害次数护盾（王大王大三阶段召唤物）
    if (z.hitShield > 0 && !opts.ignoreShield) {
      z.hitShield--;
      this.fx.text(z.x, z.y - 80, '次数盾 -1', '#ffe08a', 15);
      this.fx.ring(z.x, z.y - 40, 30, '#ffe08a');
      if (z.hitShield <= 0) this.fx.text(z.x, z.y - 96, '护盾破碎', '#ffb03a', 14);
      return;
    }
    return origDZ.call(this, z, dmg, opts);
  };

  const origZero = B.onZombieZeroHp;
  B.onZombieZeroHp = function (z, opts) {
    if (z.def.special === 'boss_wangda' && this.wangdaZeroHp) return this.wangdaZeroHp(z, opts || {});
    if (z.def.ghost && !z.reborning && !(opts && opts.boar)) {
      z.reborning = true; z.rebornT = 3; z.rebornDmg = 0; z.hp = 0; z.stun = 0; z.slow = 0; z.freezeT = 0;
      this.fx.ring(z.x, z.y - 40, 44, '#b8f0d0'); this.fx.text(z.x, z.y - 80, '重生 3s', '#b8f0d0', 20);
      this.audio.sfx('magic');
      return true;
    }
    return origZero ? origZero.call(this, z, opts) : false;
  };

  B.finishGhostReborn = function (z) {
    if (z.dead) return;
    const d = Z.mung_grunt;
    const mult = (this.mode === 'endless' ? (this.endlessMult || 1) : 1);
    z.type = 'mung_grunt'; z.def = d; z.zclass = 'normal';
    z.maxHp = Math.round(d.hp * this.hpScale * mult);
    z.hp = Math.round(z.maxHp * .5);
    z.dmg = d.dmg * this.dmgScale * mult;
    z.speed = d.speed * this.speedScale;
    z.reborning = false; z.rebornDmg = 0;
    this.fx.ring(z.x, z.y - 40, 46, '#c9ff9a');
    this.fx.text(z.x, z.y - 80, '变成普通绿豆！', '#c9ff9a', 18);
    this.audio.sfx('plant');
  };

  B.onIceBulletHit = function (z, ownerP, b) {
    if (!z || z.dead || z.charm) return;
    z.iceHitCount = (z.iceHitCount || 0) + 1;
    if (z.iceHitCount >= 35) {
      z.iceHitCount = 0;
      const frozen = 2 * this.getControlFactor(z, { ignoreCloak: true });   // V1.3：冻结无视紫黑蛋披风
      if (frozen > 0) {
        z.freezeT = Math.max(z.freezeT || 0, frozen);
        this.fx.text(z.x, z.y - 80, '冻结 ' + frozen.toFixed(1) + 's！', '#bfe9ff', 20);
        this.fx.ring(z.x, z.y - 40, 40, '#bfe9ff');
        this.audio.sfx('magic');
      }
    }
  };

  B.onBulletHitDLC = function (z, b) {
    if (b.onHitSun) {
      this.addSun(b.onHitSun, z.x, z.y - 50, true);
      this.fx.text(z.x, z.y - 70, '+' + b.onHitSun + ' 烤鸡', '#ffd166', 14);
    }
  };

  /* ================================ 死亡 / 治疗 / 技能钩子 ================================ */
  const origKillZ = B.killZombie;
  B.killZombie = function (z) {
    if (!z || z.dead) return;
    const typ = z.type, cls = z.zclass;
    origKillZ.call(this, z);
    if (this.onWangdaZombieKilled) this.onWangdaZombieKilled(z, typ, cls);
    if (z.def.special === 'fenghao') { /* nothing extra */ }
  };

  const origKillP = B.killPlant;
  B.killPlant = function (p, burned, silent) {
    if (!p || p.dead) return;
    // 怪稻基德变身的稻被吃掉 → 变回基德并换格
    if (p.kaijiInfo && p.kaijiInfo.form === 'transformed' && p.hp <= 0) {
      if (this.revertKaiji(p)) return;
    }
    const wasSpicy = p.type === 'rice_spicy';
    const spicyTea = p.spicyTea;
    const dmgOwner = p.leftByZombie;
    origKillP.call(this, p, burned, silent);
    if (wasSpicy) {
      const rows = spicyTea ? [p.row - 1, p.row, p.row + 1].filter(r => r >= 0 && r < G.rows) : [p.row];
      if (!this.fireZones) this.fireZones = [];
      this.fireZones.push({ rows, t: 6, tick: 0, dmg: spicyTea ? 90 : 75 });
      if (spicyTea) this.addSun(100, p.cx, p.cy - 30); else { }
      this.audio.sfx('boom'); this.shake(6);
    }
    if (this.onWangdaPlantKilled) this.onWangdaPlantKilled(p);
    if (this.sun < 0) this.sun = 0;
  };

  const origDamagePlant = B.damagePlant;
  B.damagePlant = function (p, dmg, opts) {
    if (!p || p.dead || dmg <= 0) return;
    opts = opts || {};
    if (p.layer === 'base') return;                               // 倒灌底座不会受伤（只能百草枯）
    if (p.def.immune || p.def.untargetable) return;               // 爆稻 / 神农的绿豆
    if (p.teaDRT > 0) dmg *= 0.5;                                // 冰红茶后 0.5 秒减伤
    if (p.wdHurt > 0 && !opts.scold) { /* 受伤期间不能回血，仍可受伤 */ }
    const wasChicken = p.type === 'wangda_chicken';
    // 烤鸡被吃：在 base killPlant 之前给 eater 永久 buff（+500% 生命 / +200% 攻击）
    if (wasChicken && p.hp <= dmg && opts.attacker && !p.buffGiven) {
      const z = opts.attacker;
      if (z && !z.dead && z.zclass !== 'bigBoss' && z.zclass !== 'miniBoss') {
        z.chickenAte = true;
        z.maxHp = Math.round((z.maxHp || 1) * 6); z.hp = z.maxHp; z.dmg *= 3;
        p.buffGiven = true;
        this.fx.text(z.x, z.y - 90, '生命×6 攻击×3！', '#ff9e6b', 20);
      }
    }
    origDamagePlant.call(this, p, dmg, opts);
  };

  // 王大的课堂计数在 damageZombie 之后的钩子
  const origAfter = B.afterZombieDamage;
  B.afterZombieDamage = function (z, dmg, opts) {
    if (origAfter) origAfter.call(this, z, dmg, opts);
    if (this.onWangdaAfterDamage) this.onWangdaAfterDamage(z, dmg, opts || {});
  };

  // 闪避 / 新精英钩子
  const origBefore = B.beforeZombieDamage;
  B.beforeZombieDamage = function (z, dmg, opts) {
    if (origBefore && origBefore.call(this, z, dmg, opts) === false) return false;
    if (z.def.special === 'xiaohuangche' && this.xiaohuangcheDodge) { if (this.xiaohuangcheDodge(z, dmg, opts)) return false; }
    if (z.def.special === 'fenghao' && this.fenghaoOnHit) this.fenghaoOnHit(z, dmg, opts);
    return true;
  };

  B.xiaohuangcheDodge = function (z, dmg, opts) {
    if ((z.dodgeCd || 0) > 0 || opts.ignoreInvuln) return false;
    if (Math.random() >= 0.3) return false;
    z.dodgeCd = 6;
    const dir = Math.random() < .5 ? -1 : 1;
    let nr = z.row + dir; if (nr < 0) nr = z.row + 1; else if (nr >= G.rows) nr = z.row - 1;
    z.row = nr; z.x = Math.max(G.x - 20, z.x - G.cw); z.y = this.zombieY(z);
    this.fx.text(z.x, z.y - 90, '闪避！', '#8fe3ff', 20);
    this.addBullet({ x: z.x - 30, y: z.y - 60, vx: -480, vy: 0, row: z.row, dmg: 45, type: 'sword', sword: true, fromZombie: true });
    this.audio.sfx('whistle');
    return true;
  };

  B.fenghaoOnHit = function (z, dmg, opts) {
    if (!z.rings || z.rings <= 0) return;
    z.rings--;
    const p = opts.fromPlant;
    if (p && !p.dead) { this.damagePlant(p, 70, { source: 'ring', silent: false }); this.fx.ring(z.x, z.y - 50, 40, '#ffb03a'); }
  };

  const origSpawn = B.spawnZombie;
  B.spawnZombie = function (type, row, opts) {
    opts = opts || {};
    const z = origSpawn.call(this, type, row, opts);
    if (!z) return z;
    if (opts.hpMul) { z.maxHp = Math.round(z.maxHp * opts.hpMul); z.hp = z.maxHp; }
    if (opts.dmgMul) z.dmg *= opts.dmgMul;
    if (opts.speedMul) z.speed *= opts.speedMul;
    if (opts.hitShield) z.hitShield = opts.hitShield;
    if (opts.ctrlResist != null) z.ctrlResist = opts.ctrlResist;
    if (type === 'wangda') this.initWangda && this.initWangda(z, opts);
    if (type === 'wangda_egg') { z.chargeT = 0; z.eggCharge = 0; }
    if (z.def && z.def.rings && z.rings == null) z.rings = z.def.rings;
    return z;
  };

  const origSpawnPanda = B.spawnPanda;
  B.spawnPanda = function (p, atk, forcedX, forcedRow) {
    origSpawnPanda.call(this, p, atk, forcedX, forcedRow);
    const pd = this.pandas[this.pandas.length - 1];
    if (pd) { pd.owner = p; pd.dmg = atk && atk.dmg ? atk.dmg : (p && p.def && p.def.atk && p.def.atk.dmg) || 300; }
  };

  /* ================================ 点击移动霸稻 / 拖动喂食稻灌行者 ================================ */
  const origDown = B.onPointerDown;
  B.onPointerDown = function (e) {
    if (this.state !== 'playing' || this.paused) return;
    const pos = this.pointerPos(e);
    if (this.movingOverlord) {
      const cell = this.cellUnder(pos.x, pos.y);
      if (cell) this.moveOverlord(this.movingOverlord, cell.col, cell.row);
      this.movingOverlord = null;
      return;
    }
    if (!this.selectedCard && this.selectedTool !== 'shovel' && !this.drag) {
      const pt = this.plantAtPointer(pos.x, pos.y);
      if (pt && pt.type === 'rice_overlord') { this.movingOverlord = pt; this.toast('点击目标地格：将霸稻移动过去（覆盖到的水稻会被吃掉）', '#ffd166', 1.8); return; }
      // 稻灌行者噬稻模式：拖动已有水稻
      const reaver = this.plants.find(q => !q.dead && q.type === 'rice_reaver');
      if (reaver && pt && !pt.dead && pt.layer === 'main' && pt.type !== 'rice_reaver' && pt.type !== 'rice_overlord') {
        this.dragAbsorb = { plant: pt, x: pos.x, y: pos.y };
        this.drag = { kind: 'absorb', x: pos.x, y: pos.y, moved: false, sx: pos.x, sy: pos.y };
        return;
      }
    }
    return origDown.call(this, e);
  };

  B.moveOverlord = function (p, col, row) {
    if (!p || p.dead) return;
    if (col < 1 || col > G.cols - 2 || row < 1 || row > G.rows - 2) { this.toast('霸稻需要完整的 3×3 区域', '#ff9b9b', 1.2); return; }
    const eaten = [];
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const c = col + dc, r = row + dr;
      const q = this.plantAt(c, r, 'main');
      if (q && q !== p) eaten.push(q);
    }
    eaten.forEach(q => {
      if (q.layer === 'main' && q.shieldRef) q.shieldRef.dead = true;
      this.removePlant(q, true);
      p.absorbCount = (p.absorbCount || 0) + 1;
      p.absorbBonus = 1 + 0.07 * p.absorbCount;
      p.maxHp = Math.round(p.maxHp * 1.05); p.hp = Math.round(p.hp * 1.05);
    });
    p.col = col; p.row = row; p.cx = G.cx(col); p.cy = G.cy(row); p.x = p.cx; p.y = p.cy;
    this.fx.ring(p.cx, p.cy, 100, '#ffd166');
    if (eaten.length && this.cards && this.plants.some(q => !q.dead && q.type === 'warrior_rice')) {
      // V1.3：霸稻与战神稻同场时，霸稻吃掉的水稻会缩短战神稻卡牌冷却
      this.cards.forEach(c => { if (c.id === 'warrior_rice' && c.cd > 0) c.cd = Math.max(0, c.cd - 1.5 * eaten.length); });
    }
    this.fx.text(p.cx, p.cy - 80, eaten.length ? ('吃掉 ' + eaten.length + ' 株！攻击+' + (eaten.length * 7) + '%') : '移动完成', '#ffd166', 20);
    this.audio.sfx('magic');
  };

  const origMove = B.onPointerMove;
  B.onPointerMove = function (e) {
    if (this.drag && this.drag.kind === 'absorb') {
      const pos = this.pointerPos(e); this.drag.x = pos.x; this.drag.y = pos.y;
      if (Math.hypot(pos.x - this.drag.sx, pos.y - this.drag.sy) > 5) this.drag.moved = true;
      this.hoverCell = this.cellUnder(pos.x, pos.y);
      return;
    }
    return origMove.call(this, e);
  };

  const origUp = B.onPointerUp;
  B.onPointerUp = function (e) {
    if (this.drag && this.drag.kind === 'absorb') {
      const pos = this.pointerPos(e);
      const d = this.drag; this.drag = null;
      if (!d.moved) return;
      const rp = this.plants.find(q => !q.dead && q.type === 'rice_reaver' && Math.abs(q.cx - pos.x) < G.cw * .7 && Math.abs(q.cy - pos.y) < G.ch * .7);
      const src = this.dragAbsorb && this.dragAbsorb.plant; this.dragAbsorb = null;
      if (rp && src && !src.dead) {
        if ((rp.absorbCount || 0) >= 12) { this.toast('稻灌行者最多吸收 12 个', '#ffd166', 1.2); return; }
        rp.absorbCount = (rp.absorbCount || 0) + 1;
        rp.absorbBonus = 1 + 0.2 * rp.absorbCount;
        if (src.layer === 'main' && src.shieldRef) src.shieldRef.dead = true;
        this.removePlant(src, true);
        this.fx.ring(rp.cx, rp.cy, 60, '#ffd166');
        this.fx.text(rp.cx, rp.cy - 60, '吸收 ' + rp.absorbCount + '/12', '#ffd166', 18);
        this.audio.sfx('magic');
      } else this.toast('把水稻拖到稻灌行者身上', '#ffd166', 1.2);
      return;
    }
    return origUp.call(this, e);
  };

  /* ================================ 每帧 DLC 更新（火区 / 王大王计时 / 字幕雨） ================================ */
  B.dlcUpdate = function (dt) {
    if (this.zombieSkillBanT > 0) this.zombieSkillBanT = Math.max(0, this.zombieSkillBanT - dt);
    if (this.zombieVulnT > 0) this.zombieVulnT = Math.max(0, this.zombieVulnT - dt);
    if (this.wordRainT > 0) this.wordRainT = Math.max(0, this.wordRainT - dt);
    if (this.fireZones && this.fireZones.length) {
      for (let i = this.fireZones.length - 1; i >= 0; i--) {
        const f = this.fireZones[i]; f.t -= dt; f.tick += dt;
        if (f.tick >= .25) { f.tick = 0; f.rows.forEach(r => this.zombies.forEach(z => { if (!z.dead && !z.charm && z.row === r) this.damageZombie(z, f.dmg, {}); })); this.fx && null; }
        if (f.t <= 0) this.fireZones.splice(i, 1);
      }
    }
    // 几何学：区域外昏睡；课堂打盹用 wdNapT（0.5s）；两者合并为 wdSleep
    for (const p of this.plants) {
      if (p.dead) continue;
      if (this.wangdaZoneActive && this.wangdaZone) p.wdZoneSleep = !this.wangdaZone.has(p.col + ',' + p.row);
      else p.wdZoneSleep = false;
      p.wdSleep = (p.wdNapT > 0) || !!p.wdZoneSleep;
    }
    // 王打的大烤鸡：本行绿豆看到它 → +100% 攻击、+300% 攻速、-50% 生命上限（Boss 无效）
    if (this.plants.some(p => !p.dead && p.type === 'wangda_chicken') || this.zombies.some(z => z.chickenSeen)) {
      for (const z of this.zombies) {
        if (z.dead || z.charm) continue;
        const boss = z.zclass === 'bigBoss' || z.zclass === 'miniBoss';
        const see = !boss && this.plants.some(p => !p.dead && p.type === 'wangda_chicken' && p.row === z.row);
        if (see && !z.chickenSeen) {
          z.chickenSeen = true; z.chickenAte = false;
          z.maxHp = Math.max(1, Math.round(z.maxHp * .5)); z.hp = Math.min(z.hp, z.maxHp);
          z.dmg *= 2; z.eatRateMul = .25;
          this.fx.text(z.x, z.y - 86, '看到大烤鸡！', '#ffb03a', 16);
        } else if (!see && z.chickenSeen && !z.chickenAte) {
          z.chickenSeen = false;
          z.maxHp = Math.max(1, Math.round(z.maxHp * 2)); z.hp = Math.min(z.hp, z.maxHp);
          z.dmg /= 2; z.eatRateMul = 1;
          this.fx.text(z.x, z.y - 86, '烤鸡没了…', '#c9c9c9', 13);
        }
      }
    }
    if (this.wangdaClassActive || this.wangdaBreakActive) { /* handled by AI */ }
  };

  B.wordRain = function (sec) {
    this.wordRainT = sec || 20;
    this.toast('满屏“绿豆”字幕雨！', '#ffd166', 1.8);
    this.audio.sfx('magic');
  };

  B.drawWordRain = function (ctx) {
    if (this.wordRainT <= 0) return;
    ctx.save();
    ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
    const t = this.realT;
    for (let i = 0; i < 26; i++) {
      const x = ((i * 173 + t * (90 + (i % 5) * 30)) % (SG.W + 200)) - 100;
      const y = 120 + ((i * 67) % 520);
      ctx.globalAlpha = .18 + .1 * Math.sin(t * 2 + i);
      ctx.fillStyle = i % 3 ? '#8ed44f' : '#ffd166';
      ctx.fillText('绿豆', x, y);
    }
    ctx.restore();
  };
})(window.SG);
