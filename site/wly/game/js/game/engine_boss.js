/* =========================================================================
 * 神农大战绿豆 · 特殊僵尸 / Boss AI（挂在 engine v2 的钩子上）
 * 包含：神威绿豆（伤害钩子在 engine）、大风车、胜喵、五条豆、杰合鸟、绿豆博士、
 *      车车菌（三阶段）、黄豆、秧歌S豆、神威大绿豆（三阶段）、彩蛋
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID;
  const B = SG.Battle.prototype;

  function entryOf(battle, z) {
    return battle.bosses.find(b => b.z === z);
  }
  function pickPlantInRow(battle, row, minCol) {
    const list = battle.plants.filter(p => !p.dead && p.layer === 'main' && p.row === row && (minCol == null || p.col >= minCol));
    return list.length ? U.pick(list) : null;
  }

  /* ------------------------------ 默认移动/啃食 ------------------------------ */
  B.zombieDefaultMove = function (z, dt, speed) {
    if (z.stun > 0) return;
    const pd = this.pandas.find(pd => pd.landed && pd.row === z.row && z.x - pd.x < 60 && z.x - pd.x > -10);
    if (pd) {
      z.state = 'eat'; z.eatT += dt;
      if (z.eatT >= (z.def.eatInterval || 1) * (z.eatRateMul || 1)) { z.eatT = 0; pd.hp -= z.dmg * 8; if (pd.hp <= 0) this.pandas.splice(this.pandas.indexOf(pd), 1); }
      return;
    }
    const target = this.findTargetPlant(z);
    z.target = target;
    if (target && z.x <= target.cx + 46) {
      z.state = 'eat'; z.eatT += dt;
      if (z.eatT >= (z.def.eatInterval || 1) * (z.eatRateMul || 1)) {
        z.eatT = 0;
        this.damagePlant(target, z.dmg, { source: 'zombie', attacker: z });
        this.fx.hit(target.cx + 10, target.cy + 6, '#c0392b');
        this.audio.sfx('splat');
      }
      return;
    }
    z.state = 'walk';
    z.x -= speed * dt;
  };

  /* =============================== 普通特殊 AI =============================== */
  B.giantAI = function (z, dt) {
    if (z.smashPhase > 0) {
      z.smashPhase -= dt;
      if (z.smashPhase <= 0) {
        const t = z.target;
        if (t && !t.dead) {
          this.damagePlant(t, 999999, { source: 'smash' });
          this.fx.explode(t.cx, t.cy, 60, '#ffb03a');
        }
        this.shake(14);
        this.audio.sfx('smash');
        z.smashT = .8;
        z.state = 'walk';
      }
      return;
    }
    if (z.smashT > 0) { z.smashT -= dt; return; }
    if (z.stun > 0) return;
    const target = this.findTargetPlant(z);
    z.target = target;
    if (target && z.x <= target.cx + 70) {
      z.smashPhase = 1.0; z.state = 'smash';
      this.audio.sfx('horn');
      return;
    }
    z.x -= this.zombieSpeed(z) * dt;
  };

  B.shengmiaoAI = function (z, dt) {
    z.abilityCd -= dt;
    if (z.abilityCd <= 0) {
      z.abilityCd = 8;
      const list = this.plantsInRow(z.row).filter(p => p.layer === 'main' && p.cx < z.x && p.cx > z.x - 420);
      list.forEach(p => {
        this.damagePlant(p, 30 * this.dmgScale, { source: 'steam' });
        for (let i = 0; i < 4; i++) this.fx.steam(p.cx + U.rand(-16, 16), p.cy);
      });
      if (list.length) {
        this.audio.sfx('slap');
        this.toast('胜喵：嘶——（蒸汽）', '#ffb0a0', 1.4);
        this.shake(4);
      }
    }
    this.zombieDefaultMove(z, dt, this.zombieSpeed(z));
  };

  B.eggDoctorAI = function (z, dt) {
    z.abilityCd = (z.abilityCd || 0) - dt;
    if (z.abilityCd <= 0) {
      z.abilityCd = 1.6;
      this.addBullet({ x: z.x - 20, y: z.y - 90, vx: -260, vy: -60, row: z.row, dmg: 0, type: 'mungShot', harm: false });
      this.fx.steam(z.x - 20, z.y - 90);
    }
    z.walkPhase += dt;
  };

  B.eggDjAI = function (z, dt) {
    z.walkPhase += dt * 2;
    if (Math.random() < dt * 2) {
      this.fx.spawn({ x: z.x + U.rand(-40, 40), y: z.y - U.rand(20, 100), vx: U.rand(-20, 20), vy: -40, life: .8, size: 5, color: U.pick(['#ff8ad8', '#9be7ff', '#ffe066']), shape: 'star', drag: .98 });
    }
  };

  /* =============================== 五条豆 =============================== */
  B.wutiaoAI = function (z, dt) {
    if (z.curse > 0 && z.hp < z.maxHp) {
      const heal = z.maxHp * 0.02 * dt;
      z.hp = Math.min(z.maxHp, z.hp + heal);
      z.curse = Math.max(0, z.curse - dt * 1.4);
      if (z.curse <= 0) {
        z.curse = 0;
        this.fx.text(z.x, z.y - 110, '咒力耗尽', '#c9a0ff', 18);
        this.toast('五条豆咒力耗尽：失去全部术式！', '#c9a0ff', 1.8);
      }
    }
    if (z.curse <= 0) { this.zombieDefaultMove(z, dt, this.zombieSpeed(z)); return; }
    // 虚式·茈：走到第 4 格（col 3）停下蓄力 10 秒
    if (!z.charged && !z.charging && z.x <= G.cx(3) + 8) {
      z.charging = true;
      z.chargeT = 10;
      this.announceWave('五条豆：虚式·茈 蓄力！', true);
      this.toast('10 秒后释放[虚式·茈]，根据剩余咒力决定范围！', '#c9a0ff', 2.6);
      this.audio.sfx('bossRoar');
      this.shake(8);
    }
    if (z.charging) {
      z.chargeT -= dt;
      if (Math.random() < dt * 8) this.fx.ring(z.x, z.y - 50, 40 + Math.random() * 20, '#c9a0ff');
      if (z.chargeT <= 0) {
        z.charging = false; z.charged = true;
        const r = z.curse / (z.curseMax || 100);
        let rowsCount = 0;
        if (r >= 0.999) rowsCount = 5;
        else if (r >= 0.7) rowsCount = 3;
        else if (r >= 0.4) rowsCount = 1;
        let rows = [];
        if (rowsCount === 5) rows = [0, 1, 2, 3, 4];
        else if (rowsCount === 3) rows = [z.row - 1, z.row, z.row + 1].filter(x => x >= 0 && x < G.rows);
        else if (rowsCount === 1) rows = [z.row];
        if (rows.length) {
          this.announceWave('虚 式 · 茈', true);
          this.shake(18);
          this.flash('#c9a0ff', .5);
          this.audio.sfx('boom');
          rows.forEach(row => {
            this.beams = this.beams || [];
            this.beams.push({ x1: z.x - 20, y1: G.cy(row) - 10, x2: -40, y2: G.cy(row) - 10, t: .5, color: '#c9a0ff' });
            this.plantsInRow(row).forEach(p => {
              if (p.layer === 'base') return;
              if (p.cx < z.x) this.damagePlant(p, 9999, { source: 'void' });
            });
            for (let i = 0; i < 8; i++) this.fx.spark(U.rand(200, z.x), G.cy(row) + U.rand(-20, 20), '#c9a0ff');
          });
        } else {
          this.toast('咒力不足，[虚式·茈] 未发动', '#9a9a9a', 1.6);
        }
        z.curse = 0;
        this.toast('五条豆咒力清零', '#c9a0ff', 1.4);
      }
      return;
    }
    this.zombieDefaultMove(z, dt, this.zombieSpeed(z));
  };

  // 弹幕拦截：五条豆（无下限）与秧歌S豆（弹幕转化）
  B.consumeBulletByBoss = function (b) {
    if (b.fromZombie) return false;
    for (const z of this.zombies) {
      if (z.dead || z.charm) continue;
      if (z.def.special === 'wutiao' && z.curse > 0) {
        if (z.row === b.row && !b.lob && b.x < z.x && z.x - b.x < G.cw * 2.2 && (b.vx || 0) > 0 &&
          Math.abs(b.y - (z.y - 60)) < G.ch * 1.1) {
          if (b.blockedBy !== z) {
            z.curse = Math.max(0, z.curse - 2);
            b.blockedBy = z;
            b.vx = 0; b.vy = 0;
            this.fx.spark(b.x, b.y, '#c9a0ff');
            if (z.curse <= 0) {
              this.toast('五条豆咒力耗尽！', '#c9a0ff', 1.4);
              return false;
            }
          }
          // 已停住的弹幕不再前进，但仍可伤害其他绿豆
          return false;
        }
      }
      if (z.def.special === 'boss_yangge') {
        if (z.row === b.row && !b.lob && b.x < z.x && z.x - b.x < G.cw * 2.3 && (b.vx || 0) > 0) {
          // 吸收弹幕
          b.removed = true;
          z.absorbCount = (z.absorbCount || 0) + 1;
          this.fx.ring(b.x, b.y, 24, '#ffd166');
          this.fx.spark(b.x, b.y, '#ffd166');
          if (z.phase >= 2) {
            const hurt = this.zombies.find(o => !o.dead && o !== z && !o.charm && o !== b && o.zclass !== 'boss' && o.zclass !== 'miniBoss' && o.row === z.row && Math.hypot(o.x - z.x, o.row - z.row) < 400 && o.hp < o.maxHp);
            if (hurt) {
              this.healZombie(hurt, hurt.maxHp * 0.05);
              this.fx.text(hurt.x, hurt.y - 70, '治疗', '#8ed44f', 14);
            } else if (Math.random() < 0.35) {
              this.spawnZombie(U.pick(SG.ZOMBIE_NORMAL_POOL), z.row, { x: Math.min(SG.W + 20, b.x + 30) });
            }
            if (z.absorbCount >= 8 && !z.tree) {
              z.tree = true;
              this.toast('秧歌S豆：黄金体验 · 树苗升起！', '#ffd166', 1.6);
              this.fx.ring(z.x, z.y - 40, 60, '#ffd166');
            }
          } else {
            // 第一阶段：弹幕被转化为随机绿豆
            if (!z._lastConvert || this.t - z._lastConvert > 0.75) {
              z._lastConvert = this.t;
              const id = U.pick(SG.ZOMBIE_NORMAL_POOL);
              const nz = this.spawnZombie(id, z.row, { x: Math.max(G.right, Math.min(SG.W, b.x + 40)) });
              if (nz) { nz.hp *= .6; nz.maxHp *= .6; }
              this.fx.text(b.x, b.y, '转化！', '#ffd166', 14);
            }
          }
          return true;
        }
      }
    }
    return false;
  };

  /* =============================== 杰合鸟 / 绿豆博士 =============================== */
  B.bossDoctorAI = function (z, dt, speed) {
    if (z.phase === 1 && z.hp <= z.maxHp * .6) { z.phase = 2; this.toast('绿豆博士：嘶——第二阶段！', '#c9a0ff', 1.6); }
    if (z.phase === 2 && z.hp <= z.maxHp * .3) { z.phase = 3; this.toast('绿豆博士：第三阶段！', '#c9a0ff', 1.6); }
    z.abilityCd -= dt;
    z.summonCd -= dt;
    if (z.abilityCd <= 0) {
      z.abilityCd = z.phase >= 2 ? 3.2 : 4.5;
      const targets = this.plantsInRow(z.row).filter(p => p.layer === 'main');
      if (targets.length) {
        const p = U.pick(targets);
        this.addBullet({ x: z.x - 30, y: z.y - 90, vx: -430, vy: 0, row: z.row, dmg: 45 * this.dmgScale, type: 'mungShot', fromZombie: true, targetX: p.cx });
        this.audio.sfx('lob');
      }
    }
    if (z.summonCd <= 0) {
      z.summonCd = z.phase >= 3 ? 7 : 11;
      for (let i = 0; i < 2; i++) this.spawnZombie('mung_grunt', U.randInt(0, G.rows - 1), { x: SG.W + U.rand(0, 120) });
      this.toast('绿豆博士：再招两个对照组。', '#c9a0ff', 1.6);
      this.fx.ring(z.x, z.y - 90, 80, '#c9a0ff');
    }
    if (z.phase >= 2) {
      z.lightCd = (z.lightCd || 6) - dt;
      if (z.lightCd <= 0) {
        z.lightCd = 6;
        const p = U.pick(this.plants.filter(p => p.layer === 'main')) || null;
        if (p) this.strikeLightning(p.col, p.row, { dmgRatio: .3 });
      }
    }
    this.zombieDefaultMove(z, dt, speed);
  };

  B.bossBirdAI = function (z, dt, speed) {
    if (z.phase === 1 && z.hp <= z.maxHp * .6) z.phase = 2;
    if (z.phase === 2 && z.hp <= z.maxHp * .3) z.phase = 3;
    z.abilityCd -= dt;
    z.summonCd -= dt;
    if (z.maxShield > 0) {
      z.shieldCd = (z.shieldCd || 0) - dt;
      if (z.shieldCd <= 0 && z.shield < z.maxShield) z.shield = Math.min(z.maxShield, z.shield + 80 * dt);
    }
    if (z.abilityCd <= 0) {
      z.abilityCd = z.phase >= 2 ? 3.4 : 4.6;
      for (let i = 0; i < 2; i++) {
        this.addBullet({ x: z.x - 20, y: z.y - 100 + U.rand(-20, 20), vx: -380, vy: U.rand(-40, 20), row: z.row, dmg: 30 * this.dmgScale, type: 'coin', fromZombie: true });
      }
      this.audio.sfx('coin');
    }
    if (z.summonCd <= 0) {
      z.summonCd = 10;
      for (let i = 0; i < 3; i++) this.spawnZombie('mung_grunt', U.randInt(0, G.rows - 1));
      this.toast('杰合鸟：撒！都给我撒！', '#ffd166', 1.6);
    }
    this.zombieDefaultMove(z, dt, speed);
  };

  /* =============================== 车车菌（大 Boss，三阶段） =============================== */
  B.restoreTeaAfterCheche = function () {
    this.teaCap = SG.TEA.MAX;
    this.teaDrop = SG.TEA.DROP;
    this.teaCdMax = SG.TEA.CD;
    this.teaTokenMode = false;
    this.plantSleepAll = false;
    this.plants.forEach(p => { p.sleep = false; p.wakeT = 0; });
    this.toast('冰红茶机制恢复！', '#ffd166', 2);
  };

  B.checheEnterPhase2 = function (z) {
    z.phase = 2; z.hp = z.maxHp; z.invuln = 1.2;
    this.plantSleepAll = true;
    this.plants.forEach(p => { p.sleep = true; p.wakeT = 0; });
    this.teaCdMax = 1;
    this.teaDrop = 0.2;
    this.teaTokenMode = true;
    this.teaCap = SG.TEA.MAX;
    this.spawnStop = true;
    z.summonCd = 3;
    z.abilityCd = 6;
    this.announceWave('车车菌 · 第二阶段', true);
    this.toast('全场水稻陷入昏睡！冰红茶兑换冷却 1s，掉落 20%', '#c9a0ff', 2.6);
    this.shake(16);
    this.flash('#b08aff', .3);
    this.audio.sfx('bossRoar');
    for (let i = 0; i < 12; i++) this.spawnZombie(U.pick(['mung_grunt', 'mung_grunt', 'mung_pot', 'mung_runner', 'mung_ghost']), U.randInt(0, G.rows - 1), { x: SG.W + U.rand(40, 260) });
  };

  B.checheEnterPhase3 = function (z) {
    z.phase = 3; z.hp = z.maxHp; z.invuln = 1.2;
    z.abilityCd = 5;
    z.teaRestored = false;
    this.plantSleepAll = false;
    this.plants.forEach(p => { p.sleep = false; if (p.wakeT > 0) p.wakeT = 0; });
    this.teaTokenMode = true;
    this.announceWave('车车菌 · 第三阶段', true);
    this.toast('点击分身会释放超级剑气；点击本体可恢复冰红茶机制！', '#ffd166', 3);
    this.shake(16);
    this.flash('#ffb0b0', .3);
    this.audio.sfx('bossRoar');
    // 4 个分身：每一行一个（本体所在行是本体，其余 4 行各一个分身）
    for (let r = 0; r < G.rows; r++) {
      if (r === z.row) continue;
      const nz = this.spawnZombie('cheche', r, { x: z.x, isClone: true, rawHp: true, hp: z.maxHp });
      if (nz) {
        nz.isClone = true;
        nz.phase = 3;
        nz.speed = 0;
        nz.hp = { value: 1 }; // placeholder, overridden below
        nz.hp = nz.maxHp;
        nz.invuln = 999999;
        nz.dmg = z.dmg;
      }
    }
    this.markClones && this.markClones(z);
  };

  B.huangdouAI = function (z, dt, speed) {
    z.abilityCd -= dt;
    if (z.abilityCd <= 0) {
      z.abilityCd = 6;
      if (Math.random() < 0.5) {
        // 主动技能 1：最右侧一列召唤五只青豆（每行一只）
        for (let r = 0; r < G.rows; r++) {
          const nz = this.spawnZombie('qingdou', r, { x: G.x + (G.cols - 1) * G.cw + G.cw / 2 });
          if (nz) {
            for (let i = 0; i < 5; i++) this.fx.spawn({ x: nz.x + U.rand(-16, 16), y: nz.y - U.rand(10, 70), vx: U.rand(-30, 30), vy: U.rand(-80, -20), life: .7, size: 5, color: '#b04aff', shape: 'star', glow: 1 });
          }
        }
        this.announceWave('黄豆：青豆列阵！', false);
        this.audio.sfx('magic');
      } else if (this.plants.some(p => !p.dead && p.layer === 'main' && p.type === 'rice_true')) {
        // V1.3：只要场上有「水稻」（rice_true），任何形式的岩浆都无法产生
        this.announceWave('水稻镇压 · 岩浆无法产生', false);
        this.toast('场上有「水稻」：岩浆无法产生', '#c9ff9a', 1.6);
        this.audio.sfx('magic');
        this.fx.ring(G.x + G.cw * 5, G.cy(2), 130, '#c9ff9a');
      } else {
        // 主动技能 2：三个随机格子变成岩浆
        let n = 0;
        for (let tries = 0; tries < 30 && n < 3; tries++) {
          const col = U.randInt(0, G.cols - 1), row = U.randInt(0, G.rows - 1);
          if (this.lavaCells.some(l => l.col === col && l.row === row)) continue;
          // 冰红茶后的水稻格可吸收岩浆，使这一格岩浆无法生成
          if (this.tryAbsorbLava && this.tryAbsorbLava(col, row)) { n++; continue; }
          this.lavaCells.push({ col, row, t: 8 });
          const x = G.cx(col), y = G.cy(row);
          for (let i = 0; i < 12; i++) this.fx.spawn({ x: x + U.rand(-30, 30), y: y + U.rand(-30, 30), vx: U.rand(-40, 40), vy: U.rand(-140, -40), life: .8, size: 6, color: '#b04aff', shape: 'star', glow: 1 });
          this.plantsAt(col, row).forEach(p => { if (p.layer !== 'base' && !(p.def && p.def.immune)) this.killPlant(p, true, true); });
          n++;
        }
        this.announceWave('黄豆：岩浆降临！', false);
        this.audio.sfx('boom');
        this.shake(8);
      }
    }
    this.zombieDefaultMove(z, dt, speed);
  };

  B.yanggeAI = function (z, dt, speed) {
    z.abilityCd -= dt;
    // 范围内（半径 2 格）攻击
    const targets = this.plants.filter(p => !p.dead && p.layer === 'main' && p.row === z.row && p.cx < z.x && z.x - p.cx <= G.cw * 2.05);
    if (targets.length) {
      z.state = 'eat';
      if (z.abilityCd <= 0) {
        z.abilityCd = 0.7;
        const p = targets.sort((a, b) => b.cx - a.cx)[0];
        this.damagePlant(p, z.dmg, { source: 'zombie', attacker: z });
        this.fx.hit(p.cx, p.cy, '#ffd166');
        this.audio.sfx('slap');
      }
      // 替身 [黄金体验] 攻击特效
      if (Math.random() < dt * 3) this.fx.ring(z.x - 30, z.y - 50, 40, 'rgba(255,214,90,.5)');
      return;
    }
    this.zombieDefaultMove(z, dt, speed);
  };

  B.bossChecheAI = function (z, dt) {
    z.y = this.zombieY(z);
    if (z.isClone) { z.walkPhase += dt; return; }
    if (z.phase === 1) {
      z.abilityCd -= dt;
      if (z.abilityCd <= 0) {
        z.abilityCd = 5;
        z.attackCount++;
        // 向随机水稻发射飞剑
        const target = pickPlantInRow(this, z.row);
        if (target) this.addBullet({ x: z.x - 50, y: this.zombieY(z) - 60, vx: -430, vy: 0, row: z.row, dmg: 60 * this.dmgScale, type: 'sword', sword: true, fromZombie: true });
        if (z.attackCount % 6 === 0) {
          for (let r = 0; r < G.rows; r++) {
            this.addBullet({ x: z.x - 50, y: G.cy(r) - 10, vx: -480, vy: 0, row: r, dmg: 60 * this.dmgScale, type: 'sword', sword: true, fromZombie: true });
          }
          this.toast('车车菌：万剑齐发！', '#ff9b6b', 1.4);
        }
        this.audio.sfx('shoot');
      }
      return;
    }
    if (z.phase === 2) {
      z.summonCd -= dt;
      if (z.summonCd <= 0) {
        z.summonCd = 7;
        for (let i = 0; i < 2; i++) this.spawnZombie(U.pick(['mung_grunt', 'mung_pot', 'mung_runner', 'mung_ghost']), U.randInt(0, G.rows - 1), { x: SG.W + U.rand(20, 120) });
      }
      z.drinkCd = (z.drinkCd || 8) - dt;
      if (z.drinkCd <= 0) {
        z.drinkCd = 9;
        if (this.teaTokens.length) {
          const tk = this.teaTokens.shift();
          this.healZombie(z, z.maxHp * 0.03);
          this.fx.text(tk.x, tk.y - 20, '抢饮 +3%', '#ff9b6b', 18);
          this.toast('车车菌抢走冰红茶，恢复 3% 生命！', '#ff9b6b', 1.4);
        } else if (this.tea > 0 && Math.random() < 0.4) {
          this.tea--;
          this.teaFlash = 1;
          this.healZombie(z, z.maxHp * 0.03);
          this.fx.text(z.x, z.y - 140, '偷喝 +3%', '#ff9b6b', 18);
          this.toast('车车菌从你手里偷走了一瓶冰红茶！', '#ff9b6b', 1.4);
        }
      }
      return;
    }
    if (z.phase === 3) {
      z.abilityCd -= dt;
      if (z.abilityCd <= 0) {
        z.abilityCd = 6;
        // 随机晕眩四棵水稻 + 2x2 区域剑气斩击
        const mains = this.plants.filter(p => !p.dead && p.layer === 'main');
        const stunList = U.sample(mains, 4);
        stunList.forEach(p => { p.stun = Math.max(p.stun || 0, 2); this.fx.ring(p.cx, p.cy, 28, '#ffd166'); });
        if (mains.length) {
          const p = U.pick(mains);
          const col0 = U.clamp(p.col, 0, G.cols - 2), row0 = U.clamp(p.row, 0, G.rows - 2);
          for (let dc = 0; dc < 2; dc++) for (let dr = 0; dr < 2; dr++) {
            const x = G.x + (col0 + dc) * G.cw, y = G.y + (row0 + dr) * G.ch;
            this.plantsAt(col0 + dc, row0 + dr).forEach(q => { if (q.layer !== 'base') this.damagePlant(q, 400 * this.dmgScale, { source: 'slash' }); });
            this.fx.ring(x + G.cw / 2, y + G.ch / 2, 70, '#ffd166');
            this.beams = this.beams || [];
            this.beams.push({ x1: x + G.cw, y1: y, x2: x, y2: y + G.ch, t: .3, color: '#ffd166' });
          }
          this.audio.sfx('smash');
          this.shake(10);
        }
      }
      return;
    }
  };

  B.markClones = function (z) {
    // 占位：分身已通过 isClone 标记
  };

  B.handleBossClick = function (x, y) {
    // 第三阶段：五只车车菌各占一行；以“所在行的垂直区域”为准，选最近的一只
    let best = null, bd = 1e9;
    for (const z of this.zombies) {
      if (z.dead || z.type !== 'cheche' || z.phase !== 3) continue;
      const cy = z.y - 55;
      if (Math.abs(x - z.x) > 62 || Math.abs(y - cy) > G.ch * .95) continue;
      const d = Math.abs(y - cy) + Math.abs(x - z.x) * .1;
      if (d < bd) { bd = d; best = z; }
    }
    if (!best) return false;
    const z = best;
    if (z.isClone) {
      // 分身：超级剑气秒杀该行水稻
      this.fx.lightning(z.x, z.y - 100, -20, G.cy(z.row) - 10, '#dff4ff');
      this.flash('#cfe4ff', .35);
      this.shake(14);
      this.audio.sfx('boom');
      this.plantsInRow(z.row).forEach(p => {
        if (p.layer === 'base') return;
        if (Math.random() < 0.5) this.fx.leaf(p.cx, p.cy, 6);
        this.damagePlant(p, 99999, { source: 'superSword' });
      });
      this.toast('车车菌分身：超级剑气！第 ' + (z.row + 1) + ' 行清空！', '#ff6b6b', 1.8);
      return true;
    }
    // 本体：不发动攻击，并恢复冰红茶机制
    if (!z.teaRestored) {
      z.teaRestored = true;
      this.restoreTeaAfterCheche();
    }
    return true;
  };

  /* =============================== 神威大绿豆（大 Boss，三阶段） =============================== */
  B.bossShenweiBigAI = function (z, dt) {
    z.y = this.zombieY(z);
    if (z.phase === 1) {
      // 不动；完美虚化在伤害钩子触发
      return;
    }
    if (z.phase === 2) {
      z.summonCd -= dt;
      if (z.summonCd <= 0) {
        z.summonCd = 30;
        const mains = this.plants.filter(p => !p.dead && p.layer === 'main' && p.col >= 2);
        if (mains.length) {
          const p = U.pick(mains);
          z.row = p.row; z.x = p.cx + 80; z.y = this.zombieY(z);
          this.fx.ring(z.x, z.y - 80, 100, '#c9a0ff');
          this.audio.sfx('magic');
          const n = U.randInt(1, 3);
          for (let i = 0; i < n; i++) {
            const id = U.pick(SG.ZOMBIE_ELITE_POOL);
            this.spawnZombie(id, z.row, { x: SG.W + U.rand(40, 160) });
          }
          this.toast('神威大绿豆瞬移并召唤了 ' + n + ' 只精英怪！', '#c9a0ff', 1.8);
        }
      }
      return;
    }
    if (z.phase === 3) {
      z.summonCd -= dt;
      if (z.summonCd <= 0) {
        z.summonCd = 30;
        this.shufflePlants();
        this.applyBomb(z);
        this.toast('神威大绿豆：重新排布 + 神威炸弹！', '#ff9b6b', 2);
      }
      return;
    }
  };

  B.shufflePlants = function () {
    const mains = this.plants.filter(p => !p.dead && p.layer === 'main');
    if (mains.length < 2) return;
    const cells = mains.map(p => ({ col: p.col, row: p.row }));
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    mains.forEach((p, idx) => {
      const oldCol = p.col, oldRow = p.row;
      const base = this.baseAt(oldCol, oldRow);
      const shield = p.shieldRef;
      const nc = cells[idx];
      p.col = nc.col; p.row = nc.row; p.cx = G.cx(nc.col); p.cy = G.cy(nc.row);
      if (base) { base.col = nc.col; base.row = nc.row; base.cx = p.cx; base.cy = p.cy; }
      if (shield) { shield.col = nc.col; shield.row = nc.row; shield.cx = p.cx; shield.cy = p.cy; }
    });
    this.fx.flash('#c9a0ff', .3);
    this.audio.sfx('magic');
    this.shake(10);
  };

  B.applyBomb = function (z) {
    const mains = this.plants.filter(p => !p.dead && p.layer === 'main' && p.bomb == null);
    if (!mains.length) return;
    const p = U.pick(mains);
    p.bomb = 5;
    this.toast('神威炸弹已安放在 ' + p.def.name + ' 上！用百草枯铲除可拆除！', '#ff6b4a', 2.6);
    this.audio.sfx('magic');
    this.fx.ring(p.cx, p.cy, 40, '#ff4a3a');
  };

  B.explodeBomb = function (p) {
    if (!p || p.dead) return;
    const bombed = p.bomb != null;
    p.bomb = null;
    const col = p.col, row = p.row;
    this.announceWave('神威炸弹引爆！', true);
    this.shake(18);
    this.flash('#ff8a5a', .4);
    this.audio.sfx('boom');
    let hit = 0;
    for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
      const c = col + dc, r = row + dr;
      if (c < 0 || c >= G.cols || r < 0 || r >= G.rows) continue;
      this.fx.explode(G.cx(c), G.cy(r), 55, '#ffb03a');
      this.plantsAt(c, r).forEach(q => {
        if (q.layer === 'base') return;
        if (q === p) { this.killPlant(q, true, true); hit++; return; }
        this.damagePlant(q, 600, { source: 'bomb' });
        hit++;
      });
    }
    // 炸弹成功引爆：给神威大绿豆回血
    const boss = this.bosses.find(b => b.z && !b.z.dead && b.z.def.special === 'boss_shenweibig');
    if (boss && bombed) {
      this.healZombie(boss.z, boss.z.maxHp * 0.05);
      this.fx.text(boss.z.x, boss.z.y - 150, '+5%', '#ff9b6b', 20);
    }
  };

  /* =============================== 伤害 / 死亡钩子 =============================== */
  B.beforeZombieDamage = function (z, dmg, opts) {
    opts = opts || {};
    if (z.isClone) return false;
    if (z.def.special === 'boss_cheche' && z.phase === 1 && !opts.ignoreInvuln && !opts.poison) {
      if (Math.random() < 0.3) {
        // 闪避：平移一格并发射飞剑
        const dir = Math.random() < .5 ? -1 : 1;
        let nr = z.row + dir;
        if (nr < 0) nr = z.row + 1; else if (nr >= G.rows) nr = z.row - 1;
        z.row = nr; z.y = this.zombieY(z);
        this.fx.text(z.x, z.y - 140, '闪避！', '#8fe3ff', 20);
        this.fx.ring(z.x, z.y - 60, 60, '#8fe3ff');
        this.audio.sfx('whistle');
        const target = pickPlantInRow(this, z.row);
        this.addBullet({ x: z.x - 50, y: z.y - 70, vx: -480, vy: 0, row: z.row, dmg: 60 * this.dmgScale, type: 'sword', sword: true, fromZombie: true });
        return false;
      }
    }
    if (z.def.special === 'boss_shenweibig' && z.phase === 1 && z.invuln > 0 && !opts.ignoreInvuln) return false;
    return true;
  };

  B.afterZombieDamage = function (z, dmg, opts) {
    if (z.def.special === 'boss_shenweibig' && z.phase === 1 && z.hp > 0) {
      z.hitCount = (z.hitCount || 0) + 1;
      if (z.hitCount >= 10) {
        z.hitCount = 0;
        z.invuln = 1.6;
        this.fx.text(z.x, z.y - 150, '反应！！！', '#fff', 26);
        this.fx.ring(z.x, z.y - 60, 80, '#c9a0ff');
        this.toast('神威大绿豆：完美虚化！', '#c9a0ff', 1.6);
        this.audio.sfx('pig');
        // 瞬移到最后一个造成伤害的水稻前，将其吸入神威空间并回血 10%（已损失生命）
        const p = z.lastPlant;
        if (p && !p.dead) {
          z.row = p.row; z.x = p.cx + 50; z.y = this.zombieY(z);
          this.fx.ring(p.cx, p.cy, 70, '#c9a0ff');
          this.fx.explode(p.cx, p.cy, 50, '#c9a0ff');
          this.text(p.cx, p.cy - 50, '神威空间！', '#c9a0ff', 18);
          this.removePlant(p, true);
          this.audio.sfx('boom');
        }
        const missing = z.maxHp - z.hp;
        this.healZombie(z, missing * 0.1);
      }
    }
    if (z.def.special === 'boss_huangdou' && z.hp > 0) {
      z.accumDmg = (z.accumDmg || 0) + dmg;
      if (z.accumDmg >= z.maxHp * 0.05) {
        z.accumDmg = 0;
        if (z.invuln <= 0) {
          z.invuln = 0.75;
          this.fx.text(z.x, z.y - 120, '无敌 0.75s', '#ffe08a', 16);
        }
      }
    }
    if (z.def.special === 'boss_yangge' && z.phase === 1 && z.hp > 0 && z.hp <= z.maxHp * 0.5) {
      z.phase = 2;
      this.toast('秧歌S豆：第二阶段！黄金体验会用弹幕治疗友军！', '#ffd166', 2.2);
      this.announceWave('秧歌S豆 · 黄金体验', true);
      this.fx.ring(z.x, z.y - 60, 80, '#ffd166');
      this.audio.sfx('bossRoar');
    }
  };

  B.onZombieInvulnHit = function (z, opts) {
    // 无敌期间被击中时的视觉反馈（如有需要）
  };

  B.onZombieZeroHp = function (z, opts) {
    if (z.def.special === 'boss_cheche') {
      if (z.isClone) return true;
      if (z.phase === 1) { this.checheEnterPhase2(z); return true; }
      if (z.phase === 2) { this.checheEnterPhase3(z); return true; }
      return false;
    }
    if (z.def.special === 'boss_shenweibig') {
      if (z.phase === 1) {
        z.phase = 2; z.hp = z.maxHp; z.invuln = 1.2; z.summonCd = 2;
        this.announceWave('神威大绿豆 · 第二阶段', true);
        this.toast('绿豆大军来袭！每 30 秒瞬移并释放精英怪', '#c9a0ff', 2.4);
        this.shake(16); this.flash('#b08aff', .3); this.audio.sfx('bossRoar');
        for (let i = 0; i < 12; i++) this.spawnZombie(U.pick(['mung_grunt', 'mung_pot', 'mung_runner', 'mung_ghost', 'mung_chef', 'mung_guard']), U.randInt(0, G.rows - 1), { x: SG.W + U.rand(40, 260) });
        return true;
      }
      if (z.phase === 2) {
        z.phase = 3; z.hp = z.maxHp; z.invuln = 1.2; z.summonCd = 1;
        this.announceWave('神威大绿豆 · 第三阶段', true);
        this.toast('水稻被随机重排！神威炸弹降临！', '#ff9b6b', 2.6);
        this.shake(18); this.flash('#ffb0b0', .3); this.audio.sfx('bossRoar');
        this.shufflePlants();
        this.applyBomb(z);
        return true;
      }
      return false;
    }
    if (z.def.special === 'boss_cheche' && !z.isClone && z.phase === 3) return false;
    return false;
  };

  B.onZombieKilledBoss = function (z, cause) {
    // 车车菌第二阶段：击杀普通怪 -1%，精英怪 -3%
    if (z.type === 'cheche' && !z.isClone && z.phase === 3) {
      this.zombies.forEach(o => { if (o !== z && o.isClone && o.type === 'cheche') o.dead = true; });
    }
    const ch = this.bosses.find(b => b.z && !b.z.dead && b.z.def.special === 'boss_cheche' && b.z.phase === 2);
    if (ch && z !== ch.z && !z.isClone) {
      const pct = z.zclass === 'elite' ? 0.03 : 0.01;
      this.checheCredit(ch.z, pct);
    }
  };

  B.onZombieRemovedBoss = function (z) {
    const ch = this.bosses.find(b => b.z && !b.z.dead && b.z.def.special === 'boss_cheche' && b.z.phase === 2);
    if (ch && z !== ch.z && !z.isClone) {
      const pct = z.zclass === 'elite' ? 0.03 : 0.01;
      this.checheCredit(ch.z, pct);
    }
  };

  B.checheCredit = function (boss, pct) {
    if (boss.dead || boss.phase !== 2) return;
    boss.hp -= boss.maxHp * pct;
    this.fx.text(boss.x, boss.y - 160, '-' + Math.round(pct * 100) + '%', '#ff9b6b', 16);
    if (boss.hp <= 0) {
      if (this.onZombieZeroHp(boss, {})) { /* phase 3 */ }
    }
  };

  B.plantRateBossMod = function (p) {
    let r = 1;
    for (const b of this.bosses) {
      const z = b.z;
      if (!z || z.dead) continue;
      if (z.def.special === 'boss_shenweibig' && z.phase === 1) r *= 0.7;
    }
    return r;
  };

  B.updateSpecialZombie = function (z, dt, speed) {
    switch (z.def.special) {
      case 'smash': this.giantAI(z, dt); break;
      case 'steam': this.shengmiaoAI(z, dt); break;
      case 'wutiao': this.wutiaoAI(z, dt); break;
      case 'boss_bird': this.bossBirdAI(z, dt, speed); break;
      case 'boss_doctor': this.bossDoctorAI(z, dt, speed); break;
      case 'boss_cheche': this.bossChecheAI(z, dt); break;
      case 'boss_huangdou': this.huangdouAI(z, dt, speed); break;
      case 'boss_yangge': this.yanggeAI(z, dt, speed); break;
      case 'boss_shenweibig': this.bossShenweiBigAI(z, dt); break;
      case 'egg': this.eggDoctorAI(z, dt); break;
      case 'dj': this.eggDjAI(z, dt); break;
      default: this.zombieDefaultMove(z, dt, speed); break;
    }
  };

  B.updateLava = function (dt) {
    for (let i = this.lavaCells.length - 1; i >= 0; i--) {
      const l = this.lavaCells[i];
      l.t -= dt;
      if (l.t <= 0) {
        // 消失特效
        for (let k = 0; k < 6; k++) this.fx.spawn({ x: G.cx(l.col) + U.rand(-20, 20), y: G.cy(l.row) + U.rand(-20, 20), vx: U.rand(-30, 30), vy: U.rand(-80, -20), life: .6, size: 5, color: '#b04aff', shape: 'star', glow: 1 });
        this.lavaCells.splice(i, 1);
      }
    }
  };
})(window.SG);
