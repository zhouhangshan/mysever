/* =========================================================================
 * 神农大战绿豆 · V1.5.0 核心战斗扩展
 * 稻三（水稻缠绕 / 暗器贯穿 / 昊天锤）与重做后的仁德之盾
 * 在 v13_boss.js 之后、hud.js 之前加载。
 * ========================================================================= */
(function (SG) {
  'use strict';
  const B = SG.Battle.prototype, G = SG.GRID;

  /* ======================================================================
   * 一、仁德之盾：+25% 攻速 / +15% 伤害
   * ====================================================================== */
  function protectedByShield(p) {
    if (!p || p.layer !== 'main') return null;
    const sh = p.shieldRef;
    return (sh && !sh.dead && sh.type === 'rende_shield') ? sh : null;
  }

  const origPlantRate = B.plantRate;
  B.plantRate = function (p) {
    let r = origPlantRate.call(this, p);
    if (protectedByShield(p)) r *= 1.25;
    return r;
  };

  const origPlantDamage = B.plantDamage;
  B.plantDamage = function (p) {
    let d = origPlantDamage.call(this, p);
    if (protectedByShield(p)) d *= 1.15;
    return d;
  };

  /* ======================================================================
   * 二、仁德之盾：其他水稻造成伤害 → 100:1 回盾（每秒上限 5%）
   * engine.damageZombie 会在真实扣血后调用 onPlantDamageDealt。
   * 每一个在场的仁德之盾各自独立计算回复量与每秒上限；溢出伤害不计。
   * ====================================================================== */
  B.onPlantDamageDealt = function (fromPlant, dmg, z, opts) {
    if (!fromPlant || fromPlant.type === 'rende_shield') return;
    if (!(dmg > 0)) return;
    this.healShieldsByRiceDamage(dmg);
  };

  B.healShieldsByRiceDamage = function (dmg) {
    if (!(dmg > 0)) return 0;
    const now = this.t || 0;
    let total = 0;
    for (const sh of this.plants) {
      if (sh.dead || sh.type !== 'rende_shield' || sh.layer !== 'shield') continue;
      if (sh.hp >= sh.maxHp - 1e-6) continue;
      // 每秒回复量不超过该盾所提供护盾值（自身最大生命值）的 5%。
      const cap = sh.maxHp * 0.05;
      if (sh.v15HealAt == null || now - sh.v15HealAt >= 1) {
        sh.v15HealAt = now;
        sh.v15HealUsed = 0;
      }
      const used = sh.v15HealUsed || 0;
      const heal = Math.min(dmg / 100, Math.max(0, cap - used), sh.maxHp - sh.hp);
      if (heal <= 0) continue;
      sh.hp += heal;
      sh.v15HealUsed = used + heal;
      sh.v15HealTotal = (sh.v15HealTotal || 0) + heal;
      total += heal;
      if (heal >= 1) {
        this.fx.text(sh.cx + (Math.random() * 10 - 5), sh.cy - 54, '+' + Math.round(heal), '#9df0b5', 13);
        this.fx.ring(sh.cx, sh.cy, 26, 'rgba(160,240,150,.35)');
      }
    }
    return total;
  };

  /* ======================================================================
   * 三、稻三：按距离切换的三形态
   * 技能优先级：三（昊天锤）> 二（暗器贯穿）> 一（水稻缠绕）
   * 三种形态的冷却独立；根据“最近目标距离”决定当前形态，该形态冷却中时
   * 不会降级去释放低优先级技能。
   * ====================================================================== */
  const origUpdatePlantAttack = B.updatePlantAttack;
  B.updatePlantAttack = function (p, atk, dt) {
    if (atk && atk.kind === 'daosan') return this.updateDaosanPlant(p, atk, dt);
    return origUpdatePlantAttack.apply(this, arguments);
  };

  B.updateDaosanPlant = function (p, atk, dt) {
    const f = p.facing || 1, cw = G.cw;
    p.dsCd1 = Math.max(0, (p.dsCd1 || 0) - dt);
    p.dsCd2 = Math.max(0, (p.dsCd2 || 0) - dt);
    p.dsCd3 = Math.max(0, (p.dsCd3 || 0) - dt);

    // 只处理正前方同排的绿豆；幽灵对远程形态不可见，但昊天锤是近战，可以命中。
    const hammerTargets = [];
    let nearest = null, nearestD = Infinity;
    for (const z of this.zombies) {
      if (z.dead || z.charm || z.isEgg || z.untargetableT > 0 || z.air) continue;
      if (z.row !== p.row) continue;
      if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) continue;
      const d = (z.x - p.cx) * f;
      if (d <= -20) continue;
      if (d <= cw) hammerTargets.push(z);
      if (z.def.ghost && !z.reborning) continue;   // 远程形态看不见幽灵
      if (d < nearestD) { nearestD = d; nearest = z; }
    }

    const s1 = atk.s1 || {}, s2 = atk.s2 || {}, s3 = atk.s3 || {};
    const range2 = (s2.rangeCells || 3) * cw;

    // 技能三：前方 1 格内有目标（同排）→ 昊天锤
    if (hammerTargets.length) {
      if (p.dsCd3 > 0) return;
      p.dsCd3 = s3.cd || 1.4;
      p.fire = 1;
      this.daosanHammer(p, s3);
      return;
    }
    if (!nearest) return;
    // 技能二：前方 3 格内（且不在 1 格内）→ 暗器贯穿
    if (nearestD <= range2) {
      if (p.dsCd2 > 0) return;
      p.dsCd2 = s2.cd || 2.4;
      p.fire = 1;
      this.daosanDart(p, s2);
      return;
    }
    // 技能一：前方 3 格以外的最近目标 → 水稻缠绕
    if (p.dsCd1 > 0) return;
    p.dsCd1 = s1.cd || 8;
    p.fire = 1;
    this.daosanBind(p, nearest, s1);
  };

  /* 技能三：昊天锤。命中正前方一格（前方 1 格内 × 上下相邻行，共 3 行 × 前方 1 格宽）。 */
  B.daosanHammer = function (p, s3) {
    const f = p.facing || 1, cw = G.cw;
    const rows = s3.rows == null ? 1 : s3.rows;
    const targets = this.zombies.filter(z => {
      if (z.dead || z.charm || z.isEgg || z.untargetableT > 0 || z.air) return false;
      if (Math.abs(z.row - p.row) > rows) return false;
      if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) return false;
      const d = (z.x - p.cx) * f;
      return d > -20 && d <= cw;
    });
    const dmg = (s3.dmg || 170) * this.plantDamage(p);
    targets.forEach(z => this.damageZombie(z, dmg, { fromPlant: p }));
    const hx = p.cx + f * (cw * .58);
    this.fx.ring(hx, p.cy - 6, 50, '#ffe08a');
    this.fx.ring(hx, p.cy - 6, 28, 'rgba(255,255,255,.75)');
    this.fx.spark(hx, p.cy - 22, '#ffe08a');
    if (Math.random() < .3) this.fx.text(p.cx + f * 28, p.cy - 64, '昊天锤', '#ffd166', 14);
    this.audio.sfx('smash');
    this.shake(3);
    return targets.length;
  };

  /* 技能二：暗器贯穿。仅正前方 3 格内，贯穿路径上的所有敌人。 */
  B.daosanDart = function (p, s2) {
    const f = p.facing || 1, cw = G.cw;
    const speed = s2.speed || 760;
    const range = (s2.rangeCells || 3) * cw;
    const b = this.addBullet({
      x: p.cx + 18 * f, y: p.cy - 24, vx: speed * f, vy: 0, row: p.row,
      dmg: (s2.dmg || 130) * this.plantDamage(p), type: 'daosan', projType: 'daosan',
      pierce: 99, ownerP: p, fromPlant: p, facing: f,
    });
    // maxX/minX：弹道只到前方 3 格；engine 会在到达端点后完成本帧碰撞并移除。
    if (f === 1) b.maxX = p.cx + range; else b.minX = p.cx - range;
    this.fx.spark(p.cx + 22 * f, p.cy - 24, '#ffe08a');
    this.audio.sfx('shoot');
    return b;
  };

  /* 技能一：水稻缠绕。控制 1.5 秒；每 0.5 秒 5% 最大生命，总伤不超过 550。 */
  B.daosanBind = function (p, z, s1) {
    const bind = s1.bind || 1.5;
    const tick = s1.tick || 0.5;
    const pct = s1.pct == null ? 0.05 : s1.pct;
    const cap = s1.cap == null ? 550 : s1.cap;
    if (this.getControlFactor) {
      const cf = this.getControlFactor(z);
      if (cf > 0) z.stun = Math.max(z.stun || 0, bind * cf);
    }
    this.fx.ring(z.x, z.y - 42, 46, '#a8f0b0');
    this.fx.ring(z.x, z.y - 42, 26, 'rgba(160,255,170,.7)');
    this.fx.text(z.x, z.y - 86, '水稻缠绕', '#a8f0b0', 16);
    this.fx.spawn({ x: z.x, y: z.y - 30, vx: 0, vy: -50, life: bind, size: 7, color: '#a8f0b0', shape: 'star', gravity: 0 });
    this.audio.sfx('magic');
    let budget = cap;
    const n = Math.max(1, Math.round(bind / tick));
    for (let i = 1; i <= n; i++) {
      this.after(i * tick, () => {
        if (this.destroyed || this.state !== 'playing') return;
        if (!z || z.dead || z.charm) return;
        if (budget <= 0) return;
        const want = Math.min(z.maxHp * pct, budget);
        if (!(want > 0)) return;
        const hp0 = z.hp;
        this.damageZombie(z, want, { fromPlant: p });
        // 只有实际扣掉的生命才计入 550 总上限（格挡 / 虚化 / 闪避不消耗预算）。
        const actual = Math.min(want, Math.max(0, hp0 - z.hp));
        budget -= actual;
        this.fx.ring(z.x, z.y - 24, 30, '#9fe870');
      });
    }
    return z;
  };
})(window.SG);
