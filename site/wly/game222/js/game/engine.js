/* =========================================================================
 * 神农大战绿豆 · 战斗核心（剧情 / 无尽 / 对掏 共用）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID;
  const INK = '#2c2118';

  /* ------------------------------------------------------------------
   * 常量
   * ------------------------------------------------------------------ */
  const CART_X = 182;          // 野猪推车待命位置
  const HOUSE_X = 118;         // 僵尸越过这里 = 输
  const SPAWN_X = SG.W + 50;   // 出生点
  const TEA_MAX = 3;
  const TEA_COST = 100;

  class Battle {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = opts || {};
      this.mode = this.opts.mode || 'story';
      this.level = this.opts.level || null;
      this.audio = SG.Audio;
      this.fx = new SG.FX();
      this.paused = true;
      this.state = 'init';
      this.speed = 1;
      this.t = 0;
      this.realT = 0;
      this.events = [];
      this.onEnd = this.opts.onEnd || function () {};
      this.onEvent = this.opts.onEvent || function () {};

      // 世界
      this.plants = [];
      this.zombies = [];
      this.bullets = [];
      this.suns = [];
      this.carts = [];
      this.toasts = [];
      this.announce = null;
      this.boss = null;
      this.darkT = 0;
      this.tea = 0;
      this.teaFlash = 0;
      this.sunFlash = 0;
      this.score = 0;
      this.kills = 0;
      this.combo = 0;
      this.comboT = 0;
      this.cards = [];
      this.selectedCard = null;
      this.drag = null;
      this.hoverCell = null;
      this.hotspots = [];
      this.weatherRain = 0;
      this.rareBossSpawned = false;
      this.dialogLocks = 0;
      this.fogSlow = 1;
      this.globalRate = 1;
      this.globalRateT = 0;

      // 关卡参数
      const lv = this.level || {};
      this.hpScale = lv.hpScale || 1;
      this.dmgScale = lv.dmgScale || 1;
      this.speedScale = lv.speedScale || 1;
      this.sun = lv.startSun != null ? lv.startSun : 100;
      this.sunTimer = lv.sunFirst != null ? lv.sunFirst : 5;
      this.sunInterval = lv.sunInterval || 9;
      this.sunValue = lv.sunValue || 25;

      // 波次
      this.waveIndex = 0;
      this.waves = (lv.waves || []).slice();
      this.waveTotal = this.waves.length;
      this.spawnQueue = [];
      this.levelTime = 0;
      this.endCheckT = 0;
      this.mech = null;
      this.bossSpawned = false;
      this.endlessNextWave = 6;

      // 初始化种子卡
      this.initCards();
      this.initCarts();
      this.initMechanic();
    }

    /* ================================================================
     * 初始化
     * ================================================================ */
    initCards() {
      const lv = this.level || {};
      let ids = lv.seeds && lv.seeds.length ? lv.seeds.slice() : (SG.PLANT_ORDER || []).slice();
      // 兑换码解锁的隐藏植物
      const codes = SG.Store.loadCodes ? SG.Store.codes || SG.Store.loadCodes() : {};
      if (codes.shennong) ids.push('warrior_rice');
      if (codes.mung) ids.push('__mung_god');
      this.cardIds = ids;
      this.cards = ids.map(id => {
        if (id === '__mung_god') {
          return { id, def: SG.ZOMBIES.mung_god, cd: 0, cdMax: 0, special: true, cost: 0 };
        }
        const def = SG.PLANTS[id];
        return { id, def, cd: 0, cdMax: def.cd || 5, cost: def.cost };
      });
    }

    initCarts() {
      this.carts = [];
      for (let r = 0; r < G.rows; r++) {
        this.carts.push({ row: r, x: CART_X, used: false, launching: false, vx: 0, bob: U.rand(0, 6) });
      }
    }

    initMechanic() {
      const cfg = this.level && this.level.mechanic;
      if (!cfg) return;
      const def = SG.MECHANICS[cfg.id];
      if (!def) return;
      this.mech = def.make(cfg);
      this.mech.cfg = cfg;
      this.mech.meta = def;
    }

    start() {
      this.state = 'playing';
      this.paused = false;
      this.audio.music((this.level && this.level.bgm) || 'school');
      if (this.level && this.level.weather === 'rain') {
        this.weatherRain = 1;
        this.fx.updateRain(0, 1);
      }
      this.announceWave('准备迎战！', false);
    }

    /* ================================================================
     * 查询辅助
     * ================================================================ */
    plantAt(col, row) {
      for (const p of this.plants) {
        if (!p.dead && p.row === row && p.col === col) return p;
      }
      return null;
    }
    plantsInRow(row) { return this.plants.filter(p => !p.dead && p.row === row); }
    zombiesInRow(row) { return this.zombies.filter(z => !z.dead && z.row === row); }
    allZombiesAlive() { return this.zombies.filter(z => !z.dead); }
    cellCenter(col, row) { return { x: G.cx(col), y: G.cy(row) }; }

    /* ================================================================
     * 主循环
     * ================================================================ */
    update(dt) {
      dt = Math.min(dt, 0.05) * this.speed;
      this.realT += dt;
      if (this.state !== 'playing' || this.paused) {
        this.fx.update(dt * .2);
        return;
      }
      this.t += dt;
      this.levelTime += dt;

      this.updateSun(dt);
      this.updateWaves(dt);
      this.updatePlants(dt);
      this.updateZombies(dt);
      this.updateBullets(dt);
      this.updateSuns(dt);
      this.updateCarts(dt);
      this.updateBoss(dt);
      if (this.mech) this.mech.update(this, dt);
      this.fx.update(dt);
      if (this.weatherRain > 0) this.fx.updateRain(dt, this.weatherRain);

      // 卡片冷却
      for (const c of this.cards) if (c.cd > 0) c.cd = Math.max(0, c.cd - dt);

      // toast / announce
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        this.toasts[i].t -= dt;
        if (this.toasts[i].t <= 0) this.toasts.splice(i, 1);
      }
      if (this.announce) {
        this.announce.t -= dt;
        if (this.announce.t <= 0) this.announce = null;
      }
      this.darkT = Math.max(0, this.darkT - dt);
      this.teaFlash = Math.max(0, this.teaFlash - dt);
      this.sunFlash = Math.max(0, this.sunFlash - dt);
      if (this.globalRateT > 0) this.globalRateT = Math.max(0, this.globalRateT - dt);
      // 彩蛋 DJ 豆角：全场水稻攻速 -30%
      this.fogSlow = this.zombies.some(z => !z.dead && z.type === 'egg_dj') ? 0.7 : 1;
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;

      // 事件
      this.processEvents();

      // 胜负
      this.endCheckT += dt;
      if (this.endCheckT > .3) {
        this.endCheckT = 0;
        this.checkEnd();
      }
    }

    checkEnd() {
      if (this.state !== 'playing') return;
      // 失败：僵尸进屋
      for (const z of this.zombies) {
        if (z.dead) continue;
        if (z.x < HOUSE_X) {
          const cart = this.carts[z.row];
          if (cart && !cart.used && !cart.launching) {
            this.launchCart(z.row);
          } else {
            this.lose();
            return;
          }
        }
      }
      // 胜利：所有波次出完 + 场上无普通僵尸 + 无 Boss
      if (this.mode === 'endless' || this.mode === 'duel') return; // 无尽/对掏不会“通关”
      if (!this.waves.length && !this.spawnQueue.length) {
        const alive = this.zombies.filter(z => !z.dead && z.type !== 'egg_doctor' && z.type !== 'egg_dj');
        if (!alive.length && !this.boss) {
          this.win();
        }
      }
    }

    win() {
      if (this.state !== 'playing') return;
      this.state = 'won';
      this.audio.sfx('win');
      this.audio.music('school');
      this.fx.flash('#fff', .4);
      this.score += 200;
      setTimeout(() => this.onEnd({ result: 'win', score: this.score, sun: this.sun, kills: this.kills }), 900);
    }

    lose() {
      if (this.state !== 'playing') return;
      this.state = 'lost';
      this.audio.sfx('lose');
      this.audio.music('sad');
      this.fx.flash('#c0392b', .35);
      setTimeout(() => this.onEnd({ result: 'lose', score: this.score, sun: this.sun, kills: this.kills }), 1100);
    }

    /* ================================================================
     * 烤鸡（阳光）
     * ================================================================ */
    updateSun(dt) {
      this.sunTimer -= dt;
      if (this.sunTimer <= 0) {
        this.sunTimer = this.sunInterval * U.rand(.85, 1.15);
        const x = U.rand(G.x + 60, G.right - 60);
        this.dropSun(this.sunValue, x, G.y - 20, U.rand(G.y + 80, G.bottom - 40), false);
      }
    }

    dropSun(value, x, y, targetY, fromPlant) {
      this.suns.push({
        x, y, ty: targetY != null ? targetY : U.rand(G.y + 70, G.bottom - 40),
        value, vy: fromPlant ? -150 : 0, vx: fromPlant ? U.rand(-30, 30) : 0,
        falling: true, life: fromPlant ? 18 : 26, pop: 0, collect: 0, auto: fromPlant, age: 0,
      });
    }

    updateSuns(dt) {
      for (let i = this.suns.length - 1; i >= 0; i--) {
        const s = this.suns[i];
        s.life -= dt;
        s.age = (s.age || 0) + dt;
        // 水稻产出的烤鸡一段时间后自动收进账（避免场上堆满）
        if (s.auto && s.collect <= 0 && !s.falling && s.age > 6) {
          this.collectSun(s);
          continue;
        }
        if (s.collect > 0) {
          // 飞向计数器
          s.collect += dt * 3;
          const tx = 100, ty = 52;
          s.x = U.lerp(s.x, tx, .18); s.y = U.lerp(s.y, ty, .18);
          if (s.collect > 1) { this.suns.splice(i, 1); }
          continue;
        }
        if (s.falling) {
          if (s.vy !== 0) { s.vy += 900 * dt; }
          s.y += s.vy * dt;
          if (s.vy !== 0 || s.y >= s.ty) {
            if (s.y >= s.ty) { s.y = s.ty; s.falling = false; s.vy = 0; s.pop = 1; }
          } else {
            s.y += 90 * dt;
            if (s.y >= s.ty) { s.y = s.ty; s.falling = false; s.pop = 1; }
          }
        } else {
          s.pop = Math.max(0, s.pop - dt * 3);
        }
        if (s.life <= 0) this.suns.splice(i, 1);
      }
    }

    collectSun(s) {
      if (s.collect > 0) return;
      s.collect = 0.001;
      this.addSun(s.value, s.x, s.y, true);
      this.audio.sfx('sun');
      this.fx.gold(s.x, s.y, 6);
    }

    addSun(n, x, y, silent) {
      this.sun += n;
      this.sunFlash = .45;
      if (!silent) {
        this.sunFlash = .6;
        if (x != null) this.fx.text(x, y, '+' + n, '#ffd166', 22);
      }
    }

    /* ================================================================
     * 波次
     * ================================================================ */
    updateWaves(dt) {
      // Boss 登场（由 level.boss 统一调度，避免与波次重复）
      const lb = this.level && this.level.boss;
      if (lb && !this.bossSpawned && this.levelTime >= (lb.at != null ? lb.at : 60)) {
        this.bossSpawned = true;
        this.spawnZombie(lb.id, U.randInt(0, G.rows - 1), { hp: lb.hp, rawHp: true });
      }
      if (this.waves.length && this.levelTime >= this.waves[0].t) {
        const w = this.waves.shift();
        this.spawnWave(w);
      }
      for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
        const q = this.spawnQueue[i];
        q.delay -= dt;
        if (q.delay <= 0) {
          this.spawnZombie(q.type, q.row, q.opts);
          this.spawnQueue.splice(i, 1);
        }
      }
      if (this.mode === 'endless') this.genEndlessWave(dt);
    }

    /* 无尽模式：持续生成越来越难的波次 */
    genEndlessWave(dt) {
      if (this.spawnQueue.length) return;
      if (this.zombies.some(z => !z.dead && !z.isEgg)) return;
      this.endlessNextWave -= dt;
      if (this.endlessNextWave > 0) return;
      const n = this.waveIndex;
      this.endlessNextWave = Math.max(2.5, 7 - n * .15);
      const pool = ['mung_grunt', 'mung_grunt', 'mung_pot'];
      if (n >= 2) pool.push('mung_runner');
      if (n >= 3) pool.push('mung_ghost');
      if (n >= 5) pool.push('mung_pot');
      if (n >= 6) pool.push('mung_shenwei');
      if (n >= 9) pool.push('mung_giant');
      if (n >= 12) pool.push('mung_shenwei');
      const count = Math.min(10, 2 + Math.floor(n * .55));
      const units = [];
      for (let i = 0; i < count; i++) {
        let z = U.pick(pool);
        if (n >= 5 && n % 5 === 0 && i === 0) z = 'mung_shenwei';
        units.push({ z, n: 1, row: 'random' });
      }
      if (n > 0 && n % 8 === 0) units.push({ z: 'mung_giant', n: 1, row: 'random' });
      this.spawnWave({ t: this.levelTime, name: '第 ' + (n + 1) + ' 波', big: n % 5 === 4, units });
    }

    spawnWave(w) {
      this.waveIndex++;
      const total = this.waveIndex + this.waves.length;
      this.announceWave(w.name || ('第 ' + this.waveIndex + ' 波'), !!w.big);
      this.audio.sfx(w.big ? 'wave' : 'horn');
      // 生成单位
      (w.units || []).forEach(u => {
        if (u.z === 'jieheniao' || u.z === 'mung_doctor') {
          // Boss 由 level.boss 统一调度，波次里出现时跳过
          if (this.boss && !this.boss.dead) return;
        }
        for (let i = 0; i < (u.n || 1); i++) {
          const row = this.pickRow(u.row);
          this.spawnQueue.push({ type: u.z, row, delay: i * U.rand(.35, .7) + U.rand(0, .3) });
        }
      });
      this.waveTotal = Math.max(this.waveTotal || 0, total);
    }

    pickRow(row) {
      if (row === 'random' || row == null) return U.randInt(0, G.rows - 1);
      if (Array.isArray(row)) return U.pick(row);
      return U.clamp(row | 0, 0, G.rows - 1);
    }

    announceWave(text, big) {
      this.announce = { text, t: big ? 2.2 : 1.6, big: !!big, born: this.realT };
    }

    toast(text, color, dur) {
      this.toasts.push({ text, color: color || '#fff', t: dur || 1.4, max: dur || 1.4 });
      if (this.toasts.length > 3) this.toasts.shift();
    }

    /* 便捷特效入口（机制、技能、Boss 都通过这里调用） */
    shake(amp) { this.fx.shake(amp); }
    flash(color, a) { this.fx.flash(color, a); }
    text(x, y, str, color, size) { this.fx.text(x, y, str, color, size); }

    /* ================================================================
     * 僵尸
     * ================================================================ */
    spawnZombie(type, row, opts) {
      opts = opts || {};
      const def = SG.ZOMBIES[type];
      if (!def) return null;
      // 对掏模式：限制同屏僵尸数量，避免玩家方把画面刷爆
      if (this.mode === 'duel' && !opts.ignoreCap && this.zombies.filter(x => !x.dead).length >= (this.duelZombieCap || 28)) return null;
      const z = {
        type, def, row,
        x: opts.x != null ? opts.x : SPAWN_X + U.rand(0, 40),
        y: G.cy(row) + 38,
        hp: (opts.hp || def.hp) * (opts.rawHp ? 1 : this.hpScale) * (this.mode === 'endless' ? (this.endlessMult || 1) : 1),
        maxHp: 0,
        speed: def.speed * this.speedScale,
        dmg: def.dmg * this.dmgScale * (this.mode === 'endless' ? (this.endlessMult || 1) : 1),
        state: 'walk',
        walkPhase: U.rand(0, 6.28),
        eatT: 0,
        invuln: 0, invulnCd: 0, speedBuff: 0,
        slow: 0, slowT: 0,
        smashT: 0, smashPhase: 0,
        shield: def.shield || 0,
        maxShield: def.shield || 0,
        dead: false, deadT: 0,
        pop: 0,
        boss: !!def.boss,
        isEgg: type === 'egg_doctor' || type === 'egg_dj',
        phase: 1,
        abilityCd: 4,
        summonCd: 8,
        target: null,
      };
      z.maxHp = z.hp;
      this.zombies.push(z);
      // 出场特效
      this.fx.dust(z.x, z.y, 'rgba(140,120,90,.7)');
      if (def.special === 'shenwei') {
        this.audio.sfx('pig');
        this.toast('神威绿豆！猪叫警告！', '#ff9b6b', 2.2);
        this.announceWave('神 威 绿 豆', true);
        this.shake(6);
      }
      if (def.special === 'smash') {
        this.audio.sfx('smash');
        this.toast('大风车绿豆来了！', '#ffcf6b', 2.2);
        this.announceWave('大风车来袭！', true);
        this.shake(12);
      }
      if (def.boss) {
        this.spawnBossHud(z);
      }
      if (def.special === 'god') {
        this.godStrike(z);
      }
      SG.Store.see && SG.Store.see(type);
      return z;
    }

    spawnBossHud(z) {
      this.boss = {
        z, name: z.def.name, hp: z.hp, maxHp: z.maxHp, phase: 1, show: 0, dead: false,
        title: z.def.short || z.def.name,
      };
      this.audio.sfx('bossRoar');
      this.audio.music('boss');
      this.announceWave(z.def.name + ' 登场！', true);
      this.shake(14);
      this.fx.flash('#ffd166', .3);
    }

    updateBoss(dt) {
      if (!this.boss) return;
      const b = this.boss;
      b.show = Math.min(1, b.show + dt * 3);
      const z = b.z;
      if (!z || z.dead) {
        if (!b.dead) {
          b.dead = true;
          b.hideT = 1.2;
        } else {
          b.hideT -= dt;
          if (b.hideT <= 0) this.boss = null;
        }
        return;
      }
      b.hp = z.hp; b.maxHp = z.maxHp;
      // 阶段
      const ratio = z.hp / z.maxHp;
      let phase = ratio > .66 ? 1 : ratio > .33 ? 2 : 3;
      if (phase > b.phase) {
        b.phase = phase;
        z.phase = phase;
        this.audio.sfx('bossRoar');
        this.shake(16);
        this.fx.flash('#ff8a5a', .28);
        this.toast('绿豆博士：实验进入第 ' + phase + ' 阶段！', '#ffb0a0', 2.4);
        z.speed *= 1.15;
      }
    }

    /* -------------------------- 僵尸 AI -------------------------- */
    updateZombies(dt) {
      const speedMultMeh = 1;
      for (let i = this.zombies.length - 1; i >= 0; i--) {
        const z = this.zombies[i];
        if (z.dead) {
          z.deadT += dt;
          if (z.deadT > .7) this.zombies.splice(i, 1);
          continue;
        }
        z.pop = Math.min(1, z.pop + dt * 4);
        z.walkPhase += dt * 3.2;
        z.invuln = Math.max(0, z.invuln - dt);
        z.invulnCd = Math.max(0, z.invulnCd - dt);
        z.slow = Math.max(0, z.slow - dt);
        z.speedBuff = Math.max(0, z.speedBuff - dt);

        // 冰冻/减速
        const slowMult = z.slow > 0 ? 0.45 : 1;
        // 机制加成
        let mechMult = 1;
        if (this.mech && this.mech.speedMult) mechMult *= this.mech.speedMult(this, z);
        // 神威期间加速
        const shenweiMult = z.speedBuff > 0 ? 1.5 : 1;
        const baseSpeed = z.speed * slowMult * mechMult * shenweiMult;

        // 特殊 AI
        if (z.def.special === 'egg') { this.eggDoctorAI(z, dt); continue; }
        if (z.def.special === 'dj') { this.eggDjAI(z, dt); continue; }
        if (z.def.special === 'boss_doctor') { this.bossDoctorAI(z, dt, baseSpeed); continue; }
        if (z.def.special === 'boss_bird') { this.bossBirdAI(z, dt, baseSpeed); continue; }
        if (z.def.special === 'god') { continue; }
        if (z.def.special === 'steam') { this.shengmiaoAI(z, dt); }
        if (z.def.special === 'smash') { this.giantAI(z, dt); continue; }

        // 找目标
        const target = this.findTargetPlant(z);
        z.target = target;
        if (target) {
          // 够得着就吃
          if (z.x <= target.cx + 46) {
            z.state = 'eat';
            z.eatT += dt;
            if (z.eatT >= (z.def.eatInterval || 1)) {
              z.eatT = 0;
              this.damagePlant(target, z.dmg, { source: 'zombie', attacker: z });
              this.fx.hit(target.cx + 10, target.cy + 6, '#c0392b');
              this.audio.sfx('splat');
            }
            continue;
          }
        }
        // 前进
        z.state = 'walk';
        z.x -= baseSpeed * dt;
      }
    }

    findTargetPlant(z) {
      let best = null;
      for (const p of this.plants) {
        if (p.dead || p.row !== z.row) continue;
        if (p.cx <= z.x + 20 && p.cx >= z.x - 96) {
          if (!best || p.cx > best.cx) best = p;
        }
      }
      return best;
    }

    /* ---------------- 神威绿豆 ---------------- */
    tryShenwei(z, opts) {
      if (z.def.special !== 'shenwei') return false;
      if (opts && opts.boar) return false;
      if (z.invuln > 0) return true;
      if (z.invulnCd > 0) return false;
      // 触发神威
      z.invuln = 3;
      z.invulnCd = 12;
      z.speedBuff = 3;
      this.audio.sfx('pig');
      this.darkT = 3;
      this.shake(8);
      this.toast('神威！虚化 3 秒（小推车除外）', '#d3a0ff', 2);
      // 本行水稻红温
      this.plantsInRow(z.row).forEach(p => this.applyRedHot(p));
      return true;
    }

    applyRedHot(p) {
      if (p.redhot > 0) {
        // 二次红温 → 直接死亡
        this.fx.explode(p.cx, p.cy, 40, '#ff5a3a');
        this.text(p.cx, p.cy - 40, '红温·炸了', '#ff6b4a', 22);
        this.killPlant(p, true);
        this.audio.sfx('boom');
        return;
      }
      p.redhot = 5;
      this.fx.ring(p.cx, p.cy, 46, '#ff7a4a');
      this.text(p.cx, p.cy - 36, '红温！', '#ff8a5a', 20);
    }

    /* ---------------- 大风车 ---------------- */
    giantAI(z, dt) {
      if (z.smashPhase > 0) {
        z.smashPhase -= dt;
        if (z.smashPhase <= 0) {
          // 砸下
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

      const target = this.findTargetPlant(z);
      z.target = target;
      if (target && z.x <= target.cx + 70) {
        z.smashPhase = 1.0;
        z.smashAnim = 0;
        z.state = 'smash';
        this.audio.sfx('horn');
        return;
      }
      z.x -= z.speed * (z.slow > 0 ? .45 : 1) * (this.mech && this.mech.speedMult ? this.mech.speedMult(this, z) : 1) * dt;
    }

    /* ---------------- 胜喵 ---------------- */
    shengmiaoAI(z, dt) {
      z.abilityCd -= dt;
      if (z.abilityCd <= 0) {
        z.abilityCd = 8;
        // 蒸汽：本行前方所有水稻受伤
        const list = this.plantsInRow(z.row).filter(p => p.cx < z.x && p.cx > z.x - 420);
        list.forEach(p => {
          this.damagePlant(p, 30 * this.dmgScale, { source: 'steam' });
          for (let i = 0; i < 5; i++) this.fx.steam(p.cx + U.rand(-16, 16), p.cy);
        });
        if (list.length) {
          this.audio.sfx('slap');
          this.toast('胜喵：嘶——（蒸汽）', '#ffb0a0', 1.4);
          this.shake(4);
        }
      }
    }

    /* ---------------- 胜喵 Boss AI 通用 ---------------- */
    bossDoctorAI(z, dt, speed) {
      z.abilityCd -= dt;
      z.summonCd -= dt;
      // 投掷绿豆粒
      if (z.abilityCd <= 0) {
        z.abilityCd = z.phase >= 2 ? 3.2 : 4.5;
        const targets = this.plantsInRow(z.row);
        if (targets.length) {
          const p = U.pick(targets);
          this.addBullet({
            x: z.x - 30, y: z.y - 90, vx: -430, vy: 0, row: z.row,
            dmg: 45 * this.dmgScale, type: 'mungShot', fromZombie: true,
            targetX: p.cx,
          });
          this.audio.sfx('lob');
        }
      }
      // 召唤
      if (z.summonCd <= 0) {
        z.summonCd = z.phase >= 3 ? 7 : 11;
        for (let i = 0; i < 2; i++) {
          const row = U.randInt(0, G.rows - 1);
          this.spawnZombie('mung_grunt', row, { x: SPAWN_X + U.rand(0, 120) });
        }
        this.toast('绿豆博士：再招两个对照组。', '#c9a0ff', 1.8);
        this.fx.ring(z.x, z.y - 90, 80, '#c9a0ff');
      }
      // 天雷
      if (z.phase >= 2) {
        z.lightCd = (z.lightCd || 6) - dt;
        if (z.lightCd <= 0) {
          z.lightCd = 6;
          const p = U.pick(this.plants) || null;
          if (p) this.strikeLightning(p.col, p.row, { dmgRatio: .3 });
        }
      }
      // 移动
      const target = this.findTargetPlant(z);
      z.target = target;
      if (target && z.x <= target.cx + 90) {
        z.state = 'eat';
        z.eatT += dt;
        if (z.eatT >= 1.2) { z.eatT = 0; this.damagePlant(target, 30 * this.dmgScale, { source: 'zombie' }); }
      } else {
        z.x -= z.speed * (z.slow > 0 ? .45 : 1) * dt;
        z.walkPhase += dt;
      }
    }

    bossBirdAI(z, dt, speed) {
      z.abilityCd -= dt;
      z.summonCd -= dt;
      // 护盾恢复
      if (z.maxShield > 0) {
        z.shieldCd = (z.shieldCd || 0) - dt;
        if (z.shieldCd <= 0 && z.shield < z.maxShield) {
          z.shield = Math.min(z.maxShield, z.shield + 80 * dt);
        }
      }
      if (z.abilityCd <= 0) {
        z.abilityCd = z.phase >= 2 ? 3.4 : 4.6;
        // 撒币
        for (let i = 0; i < 2; i++) {
          this.addBullet({
            x: z.x - 20, y: z.y - 100 + U.rand(-20, 20), vx: -380, vy: U.rand(-40, 20),
            row: z.row, dmg: 30 * this.dmgScale, type: 'coin', fromZombie: true,
          });
        }
        this.audio.sfx('coin');
      }
      if (z.summonCd <= 0) {
        z.summonCd = 10;
        for (let i = 0; i < 3; i++) this.spawnZombie('mung_grunt', U.randInt(0, G.rows - 1));
        this.toast('杰合鸟：撒！都给我撒！', '#ffd166', 1.8);
      }
      const target = this.findTargetPlant(z);
      z.target = target;
      if (target && z.x <= target.cx + 80) {
        z.state = 'eat';
        z.eatT += dt;
        if (z.eatT >= 1) { z.eatT = 0; this.damagePlant(target, z.dmg, { source: 'zombie', attacker: z }); }
      } else {
        z.x -= z.speed * (z.slow > 0 ? .45 : 1) * dt;
        z.walkPhase += dt;
      }
    }

    eggDoctorAI(z, dt) {
      z.abilityCd = (z.abilityCd || 0) - dt;
      if (z.abilityCd <= 0) {
        z.abilityCd = 1.6;
        // 无害吐豆
        this.addBullet({
          x: z.x - 20, y: z.y - 90, vx: -260, vy: -60,
          row: z.row, dmg: 0, type: 'mungShot', harm: false,
        });
        this.fx.steam(z.x - 20, z.y - 90);
      }
      z.walkPhase += dt;
    }

    eggDjAI(z, dt) {
      z.walkPhase += dt * 2;
      if (Math.random() < dt * 2) {
        this.fx.spawn({
          x: z.x + U.rand(-40, 40), y: z.y - U.rand(20, 100), vx: U.rand(-20, 20), vy: -40,
          life: .8, size: 5, color: U.pick(['#ff8ad8', '#9be7ff', '#ffe066']), shape: 'star', drag: .98,
        });
      }
    }

    godStrike(z) {
      // 消灭场上所有水稻和绿豆（包括自己）
      this.fx.flash('#fff', .8);
      this.shake(22);
      this.audio.sfx('boom');
      this.plants.forEach(p => this.killPlant(p, false));
      this.zombies.forEach(o => { if (o !== z && !o.dead) this.damageZombie(o, 999999, { boar: true, silent: true }); });
      this.zombies = this.zombies.filter(o => o !== z);
      this.text(640, 300, '同归于尽', '#fff', 52);
      // 对掏模式不走单机判负，由对掏场景结算
      if (this.mode === 'duel') return;
      setTimeout(() => { if (this.state === 'playing') this.lose(); }, 1200);
    }

    /* ================================================================
     * 水稻
     * ================================================================ */
    updatePlants(dt) {
      for (let i = this.plants.length - 1; i >= 0; i--) {
        const p = this.plants[i];
        if (p.dead) { this.plants.splice(i, 1); continue; }
        p.t += dt;
        p.stun = Math.max(0, (p.stun || 0) - dt);
        p.invuln = Math.max(0, (p.invuln || 0) - dt);
        p.redhot = Math.max(0, p.redhot - dt);
        p.zapT = Math.max(0, (p.zapT || 0) - dt);
        p.fire = Math.max(0, p.fire - dt * 5);
        if (p.hurtT > 0) p.hurtT -= dt;
        // buff 计时
        if (p.buffT > 0) {
          p.buffT -= dt;
          if (p.buffT <= 0) { p.buffRate = 1; p.buffDmg = 1; }
        }
        if (p.stun > 0) continue;
        const atk = p.def.atk;
        if (!atk) continue;

        // 光环：给相邻水稻加成（光合作用塔）
        p.timer = (p.timer || 0) - dt;

        switch (atk.kind) {
          case 'produce': {
            if (p.timer <= 0) {
              p.timer = atk.interval / this.plantRate(p);
              this.dropSun(atk.value, p.cx + U.rand(-10, 10), p.cy - 10, p.cy + 20, true);
              p.fire = 1;
              this.audio.sfx('pop');
            }
            break;
          }
          case 'shoot': {
            const z = this.firstZombieInRow(p.row, p.cx - 20);
            if (z && p.timer <= 0) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.fireProjectile(p, atk);
            }
            break;
          }
          case 'lob': {
            const z = this.firstZombieInRow(p.row, p.cx - 40);
            if (z && p.timer <= 0) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.lobProjectile(p, atk, z);
            }
            break;
          }
          case 'beam': {
            const z = this.firstZombieInRow(p.row, p.cx - 10);
            if (z && p.timer <= 0) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.beamAttack(p, atk);
            }
            break;
          }
          case 'burst': {
            const zs = this.zombiesInRow(p.row).filter(z => z.x > p.cx - 20 && z.x < p.cx + atk.range * G.cw);
            if (zs.length && p.timer <= 0) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.burstAttack(p, atk, zs);
            }
            break;
          }
          case 'mine': {
            // 触发判定
            const z = this.zombiesInRow(p.row).find(z => Math.abs(z.x - p.cx) < atk.radius * .7);
            if (z) {
              this.explodeAt(p.cx, p.cy, atk.radius, atk.dmg * this.plantDamage(p));
              this.killPlant(p, false);
            }
            break;
          }
          case 'charge': {
            if (p.timer <= 0) {
              const zs = this.zombiesInRow(p.row).filter(z => z.x > p.cx);
              if (zs.length) {
                p.timer = atk.interval / this.plantRate(p);
                p.fire = 1;
                this.boarCharge(p.row, p.cx, atk.dmg * this.plantDamage(p), p.cx, false);
              }
            }
            break;
          }
        }
      }
    }

    plantRate(p) {
      let r = 1;
      if (p.enhanced) r *= 1.2;
      if (p.buffRate) r *= p.buffRate;
      if (p.redhot > 0) r *= 3;
      // 光环
      let aura = 1;
      for (const q of this.plants) {
        if (q.dead || !q.def.aura) continue;
        if (q.row === p.row && Math.abs(q.col - p.col) === 1) aura += q.def.aura.atk;
        if (q.col === p.col && Math.abs(q.row - p.row) === 1) aura += q.def.aura.atk;
      }
      r *= aura;
      if (this.mech && this.mech.plantRateMult) r *= this.mech.plantRateMult(this);
      if (this.globalRateT > 0) r *= this.globalRate;
      if (this.fogSlow) r *= this.fogSlow;
      return r;
    }

    plantDamage(p) {
      let d = 1;
      if (p.buffDmg) d *= p.buffDmg;
      if (p.redhot > 0) d *= 1.5;
      return d;
    }

    firstZombieInRow(row, minX) {
      let best = null;
      for (const z of this.zombies) {
        if (z.dead || z.row !== row) continue;
        if (z.x < (minX == null ? -999 : minX)) continue;
        if (z.isEgg) continue;
        if (!best || z.x < best.x) best = z;
      }
      return best;
    }

    /* ---------- 对掏模式：玩家方控制接口（由对掏场景调用） ---------- */
    duelSummon(type, row, col) {
      if (this.mode !== 'duel' || this.state !== 'playing') return null;
      const def = SG.ZOMBIES[type];
      if (!def) return null;
      const r = U.clamp(row | 0, 0, G.rows - 1);
      let x;
      if (col == null) x = SPAWN_X + U.rand(0, 40);
      else x = U.clamp(G.cx(U.clamp(col | 0, 0, G.cols - 1)) + 30, SPAWN_X - 420, SPAWN_X);
      const z = this.spawnZombie(type, r, { x, ignoreCap: true });
      if (z) z.bySummon = true;
      return z;
    }

    duelCastTea(col, row) {
      if (this.mode !== 'duel' || this.state !== 'playing') return false;
      const p = this.plantAt(col, row);
      if (!p || p.dead) return false;
      if (this.tea <= 0) return false;
      this.useTeaOnPlant(p);
      return true;
    }

    /** 对掏模式：给己方水稻平均铺开（开局），不消耗资源；最多铺满前 3 列 */
    duelSeedStart(ids) {
      if (!ids || !ids.length) return;
      let k = 0;
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < G.rows; r++) {
          const id = ids[k++ % ids.length];
          if (SG.PLANTS[id]) this.placePlant(id, c, r, { free: true });
        }
      }
    }

    fireProjectile(p, atk) {
      const ignoreInvuln = !!atk.ignoreInvuln;
      this.addBullet({
        x: p.cx + 26, y: p.cy - 22, vx: atk.speed || 500, vy: 0,
        row: p.row, dmg: atk.dmg * this.plantDamage(p), type: atk.proj || 'grain',
        pierce: atk.pierce || 0, ignoreInvuln, proj: true,
        projType: atk.proj,
      });
      this.audio.sfx(atk.proj === 'cannon' ? 'shootHeavy' : atk.proj === 'boar' ? 'boar' : 'shoot');
      // 炮口粒子
      const col = atk.proj === 'ice' ? '#bfe9ff' : atk.proj === 'spear' ? '#fff2c9' : '#ffe08a';
      for (let i = 0; i < 4; i++) this.fx.spark(p.cx + 30, p.cy - 22, col);
    }

    lobProjectile(p, atk, z) {
      const tx = U.clamp(z.x - 10, G.x + 20, G.right - 10);
      this.addBullet({
        x: p.cx, y: p.cy - 40, vx: 0, vy: 0, row: p.row,
        dmg: atk.dmg * this.plantDamage(p), type: 'mungLob',
        lob: true, sx: p.cx, sy: p.cy - 40, tx, ty: G.cy(p.row) + 18,
        t: 0, dur: Math.max(.5, (tx - p.cx) / 420), splash: atk.splash || 60,
      });
      this.audio.sfx('lob');
    }

    beamAttack(p, atk) {
      const zs = this.zombiesInRow(p.row).filter(z => z.x > p.cx);
      zs.forEach(z => {
        this.damageZombie(z, atk.dmg * this.plantDamage(p), { boar: false });
        this.fx.hit(z.x, z.y - 40, '#9be7ff');
      });
      // 光束视觉
      this.beams = this.beams || [];
      this.beams.push({ x1: p.cx + 20, y1: p.cy - 20, x2: SG.W + 20, y2: p.cy - 20, t: .22, color: '#9be7ff' });
      this.audio.sfx('shootHeavy');
      this.fx.ring(p.cx + 20, p.cy - 20, 26, '#9be7ff');
    }

    burstAttack(p, atk, zs) {
      zs.forEach(z => {
        this.damageZombie(z, atk.dmg * this.plantDamage(p), {});
        z.x = Math.min(G.right + 40, z.x + (atk.knock || 10));
      });
      this.audio.sfx('slap');
      this.fx.ring(p.cx + 30, p.cy, 50, '#d6ffa0');
      for (let i = 0; i < 6; i++) {
        this.fx.spawn({ x: p.cx + 20, y: p.cy + U.rand(-20, 20), vx: U.rand(200, 400), vy: U.rand(-40, 40), life: .4, size: 5, color: '#d6ffa0', shape: 'leaf', drag: .95 });
      }
    }

    explodeAt(x, y, r, dmg) {
      this.fx.explode(x, y, r, '#ffb03a');
      this.shake(8);
      this.audio.sfx('boom');
      this.zombies.forEach(z => {
        if (!z.dead && Math.hypot(z.x - x, z.y - 20 - y) < r) {
          this.damageZombie(z, dmg, { boar: false });
        }
      });
    }

    /* -------------------------- 子弹 -------------------------- */
    addBullet(b) {
      b.t = b.t || 0;
      b.hits = [];
      this.bullets.push(b);
      return b;
    }

    updateBullets(dt) {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.t += dt;
        if (b.lob) {
          const k = Math.min(1, b.t / b.dur);
          b.x = U.lerp(b.sx, b.tx, k);
          b.y = U.lerp(b.sy, b.ty, k) - Math.sin(k * Math.PI) * 120;
          b.rot = k * 8;
          if (k >= 1) {
            this.explodeAt(b.x, b.ty - 20, b.splash || 60, b.dmg);
            this.bullets.splice(i, 1);
            continue;
          }
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.fromZombie) {
          // 打水稻
          const p = this.plants.find(p => !p.dead && p.row === b.row && Math.abs(p.cx - b.x) < 34);
          if (p) {
            this.damagePlant(p, b.dmg, { source: 'bullet' });
            this.fx.hit(p.cx, p.cy, '#c0392b');
            this.audio.sfx('hit');
            this.bullets.splice(i, 1);
            continue;
          }
          if (b.x < -60) this.bullets.splice(i, 1);
          continue;
        }
        // 打僵尸
        let hit = false;
        for (const z of this.zombies) {
          if (z.dead || z.row !== b.row) continue;
          if (b.hits.indexOf(z) >= 0) continue;
          const w = (z.def.scale || 1) * 30;
          if (Math.abs(z.x - b.x) < w && b.y > z.y - 110 * (z.def.scale || 1) && b.y < z.y + 10) {
            this.damageZombie(z, b.dmg, { boar: b.projType === 'boar', ignoreInvuln: b.ignoreInvuln });
            this.fx.hit(z.x, b.y, b.projType === 'ice' ? '#bfe9ff' : '#c9f58a');
            b.hits.push(z);
            if (b.splash) this.explodeAt(b.x, b.y, b.splash, b.dmg * .5);
            hit = true;
            if (b.pierce > 0) { b.pierce--; } else { this.bullets.splice(i, 1); }
            break;
          }
        }
        if (hit) continue;
        if (b.x > SG.W + 60 || b.x < -80) this.bullets.splice(i, 1);
      }
      // 光束衰减
      if (this.beams) {
        this.beams.forEach(bm => bm.t -= dt);
        this.beams = this.beams.filter(bm => bm.t > 0);
      }
    }

    /* -------------------------- 受伤 / 死亡 -------------------------- */
    damageZombie(z, dmg, opts) {
      if (!z || z.dead) return;
      opts = opts || {};
      if (z.def.special === 'shenwei' && !opts.ignoreInvuln) {
        if (this.tryShenwei(z, opts)) {
          if (z.invuln > 0) return; // 免伤
        }
      }
      if (z.invuln > 0 && !opts.ignoreInvuln) return;
      // 护盾
      if (z.shield > 0) {
        const absorb = Math.min(z.shield, dmg * .8);
        z.shield -= absorb;
        dmg -= absorb;
        z.shieldCd = 6;
        this.fx.spark(z.x, z.y - 60, '#ffe08a');
        if (z.shield <= 0) {
          this.toast('杰合鸟的护盾碎了！', '#ffd166', 1.4);
          this.audio.sfx('magic');
        }
      }
      z.hp -= dmg;
      z.hurtT = .12;
      if (dmg > 0 && !opts.silent) {
        if (dmg >= 9999) this.fx.text(z.x, z.y - 84, '秒杀', '#ff9b6b', 20);
        else this.fx.text(z.x + U.rand(-10, 10), z.y - 80, Math.round(dmg), dmg > 200 ? '#ffb03a' : '#fff7d6', dmg > 200 ? 22 : 15);
      }
      if (z.hp <= 0) this.killZombie(z);
    }

    killZombie(z) {
      if (z.dead) return;
      z.dead = true;
      z.deadT = 0;
      this.kills++;
      this.combo++;
      this.comboT = 2;
      const reward = (z.def.score || 50) + Math.min(50, this.combo * 3);
      this.audio.sfx(z.boss ? 'boom' : 'splat');
      this.fx.splat(z.x, z.y - 40, '#7bbf4a');
      // 对掏模式：被玩家方（绿豆方）召唤的僵尸不给神农加钱，反而算到绿豆方
      if (this.mode === 'duel') {
        const enemy = !!z.bySummon;
        this.duelScore = this.duelScore || { rice: 0, mung: 0 };
        if (enemy) this.duelScore.mung += 10;
        else {
          this.score += reward;
          this.duelScore.rice += Math.round((z.def.score || 50) * .1);
        }
        if (z.boss) {
          this.fx.explode(z.x, z.y - 60, 120, '#ffd166');
          this.fx.flash('#fff', .4);
          this.shake(18);
        }
        return;
      }
      this.score += reward;
      if (z.boss) {
        this.fx.explode(z.x, z.y - 60, 120, '#ffd166');
        this.fx.flash('#fff', .4);
        this.shake(18);
        this.score += 1000;
        this.addSun(300, z.x, z.y - 80);
        this.onEvent({ type: 'bossKilled', id: z.type });
      }
      // 冰红茶掉落
      if (!z.isEgg && this.tea < TEA_MAX && U.chance(.15)) {
        this.tea++;
        this.teaFlash = 1;
        this.fx.text(z.x, z.y - 70, '冰红茶 +1', '#ffd166', 18);
        this.audio.sfx('tea');
        for (let i = 0; i < 5; i++) this.fx.spawn({ x: z.x, y: z.y - 50, vx: U.rand(-60, 60), vy: U.rand(-120, -40), life: .7, size: 4, color: '#ffd166', shape: 'star', gravity: 300 });
      }
      // 彩蛋 Boss 奖励
      if (z.isEgg) {
        this.addSun(500, z.x, z.y - 40);
        this.text(640, 260, '彩蛋奖励 +500 烤鸡！', '#ffd166', 34);
        this.audio.sfx('magic');
      }
    }

    damagePlant(p, dmg, opts) {
      if (!p || p.dead) return;
      opts = opts || {};
      if (p.invuln > 0) { this.fx.hit(p.cx, p.cy, '#ffe08a'); return; }
      p.hp -= dmg;
      p.hurtT = .15;
      if (p.thorns > 0 && opts.attacker && !opts.attacker.dead) {
        // 「城墙不朽」的反伤
        this.damageZombie(opts.attacker, 60, {});
      }
      this.fx.hit(p.cx + U.rand(-10, 10), p.cy + U.rand(-10, 10), '#8fd45a');
      if (p.hp <= 0) { this.killPlant(p, false); return; }
      // 合体判定
      this.tryFusion(p);
    }

    killPlant(p, burned) {
      if (p.dead) return;
      p.dead = true;
      this.fx.leaf(p.cx, p.cy, 8);
      this.fx.dust(p.cx, p.cy + 20, 'rgba(140,110,70,.6)');
      if (!burned) this.audio.sfx('plantDie');
      if (burned) this.fx.explode(p.cx, p.cy, 40, '#ff5a3a');
    }

    /* -------------------------- 合体 -------------------------- */
    tryFusion(p) {
      if (p.enhanced || p.dead) return;
      if (p.hp > p.maxHp * .35) return;
      // 同列相邻格，同种水稻
      const partner = this.plants.find(q =>
        q !== p && !q.dead && !q.enhanced && q.type === p.type &&
        q.col === p.col && Math.abs(q.row - p.row) === 1
      );
      if (!partner) return;
      // 合体
      partner.maxHp *= 2;
      partner.hp = Math.min(partner.maxHp, partner.hp + Math.max(p.hp, 0) + partner.maxHp * .25);
      partner.enhanced = true;
      partner.permaRate = 1.2;
      p.dead = true;
      this.plants = this.plants.filter(x => x !== p);
      this.fx.fusion(partner.cx, partner.cy);
      this.audio.sfx('fusion');
      this.text(partner.cx, partner.cy - 56, '合体成功！', '#ffe08a', 22);
      this.toast('两株同种水稻合体：血量×2，攻速×1.2', '#ffe08a', 2);
      partner.flashT = 1;
      // 记录
      this.fusions = (this.fusions || 0) + 1;
    }

    /* ================================================================
     * 野猪推车
     * ================================================================ */
    launchCart(row) {
      const cart = this.carts[row];
      if (!cart || cart.used) return;
      cart.used = true;
      cart.launching = true;
      cart.vx = 760;
      this.audio.sfx('boar');
      this.toast('野猪出栏！一行清空', '#ffcf8a', 1.6);
      this.shake(6);
    }

    updateCarts(dt) {
      for (const c of this.carts) {
        if (!c.launching) continue;
        c.x += c.vx * dt;
        this.fx.dust(c.x - 20, G.cy(c.row) + 34, 'rgba(160,140,110,.55)');
        this.zombies.forEach(z => {
          if (z.dead || z.row !== c.row) return;
          if (Math.abs(z.x - c.x) < 54 && z.y > G.cy(c.row) - 40) {
            this.damageZombie(z, 99999, { boar: true, ignoreInvuln: true });
          }
        });
        if (c.x > SG.W + 80) { c.launching = false; c.x = CART_X; }
      }
    }

    boarCharge(row, startX, dmg, x, isSkill) {
      this.addBullet({
        x: startX + 20, y: G.cy(row) - 4, vx: 620, vy: 0, row,
        dmg, type: 'boar', projType: 'boar', pierce: 99, ignoreInvuln: true,
        boarRun: true,
      });
      this.audio.sfx('boar');
      this.fx.dust(startX, G.cy(row) + 30, 'rgba(180,150,110,.7)');
    }

    /* ================================================================
     * 技能 API（供植物专属技能调用）
     * ================================================================ */
    buffPlant(p, opt) {
      p.buffRate = opt.rate || p.buffRate || 1;
      p.buffDmg = opt.dmg || p.buffDmg || 1;
      p.buffT = Math.max(p.buffT || 0, opt.time || 5);
      p.buffName = opt.name;
      this.fx.ring(p.cx, p.cy, 40, opt.bad ? '#ff8a8a' : '#ffe08a');
    }
    globalBuff(opt) {
      this.globalRate = opt.rate || 1;
      this.globalRateT = opt.time || 8;
      this.plants.forEach(p => this.fx.ring(p.cx, p.cy, 34, '#c9ff7a'));
      this.toast((opt.name || '强化') + '！', '#c9ff7a', 1.4);
    }
    globalDamage(dmg, opt) {
      opt = opt || {};
      this.zombies.forEach(z => {
        if (z.dead) return;
        this.damageZombie(z, dmg, {});
        if (opt.knock) z.x = Math.min(G.right + 80, z.x + opt.knock);
        if (opt.slow) { z.slow = Math.max(z.slow, 3); }
      });
      this.fx.flash('#ffb03a', .2);
      this.shake(10);
    }
    freezeAll(t) {
      this.zombies.forEach(z => { if (!z.dead) { z.slow = Math.max(z.slow, t); } });
      this.fx.flash('#bfe9ff', .3);
      this.audio.sfx('magic');
    }
    rainProjectiles(type, dmg) {
      for (let r = 0; r < G.rows; r++) {
        this.addBullet({ x: G.x + 30, y: G.cy(r) - 10, vx: 900, vy: 0, row: r, dmg, type: 'cannonBig', pierce: 99, projType: 'cannon' });
      }
      this.audio.sfx('shootHeavy');
      this.shake(6);
    }
    rowSpears(row, times, dmg) {
      const zs = this.zombiesInRow(row).filter(z => z.x > G.x);
      if (!zs.length) { this.toast('这一行没有绿豆', '#aaa', 1); return; }
      let n = 0;
      const iv = setInterval(() => {
        if (this.state !== 'playing' || this.destroyed) { clearInterval(iv); return; }
        const target = U.pick(this.zombiesInRow(row).filter(z => z.x > G.x));
        if (target) {
          this.damageZombie(target, dmg, {});
          this.fx.hit(target.x, target.y - 50, '#fff2c9');
          this.addBullet({ x: G.x + 20, y: G.cy(row) - 10, vx: 1400, vy: 0, row, dmg: 0, pierce: 99, type: 'spear', ghost: true });
        }
        if (++n >= times) clearInterval(iv);
      }, 90);
      this.audio.sfx('shoot');
    }
    mineRain(n) {
      const empty = [];
      for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
        if (!this.plantAt(c, r)) empty.push({ c, r });
      }
      U.sample(empty, n).forEach(({ c, r }) => {
        this.placePlant('rice_mine', c, r, { free: true, skill: true });
        this.fx.ring(G.cx(c), G.cy(r), 30, '#ffb03a');
      });
    }
    boarStorm(n) {
      for (let i = 0; i < n; i++) {
        const row = U.randInt(0, G.rows - 1);
        setTimeout(() => {
          if (this.state !== 'playing' || this.destroyed) return;
          this.addBullet({
            x: SG.W + 40, y: G.cy(row) - 4, vx: -720, vy: 0, row,
            dmg: 2000, type: 'boar', projType: 'boar', pierce: 99, ignoreInvuln: true, boarRun: true,
          });
          this.audio.sfx('boar');
        }, i * 140);
      }
      this.shake(10);
    }
    strikeLightning(col, row, opt) {
      opt = opt || {};
      const x = G.cx(col), y = G.cy(row) + 20;
      this.fx.lightning(x + U.rand(-40, 40), -20, x, y, '#dff4ff');
      this.fx.flash('#cfe4ff', .45);
      this.audio.sfx('thunder');
      this.shake(10);
      this.fx.explode(x, y, 50, '#bfe9ff');
      const p = this.plantAt(col, row);
      if (p) {
        const dmg = opt.dmg != null ? opt.dmg : p.maxHp * (opt.dmgRatio || .35);
        this.damagePlant(p, dmg, { lightning: true });
        p.burnT = 1;
        for (let i = 0; i < 8; i++) this.fx.spawn({ x, y: y - 20, vx: U.rand(-80, 80), vy: U.rand(-180, -60), life: .6, size: 4, color: '#ff8a3a', shape: 'circle', glow: 1 });
      }
    }

    /* ================================================================
     * 种植 / 冰红茶
     * ================================================================ */
    placePlant(typeId, col, row, opt) {
      opt = opt || {};
      if (this.plantAt(col, row)) return null;
      const def = SG.PLANTS[typeId];
      if (!def) return null;
      if (!opt.free) {
        const card = this.cards.find(c => c.id === typeId);
        if (!card) return null;
        if (card.cd > 0) { this.toast('还没冷却好', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
        if (this.sun < def.cost) { this.toast('烤鸡不够', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
        this.sun -= def.cost;
        card.cd = card.cdMax;
      }
      const p = {
        id: typeId, type: typeId, def, row, col,
        cx: G.cx(col), cy: G.cy(row), x: G.cx(col), y: G.cy(row),
        hp: def.hp, maxHp: def.hp,
        timer: 0, t: U.rand(0, 6), fire: 0, dead: false,
        enhanced: false, redhot: 0, stun: 0, invuln: 0, thorns: 0,
        buffRate: 1, buffDmg: 1, buffT: 0, seed: U.rand(0, 10),
        hurtT: 0, flashT: 0, zapT: 0,
      };
      this.plants.push(p);
      this.fx.ring(p.cx, p.cy, 44, '#c9ff9a');
      this.fx.leaf(p.cx, p.cy, 6);
      this.audio.sfx('plant');
      SG.Store.see && SG.Store.see(typeId);
      this.onEvent({ type: 'plant', id: typeId });
      // 彩蛋 Boss（0.05%）
      if (!opt.free && this.level && this.level.rareBoss && !this.rareBossSpawned && U.chance(0.0005)) {
        this.spawnRareBoss();
      }
      return p;
    }

    removePlant(p) {
      p.dead = true;
      this.plants = this.plants.filter(x => x !== p);
    }

    spawnRareBoss() {
      this.rareBossSpawned = true;
      const id = U.chance(.5) ? 'egg_doctor' : 'egg_dj';
      const z = this.spawnZombie(id, U.randInt(0, G.rows - 1), { x: SG.W + 40 });
      this.fx.flash('#ffe08a', .4);
      this.audio.sfx('magic');
      this.announceWave('彩蛋出现！', true);
      this.toast(id === 'egg_dj' ? 'DJ 豆角开始跳街舞，水稻攻速 -30%！' : '无害绿豆博士来吐豆子了（不疼）', '#ff9ecb', 3);
      if (id === 'egg_dj') this.fogSlow = .7;
      return z;
    }

    useTeaOnPlant(p) {
      if (this.tea <= 0) return;
      if (!p || p.dead) return;
      this.tea--;
      this.teaFlash = 1;
      this.audio.sfx('tea');
      this.fx.ring(p.cx, p.cy, 60, '#ffd166');
      this.text(p.cx, p.cy - 60, p.def.skill ? p.def.skill.name : '强化！', '#ffd166', 20);
      if (p.def.skill) {
        try { p.def.skill.run(this, p); } catch (e) { console.error(e); }
      } else {
        this.buffPlant(p, { rate: 2, time: 6 });
      }
      // 对掏模式：无论技能内容，算一次有效出牌
      if (this.mode === 'duel') { this.duelActions = (this.duelActions || 0) + 1; }
    }

    /** 对掏模式：开一局（重置并清理波次，双方都是同一套引擎的独立实例） */
    duelStart(cfg) {
      cfg = cfg || {};
      this.state = 'playing';
      this.paused = false;
      this.t = 0;
      this.levelTime = 0;
      this.score = 0;
      this.kills = 0;
      this.combo = 0;
      this.waves = [];
      this.spawnQueue = [];
      this.bossSpawned = true;
      this.duelScore = { rice: 0, mung: 0 };
      this.duelActions = 0;
      this.duelTime = cfg.time || 120;
      this.duelMult = cfg.mult || 1;
      if (cfg.sun != null) this.sun = cfg.sun;
      if (cfg.tea != null) this.tea = cfg.tea;
      this.duelZombieCap = 28;
      this.audio.music('tense');
      return this;
    }

    /** 对掏模式：推进对局时钟，返回剩余秒数 */
    duelTick(dt) {
      if (this.state !== 'playing') return 0;
      this.duelTime = Math.max(0, (this.duelTime || 0) - dt);
      return this.duelTime;
    }

    buyTea() {
      if (this.tea >= TEA_MAX) { this.toast('冰红茶最多存 3 瓶', '#ffd166', 1.2); return; }
      if (this.sun < TEA_COST) { this.toast('烤鸡不够（需要 100）', '#ff9b9b', 1.2); this.audio.sfx('error'); return; }
      this.sun -= TEA_COST;
      this.tea++;
      this.teaFlash = 1;
      this.audio.sfx('tea');
      this.toast('兑换了一瓶冰红茶', '#ffd166', 1.2);
    }

    /* ================================================================
     * 兑换码
     * ================================================================ */
    redeemCode(str) {
      const s = String(str || '').replace(/\s/g, '');
      if (s === '我是神农666') {
        if (!this.cards.find(c => c.id === 'warrior_rice')) {
          this.cards.push({ id: 'warrior_rice', def: SG.PLANTS.warrior_rice, cd: 0, cdMax: SG.PLANTS.warrior_rice.cd, cost: SG.PLANTS.warrior_rice.cost });
        }
        SG.Store.unlockCode('shennong');
        this.fx.flash('#fff2a0', .5);
        this.audio.sfx('magic');
        this.announceWave('超级战神稻 · 解锁！', true);
        this.toast('隐藏植物「超级战神稻」已加入卡槽', '#ffe08a', 2.4);
        return { ok: true, msg: '隐藏植物「超级战神稻」已解锁！' };
      }
      if (s === '我是绿豆666') {
        if (!this.cards.find(c => c.id === '__mung_god')) {
          this.cards.push({ id: '__mung_god', def: SG.ZOMBIES.mung_god, cd: 0, cdMax: 0, special: true, cost: 0 });
        }
        SG.Store.unlockCode('mung');
        this.audio.sfx('bossRoar');
        this.announceWave('绿豆神 · 待命', true);
        this.toast('隐藏僵尸「绿豆神」已加入卡槽（慎用）', '#c9a0ff', 2.4);
        return { ok: true, msg: '隐藏僵尸「绿豆神」已解锁！点它一下，全场同归于尽。' };
      }
      if (s === '对面是我蝶') {
        if (this.mode === 'duel') {
          // 对掏专用：在单场内直接生效不刷记录，真正的"巨量资源"由对掏场景发给双方
          this.addSun(9999, 640, 300);
          this.toast('巨量资源到账！', '#ffe08a', 2);
          return { ok: true, msg: '巨量资源已到账（对掏模式）' };
        }
        return { ok: true, msg: '这句咒语只在对掏模式生效。这里是一段复读人生。' };
      }
      return { ok: false, msg: '这个码不对。要不要试试「我是神农666」？' };
    }

    /* ================================================================
     * 渲染
     * ================================================================ */
    render() {
      const ctx = this.ctx;
      ctx.save();
      // 震屏
      let sx = 0, sy = 0;
      if (this.fx.shakeT > 0) {
        sx = U.rand(-1, 1) * this.fx.shakeAmp;
        sy = U.rand(-1, 1) * this.fx.shakeAmp;
      }
      ctx.translate(sx, sy);

      // 对掏模式：绿豆方视角镜像渲染（水平翻转世界，HUD 不镜像）
      if (this.duelMirror) {
        ctx.save();
        ctx.translate(SG.W, 0);
        ctx.scale(-1, 1);
        this.drawWorld(ctx);
        ctx.restore();
      } else {
        this.drawWorld(ctx);
      }
      ctx.restore();

      // HUD（不震屏、不镜像）
      SG.HUD.render(this, ctx);
      // 拖拽幽灵
      if (!this.duelMirror) this.drawDrag(ctx);
    }

    drawWorld(ctx) {
      // 背景
      const scene = (this.level && this.level.scene) || 'gate';
      SG.Art.drawScene(ctx, scene, this.realT);

      // 机制底层
      if (this.mech && this.mech.renderBack) this.mech.renderBack(this, ctx);

      // 格子高亮
      this.drawHover(ctx);

      // 野猪推车（在植物后面）
      this.drawCarts(ctx);

      // 植物
      for (const p of this.plants) {
        if (p.dead) continue;
        SG.Art.drawPlant(ctx, p.type, p.cx, p.cy + 4, p.t, {
          fire: p.fire, enhanced: p.enhanced, redhot: p.redhot > 0,
          frozen: p.stun > 0, hurt: p.hurtT > 0, seed: p.seed,
        });
        // 血条
        if (p.hp < p.maxHp * .999) {
          const w = 54, h = 5;
          const x = p.cx - w / 2, y = p.cy + 40;
          D.rr(ctx, x, y, w, h, 2.5); ctx.fillStyle = 'rgba(30,20,10,.45)'; ctx.fill();
          D.rr(ctx, x, y, w * Math.max(0, p.hp / p.maxHp), h, 2.5);
          ctx.fillStyle = p.hp / p.maxHp > .5 ? '#8ed44f' : p.hp / p.maxHp > .25 ? '#ffd166' : '#ff6b4a';
          ctx.fill();
        }
        // buff 名称
        if (p.buffT > 0 && p.buffName) {
          D.text(ctx, p.buffName, p.cx, p.cy - 58, { size: 10, align: 'center', color: '#ffe08a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
        }
        if (p.redhot > 0) {
          D.text(ctx, '红温', p.cx, p.cy - 48, { size: 11, align: 'center', color: '#ff8a5a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
        }
      }

      // 僵尸
      const zs = this.zombies.slice().sort((a, b) => (a.row - b.row) || (b.x - a.x));
      for (const z of zs) {
        if (z.dead) {
          const k = 1 - z.deadT / .7;
          ctx.save(); ctx.globalAlpha = Math.max(0, k);
          ctx.translate(0, (1 - k) * 22);
          SG.Art.drawZombie(ctx, z.type, z.x, z.y, this.realT, {
            walk: z.walkPhase, scale: z.def.scale, invuln: z.invuln > 0,
            slow: z.slow > 0, shield: z.shield, smash: z.smashPhase > 0 ? 1 - z.smashPhase : 0,
          });
          ctx.restore();
        } else {
          SG.Art.drawZombie(ctx, z.type, z.x, z.y, this.realT, {
            walk: z.walkPhase, scale: z.def.scale, invuln: z.invuln > 0,
            slow: z.slow > 0, shield: z.shield,
            smash: z.smashPhase > 0 ? 1 - z.smashPhase : 0, pop: z.pop,
            burn: z.hurtT > 0,
          });
          // 血条
          if (z.hp < z.maxHp) {
            const w = 46 * (z.def.scale || 1), h = 5;
            const x = z.x - w / 2, y = z.y - 96 * (z.def.scale || 1) - 10;
            D.rr(ctx, x, y, w, h, 2.5); ctx.fillStyle = 'rgba(20,20,10,.5)'; ctx.fill();
            D.rr(ctx, x, y, w * Math.max(0, z.hp / z.maxHp), h, 2.5);
            ctx.fillStyle = '#c0392b'; ctx.fill();
            if (z.maxShield > 0 && z.shield > 0) {
              D.rr(ctx, x, y - 7, w * (z.shield / z.maxShield), 4, 2);
              ctx.fillStyle = '#ffe08a'; ctx.fill();
            }
          }
        }
      }

      // 子弹
      this.drawBullets(ctx);

      // 阳光
      for (const s of this.suns) this.drawSunToken(ctx, s);

      // 粒子
      this.fx.render(ctx);

      // 机制上层
      if (this.mech && this.mech.render) this.mech.render(this, ctx);

      // 下两行遮罩、雨
      if (this.weatherRain > 0) this.fx.renderRain(ctx, this.weatherRain);

      // 神威变暗
      if (this.darkT > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(.45, this.darkT * .2);
        ctx.fillStyle = '#120a1e';
        ctx.fillRect(0, 0, SG.W, SG.H);
        ctx.restore();
      }

      // 危险边缘
      const danger = this.zombies.some(z => !z.dead && z.x < 300);
      if (danger) {
        ctx.save();
        const a = .12 + .1 * Math.sin(this.realT * 8);
        const vg = ctx.createLinearGradient(0, 0, 140, 0);
        vg.addColorStop(0, 'rgba(200,40,40,' + a + ')'); vg.addColorStop(1, 'rgba(200,40,40,0)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, 140, SG.H);
        ctx.restore();
      }

      this.fx.renderScreen(ctx);
    }

    drawHover(ctx) {
      let cell = this.hoverCell;
      if (this.drag && this.drag.kind === 'plant') cell = this.drag.cell;
      if (!cell) return;
      const x = G.x + cell.col * G.cw, y = G.y + cell.row * G.ch;
      const occupied = !!this.plantAt(cell.col, cell.row);
      ctx.save();
      ctx.globalAlpha = .55 + .1 * Math.sin(this.realT * 6);
      D.rr(ctx, x + 3, y + 3, G.cw - 6, G.ch - 6, 12);
      ctx.fillStyle = occupied ? 'rgba(200,60,60,.16)' : 'rgba(255,255,255,.24)';
      ctx.fill();
      ctx.strokeStyle = occupied ? 'rgba(220,80,80,.85)' : 'rgba(255,255,200,.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -this.realT * 30;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawCarts(ctx) {
      for (const c of this.carts) {
        if (c.used && !c.launching) continue;
        const y = G.cy(c.row) + 26;
        SG.Art.drawPlant(ctx, 'boar_rider', c.x + (c.launching ? 0 : 0), y, this.realT + c.bob, {
          fire: c.launching ? 1 : 0, scale: .92,
        });
        if (!c.launching) {
          // 待命标记
          ctx.save();
          ctx.globalAlpha = .4 + .2 * Math.sin(this.realT * 3 + c.row);
          ctx.beginPath(); ctx.ellipse(c.x, y + 22, 26, 7, 0, 0, 7);
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
      }
    }

    drawBullets(ctx) {
      for (const b of this.bullets) {
        ctx.save();
        if (b.lob) {
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot || 0);
          ctx.beginPath(); ctx.ellipse(0, 0, 8, 8, 0, 0, 7);
          ctx.fillStyle = '#7bbf4a'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
          ctx.restore();
          continue;
        }
        if (b.type === 'boar') {
          // 野猪冲撞
          const img = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
          ctx.translate(b.x, b.y - 6);
          ctx.scale(-1, 1);
          if (img && img.complete && img.width) {
            ctx.save();
            ctx.scale(.16, .16);
            ctx.drawImage(img, -270, -270, 540, 540);
            ctx.restore();
          } else {
            ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, 0, 0, 7);
            ctx.fillStyle = '#8a7d72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.restore();
          continue;
        }
        if (b.type === 'mungShot' || b.type === 'coin') {
          ctx.translate(b.x, b.y);
          ctx.beginPath(); ctx.arc(0, 0, b.type === 'coin' ? 8 : 6, 0, 7);
          ctx.fillStyle = b.type === 'coin' ? '#ffd166' : '#7bbf4a'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
          if (b.type === 'coin') D.text(ctx, '¥', 0, 0, { size: 9, align: 'center', color: '#8a6320' });
          ctx.restore(); continue;
        }
        if (b.type === 'cannon' || b.type === 'cannonBig') {
          ctx.translate(b.x, b.y);
          const s = b.type === 'cannonBig' ? 9 : 7;
          ctx.beginPath(); ctx.arc(0, 0, s, 0, 7);
          ctx.fillStyle = '#ffe08a'; ctx.fill();
          ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
          ctx.beginPath(); ctx.arc(-2, -2, s * .4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
          ctx.restore(); continue;
        }
        if (b.type === 'ice') {
          ctx.translate(b.x, b.y); ctx.rotate(this.realT * 6);
          for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(3, 0); ctx.lineTo(0, 7); ctx.lineTo(-3, 0); ctx.closePath();
            ctx.fillStyle = 'rgba(190,240,255,.95)'; ctx.fill();
            ctx.strokeStyle = '#3a7bd5'; ctx.lineWidth = 1; ctx.stroke();
          }
          ctx.restore(); continue;
        }
        if (b.type === 'spear') {
          ctx.translate(b.x, b.y); ctx.rotate(-0.06);
          ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(12, 0);
          ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 4; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(8, -4); ctx.lineTo(8, 4); ctx.closePath();
          ctx.fillStyle = '#e8e8f0'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore(); continue;
        }
        // 普通稻粒
        ctx.translate(b.x, b.y);
        D.grain(ctx, 0, 0, 5, 9, 1.2, '#ffe08a', '#8a6320');
        ctx.restore();
      }
      // 光束
      if (this.beams) {
        for (const bm of this.beams) {
          ctx.save();
          ctx.globalAlpha = bm.t / .22;
          const grd = ctx.createLinearGradient(bm.x1, bm.y1, bm.x1, bm.y1 + 6);
          ctx.strokeStyle = bm.color || '#9be7ff';
          ctx.lineWidth = 12;
          ctx.lineCap = 'round';
          ctx.shadowColor = bm.color; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
          ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
          ctx.restore();
        }
      }
    }

    drawSunToken(ctx, s) {
      ctx.save();
      ctx.translate(s.x, s.y);
      if (s.collect > 0) ctx.globalAlpha = Math.max(0, 1 - s.collect);
      const pulse = 1 + Math.sin(this.realT * 4 + s.x) * .05 + (s.pop || 0) * .2;
      ctx.scale(pulse, pulse);
      // 光晕
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
      g.addColorStop(0, 'rgba(255,230,140,.55)');
      g.addColorStop(1, 'rgba(255,230,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
      // 鸡腿
      D.drumstick(ctx, 0, 0, 1.12, this.realT + s.x * .01);
      // 数字
      D.text(ctx, s.value, 0, 22, { size: 11, align: 'center', color: '#ffd166', stroke: 'rgba(60,30,10,.8)', strokeW: 3 });
      ctx.restore();
    }

    drawDrag(ctx) {
      if (!this.drag) return;
      const d = this.drag;
      if (d.kind === 'plant') {
        const def = d.card.def;
        ctx.save();
        ctx.globalAlpha = .82;
        SG.Art.drawPlant(ctx, def.id, d.x, d.y, this.realT, { scale: .95, fire: 0 });
        ctx.restore();
        // 价格
        D.text(ctx, def.cost, d.x, d.y + 52, { size: 14, align: 'center', color: '#ffd166', stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
      } else if (d.kind === 'tea') {
        ctx.save();
        ctx.globalAlpha = .9;
        D.teaBottle(ctx, d.x, d.y, 1.7, this.realT, 1);
        // 目标植物高亮
        const p = this.plantAtPointer(d.x, d.y);
        if (p) {
          ctx.globalAlpha = .6;
          ctx.beginPath(); ctx.arc(p.cx, p.cy, 48, 0, 7);
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]); ctx.lineDashOffset = -this.realT * 40; ctx.stroke();
          ctx.setLineDash([]);
          D.text(ctx, '放下触发技能', p.cx, p.cy - 66, { size: 13, align: 'center', color: '#ffe08a', stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
        }
        ctx.restore();
      }
    }

    /* ================================================================
     * 输入
     * ================================================================ */
    pointerPos(e) {
      const r = this.canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * SG.W;
      const y = (e.clientY - r.top) / r.height * SG.H;
      return { x, y };
    }

    plantAtPointer(x, y) {
      const c = G.cellAt(x, y);
      if (!c) return null;
      return this.plantAt(c.col, c.row);
    }

    onPointerDown(e) {
      if (this.state !== 'playing' || this.paused) return;
      SG.Audio.init();
      const { x, y } = this.pointerPos(e);
      this.pointer = { x, y };

      // 1) 先收集烤鸡
      for (const s of this.suns) {
        if (s.collect > 0) continue;
        if (Math.hypot(s.x - x, s.y - y) < 40) {
          this.collectSun(s);
          return;
        }
      }

      // 2) HUD 热区
      for (const h of this.hotspots) {
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          if (h.type === 'card') {
            const card = this.cards[h.index];
            if (!card) return;
            if (card.cd > 0 || (card.cost > this.sun && !card.special)) {
              this.audio.sfx('error');
              this.toast(card.cd > 0 ? '冷却中…' : '烤鸡不够', '#ff9b9b', .9);
              return;
            }
            this.drag = { kind: 'plant', card, x, y, moved: false, sx: x, sy: y, cell: this.cellUnder(x, y) };
            this.selectedCard = card;
            this.audio.sfx('click');
            return;
          }
          if (h.type === 'tea') {
            if (this.tea <= 0) { this.toast('还没有冰红茶，击杀绿豆有 15% 掉落', '#ffd166', 1.4); return; }
            this.drag = { kind: 'tea', x, y, moved: false, sx: x, sy: y };
            this.audio.sfx('click');
            return;
          }
          if (h.type === 'buyTea') { this.buyTea(); return; }
          if (h.type === 'code') { this.onEvent({ type: 'openCode' }); return; }
          if (h.type === 'pause') { this.onEvent({ type: 'pause' }); return; }
          if (h.type === 'speed') {
            this.speed = this.speed === 1 ? 2 : 1;
            this.toast('速度 ×' + this.speed, '#fff', .8);
            return;
          }
          return;
        }
      }

      // 3) 点选卡片后的落点
      if (this.selectedCard && !this.drag) {
        const cell = this.cellUnder(x, y);
        if (cell) {
          this.tryPlaceSelected(cell);
          return;
        }
      }

      // 4) 空白点击取消选择
      this.selectedCard = null;
    }

    cellUnder(x, y) {
      const c = G.cellAt(x, y);
      return c;
    }

    tryPlaceSelected(cell) {
      const card = this.selectedCard;
      if (!card) return;
      if (this.plantAt(cell.col, cell.row)) {
        this.toast('这里已经有水稻了', '#ff9b9b', 1);
        this.audio.sfx('error');
        return;
      }
      if (card.special) {
        this.spawnZombie('mung_god', cell.row, { x: G.cx(cell.col) });
        this.cards = this.cards.filter(c => c !== card);
        this.selectedCard = null;
        return;
      }
      const p = this.placePlant(card.id, cell.col, cell.row);
      if (!p) return;
      this.selectedCard = null;
    }

    onPointerMove(e) {
      const { x, y } = this.pointerPos(e);
      this.pointer = { x, y };
      this.hoverCell = this.cellUnder(x, y);
      if (this.drag) {
        this.drag.x = x; this.drag.y = y;
        if (Math.hypot(x - (this.drag.sx || x), y - (this.drag.sy || y)) > 5) this.drag.moved = true;
        this.drag.cell = this.cellUnder(x, y);
      }
    }

    onPointerUp(e) {
      if (!this.drag) return;
      const { x, y } = this.pointerPos(e);
      const d = this.drag;
      this.drag = null;
      if (!d.moved) return; // 只是点了一下卡片 → 保持选中
      if (d.kind === 'plant') {
        const cell = this.cellUnder(x, y);
        if (cell) {
          if (this.plantAt(cell.col, cell.row)) {
            this.toast('这里已经有水稻了', '#ff9b9b', 1);
            this.audio.sfx('error');
          } else if (d.card.special) {
            this.spawnZombie('mung_god', cell.row, { x: G.cx(cell.col) });
            this.cards = this.cards.filter(c => c !== d.card);
            this.selectedCard = null;
          } else {
            this.placePlant(d.card.id, cell.col, cell.row);
            this.selectedCard = null;
          }
        }
      } else if (d.kind === 'tea') {
        const p = this.plantAtPointer(x, y);
        if (p) this.useTeaOnPlant(p);
        else this.toast('冰红茶要拖到水稻身上', '#ffd166', 1.2);
      }
    }

    /* ================================================================
     * 事件
     * ================================================================ */
    emitEvent(type, data) {
      this.events.push({ type, data, at: this.t });
    }

    processEvents() {
      if (!this.events.length) return;
      const evs = this.events;
      this.events = [];
      evs.forEach(ev => this.onEvent(ev));
    }
  }

  SG.Battle = Battle;
})(window.SG);
