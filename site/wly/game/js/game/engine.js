/* =========================================================================
 * 神农大战绿豆 · 战斗核心 v2.0
 * 模式：story / endless / challenge / entertainment / duel
 * 5 行 × 10 列；底座/护盾叠加；红温层数；百草枯；冰红茶改版；品质特效
 * 特殊僵尸/ Boss AI 与阶段切换在 engine_boss.js 中实现（通过钩子调用）
 * ========================================================================= */
(function (SG) {
  'use strict';
  const U = SG.U, D = SG.D, G = SG.GRID;
  const INK = '#2c2118';

  const CART_X = 182;
  const HOUSE_X = 104;
  const SPAWN_X = SG.W + 50;
  const TEA_MAX = 5;
  const TEA_COST = 400;
  const TEA_CD = 20;
  const TEA_DROP = 0.075;
  const TEA_WAKE_T = 15;

  class Battle {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = opts || {};
      this.mode = this.opts.mode || 'story';
      this.extra = this.opts.extra || {};
      this.level = this.opts.level || null;
      this.audio = SG.Audio;
      this.fx = new SG.FX();
      this.paused = true;
      this.state = 'init';
      this.speed = 1;
      this.t = 0;
      this.realT = 0;
      this.events = [];
      this.timers = [];
      this.onEnd = this.opts.onEnd || function () { };
      this.onEvent = this.opts.onEvent || function () { };

      // 世界
      this.plants = [];
      this.zombies = [];
      this.bullets = [];
      this.suns = [];
      this.carts = [];
      this.pandas = [];
      this.teaTokens = [];
      this.lavaCells = [];
      this.toasts = [];
      this.announce = null;
      this.bosses = [];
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
      this.cardPage = 0;
      this.selectedCard = null;
      this.selectedTool = null;
      this.drag = null;
      this.hoverCell = null;
      this.hotspots = [];
      this.weatherRain = 0;
      this.rareBossSpawned = false;
      this.dialogLocks = 0;
      this.fogSlow = 1;
      this.globalRate = 1;
      this.globalRateT = 0;
      this.globalDmg = 1;
      this.teaCap = TEA_MAX;
      this.teaDrop = TEA_DROP;
      this.teaCost = TEA_COST;
      this.teaCd = 0;
      this.teaCdMax = TEA_CD;
      this.teaTokenMode = false;
      this.spawnStop = false;
      this.plantSleepAll = false;
      this.challengeBossId = (this.opts.extra && this.opts.extra.challengeBoss) || null;
      this.challengeWin = false;
      this.bigRiceCost = 9000;
      this.duel = null;
      this.timeLeft = 0;
      this.mechId = null;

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
      this.endlessNextMech = 5000;
      this.endlessNextBoss = 10000;
      this.endlessBossesSpawned = 0;

      // v2.0 作战准备：玩家在关卡开始前自选的阵容（最多 10 种）
      this.lineup = (Array.isArray(opts.lineup) && opts.lineup.length) ? opts.lineup.slice(0, 10) : null;
      this.initMode();
      this.initCards(this.lineup || undefined);
      this.initCarts();
      this.initMechanic();
      this.initDuel();
    }

    /* ================================================================
     * 初始化
     * ================================================================ */
    initMode() {
      if (this.mode === 'endless') {
        const lv = this.level = this.level || {};
        lv.waves = [];
        this.waves = [];
        this.waveTotal = 0;
        this.sun = lv.startSun != null ? lv.startSun : 175;
      }
      if (this.mode === 'challenge') {
        const lv = this.level || {};
        if (lv.boss && lv.boss.id) this.challengeBossId = lv.boss.id;
      }
    }

    initCards(ids) {
      const lv = this.level || {};
      let list;
      if (this.mode === 'entertainment') {
        // V1.3：随机 / 恶搞礼盒模式固定 10 个卡槽，每个卡槽都是对应的礼盒（每张卡只能用一次）
        const gm = this.extra.giftMode === 'gift_prank' ? 'gift_prank' : 'gift_surprise';
        list = new Array(10).fill(gm);
      } else if (this.mode === 'duel') {
        list = (this.extra.seeds && this.extra.seeds.length ? this.extra.seeds : SG.PLANT_ORDER.slice(0, 9)).slice();
      } else if (ids && ids.length) {
        // 作战准备阶段带进来的自选阵容：最多 10 种
        list = ids.slice(0, 10);
      } else if (this.mode === 'endless') {
        list = (lv.seeds && lv.seeds.length) ? lv.seeds.slice() : SG.PLANT_ORDER.slice(0, 5);
      } else if (lv.seeds && lv.seeds.length) {
        list = lv.seeds.slice();
      } else {
        list = SG.PLANT_ORDER.slice();
      }
      // 过滤掉已删除/不存在的 id
      list = list.filter(id => SG.PLANTS[id]);
      this.cardIds = list;
      this.cards = list.map(id => this.makeCard(id));
      if (this.mode === 'entertainment') this.cards.forEach(c => { c.maxCards = 1; c.used = 0; });
      this.cardPage = 0;
    }

    makeCard(id) {
      const def = SG.PLANTS[id];
      const cost = def.dynamicCost ? this.bigRiceCost : def.cost;
      return {
        id, def, quality: def.quality || 'white',
        cd: 0, cdMax: def.cd || 0, cost,
        used: 0, maxCards: def.maxCards || Infinity,
        special: false,
      };
    }

    initCarts() {
      this.carts = [];
      for (let r = 0; r < G.rows; r++) {
        this.carts.push({ row: r, x: CART_X, used: false, launching: false, vx: 0, bob: U.rand(0, 6) });
      }
    }

    initMechanic() {
      const cfg = this.level && this.level.mechanic;
      if (!cfg || cfg.id === 'none') { this.mech = null; this.mechId = null; return; }
      this.setMechanic(cfg.id, cfg);
    }

    setMechanic(id, cfg) {
      const def = SG.MECHANICS[id];
      if (!def) { this.mech = null; this.mechId = null; return; }
      cfg = cfg || { id };
      this.mech = def.make(cfg);
      this.mech.cfg = Object.assign({ id, title: def.title, short: def.short, guide: def.guide }, cfg);
      this.mech.meta = def;
      this.mechId = id;
      // 让“点机制查看引导”在无尽随机机制与挑战关也显示正确的说明
      if (this.level) this.level.mechanic = this.mech.cfg;
    }

    initDuel() {
      if (this.mode !== 'duel') return;
      const ex = this.extra;
      this.duel = {
        // V1.2：对掏不再有基地血量。15 分钟到点水稻胜；任何绿豆突破底线则绿豆胜。
        p1Base: 100, p2Base: 100,
        jx: 300, jxPerSec: 50, jxTimer: 0, jxRate: 50,
        sunTimer: 7, sunRate: 25,
        pool: (ex.zombies && ex.zombies.length ? ex.zombies : ['mung_grunt', 'mung_pot', 'mung_runner', 'mung_ghost', 'mung_notes', 'mung_jumper_safe']).filter(id => SG.ZOMBIES[id]),
        sel: 0, row: 2,
        timeLeft: ex.timeLimit || 900,
        over: false, overReason: '',
        dragIndex: -1,
        p1Name: 'P1 神农', p2Name: 'P2 绿豆',
      };
      if (!this.duel.pool.length) this.duel.pool = ['mung_grunt'];
      this.cards.forEach(c => { c.cd = 0; });
    }

    start() {
      this.state = 'playing';
      this.paused = false;
      this.audio.music((this.level && this.level.bgm) || 'school');
      if (this.level && this.level.weather === 'rain') {
        this.weatherRain = 1;
        this.fx.updateRain(0, 1);
      }
      this.announceWave(this.mode === 'duel' ? '对掏开始！' : '准备迎战！', false);
    }

    /* ================================================================
     * 查询辅助
     * ================================================================ */
    plantAt(col, row, layer) {
      for (const p of this.plants) {
        if (p.dead || p.row !== row || p.col !== col) continue;
        if (layer) { if (p.layer === layer) return p; }
        else if (p.layer === 'main') return p;
      }
      return null;
    }
    plantsAt(col, row) {
      return this.plants.filter(p => !p.dead && p.col === col && p.row === row);
    }
    baseAt(col, row) { return this.plantAt(col, row, 'base'); }
    shieldAt(col, row) { return this.plantAt(col, row, 'shield'); }
    plantsInRow(row) { return this.plants.filter(p => !p.dead && p.row === row); }
    zombiesInRow(row) {
      return this.zombies.filter(z => {
        if (z.dead || z.charm || z.untargetableT > 0) return false;
        if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) return false;
        // 嘲讽：白蛋 / 金冠守卫会强制附近三行水稻优先攻击自己
        return z.row === row || (z.tauntT > 0 && Math.abs(z.row - row) <= 1);
      });
    }
    allZombiesAlive() { return this.zombies.filter(z => !z.dead); }
    cellCenter(col, row) { return { x: G.cx(col), y: G.cy(row) }; }

    /* ================================================================
     * 主更新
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

      if (this.mode === 'duel') this.updateDuel(dt);

      this.updateBigRicePrice(dt);
      this.updateSun(dt);
      this.updateWaves(dt);
      this.updatePlants(dt);
      this.updatePandas(dt);
      this.updateZombies(dt);
      this.updateBullets(dt);
      this.updateSuns(dt);
      this.updateTeaTokens(dt);
      this.updateCarts(dt);
      if (this.mech) this.mech.update(this, dt);
      if (this.updateLava) this.updateLava(dt);
      this.updateBosses(dt);
      if (this.dlcUpdate) this.dlcUpdate(dt);
      // 引擎内置定时器（替代 setTimeout：让暂停 / 加速 / 同步模拟都正确）
      for (let i = this.timers.length - 1; i >= 0; i--) {
        const tm = this.timers[i];
        tm.t -= dt;
        if (tm.t <= 0) { this.timers.splice(i, 1); try { tm.fn.call(this); } catch (err) { console.error(err); } }
      }
      this.fx.update(dt);
      if (this.weatherRain > 0) this.fx.updateRain(dt, this.weatherRain);

      // 卡片冷却 / 大稻动态价格
      for (const c of this.cards) {
        if (c.cd > 0) c.cd = Math.max(0, c.cd - dt);
        if (c.id === 'rice_big') c.cost = this.bigRiceCost;
      }
      this.teaCd = Math.max(0, this.teaCd - dt);
      this.teaFlash = Math.max(0, this.teaFlash - dt);
      this.sunFlash = Math.max(0, this.sunFlash - dt);

      // 计时与提示
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        this.toasts[i].t -= dt;
        if (this.toasts[i].t <= 0) this.toasts.splice(i, 1);
      }
      if (this.announce) {
        this.announce.t -= dt;
        if (this.announce.t <= 0) this.announce = null;
      }
      this.darkT = Math.max(0, this.darkT - dt);
      if (this.globalRateT > 0) {
        this.globalRateT = Math.max(0, this.globalRateT - dt);
        if (this.globalRateT <= 0) { this.globalRate = 1; }
      }
      this.fogSlow = this.zombies.some(z => !z.dead && z.type === 'egg_dj') ? 0.7 : 1;
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;

      // 无尽模式：分数节点
      if (this.mode === 'endless') this.updateEndlessEvents();

      this.processEvents();

      this.endCheckT += dt;
      if (this.endCheckT > .3) {
        this.endCheckT = 0;
        this.checkEnd();
      }
    }

    updateBigRicePrice(dt) {
      // 大稻：每秒降价 100
      if (this.bigRiceCost > 0) {
        this.bigRiceCost = Math.max(0, this.bigRiceCost - 100 * dt);
      }
    }

    updateDuel(dt) {
      const du = this.duel;
      if (!du || du.over) return;
      du.timeLeft -= dt;
      // P1 烤鸡
      du.sunTimer -= dt;
      if (du.sunTimer <= 0) { du.sunTimer = 7; this.addSun(du.sunRate, null, null, true); }
      // V1.2：绿豆方每秒获得 50 嘉希禾
      du.jx = Math.min(99999, du.jx + (du.jxPerSec || 50) * dt);
      if (du.timeLeft <= 0) {
        du.over = true; du.overReason = 'timeout';
        this.toast('15 分钟到点，水稻方获胜！', '#ffd166', 2);
        this.win();
      }
    }

    updateEndlessEvents() {
      // 每 5000 分：随机机制 + 换背景；每 10000 分：随机 Boss
      if (this.score >= this.endlessNextMech) {
        this.endlessNextMech += 5000;
        const pool = SG.MECH_ORDER.filter(id => id !== this.mechId);
        const id = U.pick(pool);
        this.setMechanic(id, { id });
        // 换背景（确保渲染缓存正常，不出现空白/偏移）
        const scenes = (SG.Art && SG.Art.sceneKeys) || ['gate'];
        let next = this.level.scene;
        for (let i = 0; i < 6 && next === this.level.scene; i++) next = U.pick(scenes);
        this.level.scene = next;
        this.announceWave('无尽变数：' + (this.mech.meta.title || id), true);
        this.toast('新机制：' + (this.mech.meta.title || id), '#8fe3ff', 2.4);
        this.audio.sfx('magic');
      }
      if (this.score >= this.endlessNextBoss) {
        this.endlessNextBoss += 10000;
        const pool = (SG.ZOMBIE_BOSSES || []).filter(id => SG.ZOMBIES[id]);
        if (pool.length) {
          const id = U.pick(pool);
          const z = this.spawnZombie(id, U.randInt(0, G.rows - 1), {});
          if (z) {
            this.endlessBossesSpawned++;
            this.toast('无尽 Boss 来袭：' + (SG.ZOMBIES[id].short || SG.ZOMBIES[id].name), '#ff9b6b', 2.4);
          }
        }
      }
      // 隐藏大 Boss 王大：无尽模式达到 600000 分（高考 600 分）后出现
      if (this.score >= 600000 && !this.wangdaSpawned) {
        this.wangdaSpawned = true;
        const zw = this.spawnZombie('wangda', 2, { rawHp: true });
        if (zw) {
          this.announceWave('王 大 登 场', true);
          this.toast('隐藏大 Boss · 王大：高考 600 分触发！', '#ff9b6b', 3.2);
          this.audio.sfx('bossRoar');
          this.shake(16);
        }
      }
      // V1.3：隐藏大 Boss 野猪王 —— 无尽模式达到 800000 分（高考 800 分）后与王大联手出场
      if (this.score >= 800000 && !this.boarKingSpawned) {
        this.boarKingSpawned = true;
        const zb = this.spawnZombie('boar_king', 2, { rawHp: true });
        if (zb) {
          this.announceWave('野 猪 王 登 场', true);
          this.toast('隐藏大 Boss · 野猪王：高考 800 分触发！', '#ffb03a', 3.2);
          this.audio.sfx('bossRoar');
          this.shake(18);
        }
      }
    }

    /* ================================================================
     * 烤鸡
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
        falling: true, life: fromPlant ? 18 : 26, pop: 0, collect: 0, auto: true, age: 0,
      });
    }

    updateSuns(dt) {
      for (let i = this.suns.length - 1; i >= 0; i--) {
        const s = this.suns[i];
        s.life -= dt;
        s.age = (s.age || 0) + dt;
        if (s.auto && s.collect <= 0 && s.age > 0.3) { this.collectSun(s); continue; }
        if (s.collect > 0) {
          s.collect += dt * 3;
          s.x = U.lerp(s.x, 100, .18); s.y = U.lerp(s.y, 52, .18);
          if (s.collect > 1) this.suns.splice(i, 1);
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
     * 冰红茶掉落物（车车菌阶段一/二使用）
     * ================================================================ */
    spawnTeaToken(x, y) {
      this.teaTokens.push({ x, y, life: 4, max: 4, bob: U.rand(0, 6) });
      if (this.teaTokens.length > 8) this.teaTokens.shift();
    }
    updateTeaTokens(dt) {
      for (let i = this.teaTokens.length - 1; i >= 0; i--) {
        const tk = this.teaTokens[i];
        tk.life -= dt;
        if (tk.life <= 0) {
          // 4 秒没捡：被车车菌夺走并饮用
          this.teaTokens.splice(i, 1);
          const ch = this.bosses.find(b => b.z && !b.z.dead && b.z.type === 'cheche');
          if (ch) {
            this.healZombie(ch.z, ch.z.maxHp * 0.03);
            this.toast('车车菌抢走了冰红茶，恢复 3% 生命！', '#ff9b6b', 1.6);
            this.fx.text(ch.z.x, ch.z.y - 140, '+3%', '#ff9b6b', 20);
          }
        }
      }
    }

    /* ================================================================
     * 波次
     * ================================================================ */
    updateWaves(dt) {
      // 挑战/剧情 Boss 登场（level.boss 调度）
      const lb = this.level && this.level.boss;
      if (lb && !this.bossSpawned && this.levelTime >= (lb.at != null ? lb.at : 60)) {
        this.bossSpawned = true;
        const z = this.spawnZombie(lb.id, lb.row != null ? lb.row : U.randInt(0, G.rows - 1), { hp: lb.hp, rawHp: true });
        if (this.mode === 'challenge' || (SG.ZOMBIES[lb.id] && SG.ZOMBIES[lb.id].challengeOnly)) this.spawnStop = true;
        if (z && this.mode === 'challenge') this.challengeBossId = lb.id;
      }
      if (this.mode === 'duel') return;
      if (this.spawnStop) return;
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

    genEndlessWave(dt) {
      if (this.spawnQueue.length) return;
      if (this.zombies.some(z => !z.dead && !z.isEgg && !z.charm)) return;
      this.endlessNextWave -= dt;
      if (this.endlessNextWave > 0) return;
      const n = this.waveIndex;
      this.endlessNextWave = Math.max(2.5, 7 - n * .15);
      const pool = ['mung_grunt', 'mung_grunt', 'mung_pot', 'mung_notes', 'mung_jock', 'mung_chef', 'mung_guard'];
      if (n >= 2) pool.push('mung_runner', 'mung_hopper', 'mung_twin');
      if (n >= 3) pool.push('mung_ghost', 'mung_spitter', 'mung_radio');
      if (n >= 5) pool.push('mung_pot', 'mung_bicep', 'mung_vaulter', 'mung_tutor');
      if (n >= 6) pool.push('mung_shenwei');
      if (n >= 7) pool.push('mung_lead', 'mung_math', 'mung_pilot_safe');
      if (n >= 9) pool.push('mung_giant', 'mung_armor');
      if (n >= 12) pool.push('mung_shenwei', 'mung_mech', 'mung_bulldozer');
      const clean = pool.filter(id => SG.ZOMBIES[id]);
      const count = Math.min(10, 2 + Math.floor(n * .55));
      const units = [];
      for (let i = 0; i < count; i++) {
        let z = U.pick(clean);
        if (n >= 5 && n % 5 === 0 && i === 0) z = 'mung_shenwei';
        if (!SG.ZOMBIES[z]) z = 'mung_grunt';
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
      const shenweiRows = {};
      let shenweiDelay = 0;
      (w.units || []).forEach(u => {
        if ((u.z === 'jieheniao' || u.z === 'mung_doctor' || u.z === 'huangdou' || u.z === 'yangge' ||
          u.z === 'cheche' || u.z === 'shenwei_big') && (this.level && this.level.boss &&
            this.level.boss.id === u.z && this.bosses.some(b => b.z && !b.z.dead && b.z.type === u.z))) return;
        for (let i = 0; i < (u.n || 1); i++) {
          const row = this.pickRow(u.row);
          let delay = i * U.rand(.35, .7) + U.rand(0, .3);
          // 神威绿豆：最低刷新间隔 4 秒；同列同一波最多 1~3 只（一列 3 只则其他列只 1 只）
          if (u.z === 'mung_shenwei' || u.z === 'shenwei_mini') {
            shenweiRows[row] = (shenweiRows[row] || 0) + 1;
            delay = Math.max(shenweiDelay, delay);
            shenweiDelay = delay + 4;
          }
          this.spawnQueue.push({ type: u.z, row, delay });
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

    shake(amp) { this.fx.shake(amp); }
    flash(color, a) { this.fx.flash(color, a); }
    text(x, y, str, color, size) { this.fx.text(x, y, str, color, size); }

    /* ================================================================
     * 僵尸生成
     * ================================================================ */
    spawnZombie(type, row, opts) {
      opts = opts || {};
      const def = SG.ZOMBIES[type];
      if (!def) return null;
      if (def.onlyRow != null && opts.row == null && opts.x == null) row = def.onlyRow;
      const mult = (opts.rawHp ? 1 : this.hpScale) * (this.mode === 'endless' ? (this.endlessMult || 1) : 1);
      const z = {
        type, def, zclass: def.zclass || 'normal', row,
        x: opts.x != null ? opts.x : SPAWN_X + U.rand(0, 40),
        y: 0,
        hp: (opts.hp || def.hp) * mult,
        maxHp: 0,
        speed: (opts.speed != null ? opts.speed : def.speed) * this.speedScale,
        dmg: def.dmg * this.dmgScale * (this.mode === 'endless' ? (this.endlessMult || 1) : 1),
        state: 'walk',
        walkPhase: U.rand(0, 6.28),
        eatT: 0,
        invuln: 0, invulnCd: 0, speedBuff: 0,
        slow: 0, slowT: 0,
        stun: 0, root: 0,
        charm: false, charmT: 0,
        disease: false, diseaseAura: 0,
        poison: null,
        smashT: 0, smashPhase: 0,
        shield: (def.shield || 0) * (opts.rawHp ? 1 : this.hpScale),
        maxShield: (def.shield || 0) * (opts.rawHp ? 1 : this.hpScale),
        dead: false, deadT: 0,
        pop: 0,
        boss: !!def.boss,
        isEgg: def.special === 'egg' || def.special === 'dj',
        air: !!def.air,
        phase: 1,
        abilityCd: 4, summonCd: 8,
        traitCd: 1, auraCd: 0,
        target: null,
        vaulted: false,
        hurtT: 0,
        attackCount: 0,
        isClone: false,
        hitCount: 0,
        lastPlant: null,
        curse: def.special === 'wutiao' ? 100 : 0,
        curseMax: 100,
        chargeT: 0,
        chargeRow: 0,
        accumDmg: 0,
        bombT: 0,
        opt: opts,
      };
      z.maxHp = z.hp;
      // 站桩型大 Boss 必须停在可见的赛场右侧（否则 speed=0 会永远停在屏幕外）
      if ((def.special === 'boss_cheche' || def.special === 'boss_shenweibig') && !opts.isClone) {
        z.x = G.x + G.cols * G.cw - 34;
        z.row = 2;
      }
      z.y = this.zombieY(z);
      this.zombies.push(z);
      this.fx.dust(z.x, z.y, 'rgba(140,120,90,.7)');
      if (def.special === 'shenwei' || def.special === 'shenweiMini') {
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
      if (def.boss && !opts.isClone) this.spawnBossEntry(z);
      if (def.special === 'boss_cheche' && !opts.isClone) {
        // 第一阶段登场：停止普通怪刷新、冰红茶上限 2、掉落改成地上拾取
        this.spawnStop = true;
        this.teaCap = 2;
        this.tea = Math.min(this.tea, 2);
        this.teaTokenMode = true;
      }
      if (def.special === 'boss_huangdou') {
        this.audio.sfx('bossRoar');
      }
      SG.Store.see && SG.Store.see(type);
      return z;
    }

    zombieY(z) { return G.cy(z.row) + 38; }

    spawnBossEntry(z) {
      const b = {
        z, name: z.def.short || z.def.name, title: z.def.name,
        hp: z.hp, maxHp: z.maxHp, phase: 1, show: 0, dead: false, hideT: 0,
        zclass: z.zclass, cls: z.zclass, id: z.type, attackCount: 0,
      };
      this.bosses.push(b);
      this.boss = this.bosses[0] || null;
      this.audio.sfx('bossRoar');
      this.audio.music('boss');
      this.announceWave((z.def.short || z.def.name) + ' 登场！', true);
      this.shake(14);
      this.fx.flash('#ffd166', .3);
      if (!this.bossDeadNoticeShown) this.bossDeadNoticeShown = 0;
    }

    updateBosses(dt) {
      for (let i = this.bosses.length - 1; i >= 0; i--) {
        const b = this.bosses[i];
        b.show = Math.min(1, b.show + dt * 3);
        const z = b.z;
        if (!z || z.dead) {
          if (!b.dead) { b.dead = true; b.hideT = 1.2; }
          else {
            b.hideT -= dt;
            if (b.hideT <= 0) this.bosses.splice(i, 1);
          }
          continue;
        }
        b.hp = z.hp; b.maxHp = z.maxHp; b.phase = z.phase || 1;
        b.attackCount = z.attackCount || 0;
        b.cls = z.zclass;
      }
      this.boss = this.bosses[0] || null;
    }

    healZombie(z, heal) {
      if (!z || z.dead) return;
      z.hp = Math.min(z.maxHp, z.hp + heal);
    }

    /* ================================================================
     * 植物
     * ================================================================ */
    updatePlants(dt) {
      // 大稻：每秒降价已处理
      for (let i = this.plants.length - 1; i >= 0; i--) {
        const p = this.plants[i];
        if (p.dead) { this.plants.splice(i, 1); continue; }
        p.t += dt;
        p.stun = Math.max(0, (p.stun || 0) - dt);
        p.invuln = Math.max(0, (p.invuln || 0) - dt);
        p.zapT = Math.max(0, (p.zapT || 0) - dt);
        p.fire = Math.max(0, p.fire - dt * 5);
        p.hurtT = Math.max(0, (p.hurtT || 0) - dt);
        p.slowAtk = Math.max(0, (p.slowAtk || 0) - dt);
        p.wakeT = Math.max(0, (p.wakeT || 0) - dt);
        if (p.rising > 0) p.rising = Math.max(0, p.rising - dt);
        if (p.teaDRT > 0) p.teaDRT = Math.max(0, p.teaDRT - dt);
        if (this.dlcPlantTick) this.dlcPlantTick(p, dt);
        if (p.buffT > 0) {
          p.buffT -= dt;
          if (p.buffT <= 0) { p.buffRate = 1; p.buffDmg = 1; p.buffName = ''; }
        }
        // 红温层数（被倒灌免疫）
        if (p.redhot) {
          p.redhot.t -= dt;
          if (p.redhot.t <= 0) p.redhot = null;
        }
        if (p.redhot && !this.plantImmuneRedhot(p)) {
          p.redhot.tick = (p.redhot.tick || 0) + dt;
          if (p.redhot.tick >= 1) {
            p.redhot.tick -= 1;
            this.damagePlant(p, p.maxHp * 0.02 * p.redhot.layers, { redhot: true, silent: true });
          }
        }
        // 神威炸弹
        if (p.bomb != null) {
          p.bomb -= dt;
          if (p.bomb <= 0) this.explodeBomb(p);
        }
        // 复活/回血类
        if (p.def.regen) {
          if (p.hurtT <= 0 && !(p.wdHurt > 0) && !(p.violetPoisonT > 0) && p.t - (p.lastHurtT || -99) > p.def.regen.idleAfter) {
            p.hp = Math.min(p.maxHp, p.hp + p.maxHp * p.def.regen.rate * dt);
          }
        }
        if (p.hurtT > 0) p.lastHurtT = p.t;

        // 睡眠（车车菌第二阶段）
        if (p.sleep) {
          if (p.wakeT > 0) { p.sleep = false; }
        }
        if (this.plantSleepAll && !p.wakeT) p.sleep = true;

        p.def = SG.PLANTS[p.type] || p.def;
        const atk = p.def.atk;
        if (!atk) {
          this.updatePassivePlant(p, dt);
          continue;
        }
        if (p.stun > 0) continue;
        if ((p.sleep || p.wdSleep) && !(atk && atk.kind === 'produce')) continue;

        p.timer = (p.timer || 0) - dt;
        this.updatePlantAttack(p, atk, dt);
        // 攻击类也可带被动（如倒灌）
        this.updatePassivePlant(p, dt, true);
      }
    }

    updatePassivePlant(p, dt, skipAtk) {
      // 其他被动（占位）
    }

    updatePlantAttack(p, atk, dt) {
      // 王大·下课：每次攻击 20% 概率被斥责，转向左边 5s 并持续受伤
      if (this.wangdaBreakActive && !(p.wdTurnT > 0) && Math.random() < .2) {
        p.baseFacing = p.facing || 1; p.wdTurnT = 5; p.wdScoldTick = 0; p.facing = -1;
        if (this.fx) this.fx.text(p.cx, p.cy - 50, '被斥责！转向 5s', '#ff9b6b', 16);
      }
      if (this.plantAttackDLC && this.plantAttackDLC(p, atk, dt)) return;
      const kind = atk.kind;
      const def = p.def;
      switch (kind) {
        case 'produce': {
          if (p.timer <= 0) {
            p.timer = atk.interval / this.plantRate(p);
            if (atk.tea) {
              if (this.tea < this.teaCap) { this.tea++; this.teaFlash = 1; this.text(p.cx, p.cy - 40, '冰红茶 +1', '#ffd166', 16); }
            } else {
              this.dropSun(atk.value, p.cx + U.rand(-10, 10), p.cy - 10, p.cy + 20, true);
            }
            p.fire = 1;
            this.audio.sfx(atk.tea ? 'tea' : 'pop');
          }
          break;
        }
        case 'harvest': {
          if (p.timer <= 0) p.timer = atk.delay;
          if (p.t <= atk.delay) {
            p.invuln = Math.max(p.invuln, .2);
          } else {
            // 金色粒子消失：清除其他卡片冷却 + 500 烤鸡 + 1 冰红茶
            for (let i = 0; i < 18; i++) this.fx.spawn({ x: p.cx + U.rand(-20, 20), y: p.cy + U.rand(-20, 20), vx: U.rand(-60, 60), vy: U.rand(-160, -40), life: .8, size: 6, color: '#ffd166', shape: 'star', gravity: 120, glow: 1 });
            this.cards.forEach(c => { if (c.id !== 'rice_harvest') c.cd = 0; });
            this.addSun(atk.value, p.cx, p.cy - 30);
            if (this.tea < this.teaCap) this.tea++;
            this.audio.sfx('magic');
            this.killPlant(p, false, true);
          }
          break;
        }
        case 'bank': {
          if (p.timer <= 0) p.timer = atk.delay;
          if (p.t >= atk.delay) {
            this.addSun(atk.value, p.cx, p.cy - 30);
            this.audio.sfx('coin');
            this.killPlant(p, false, true);
          }
          break;
        }
        case 'gift': break;
        case 'purify': break;
        case 'disease': break;
        case 'base': case 'shield': break;
        case 'shoot': {
          const seeInvisible = !!(p.def.seeInvisible || atk.seeInvisible);
          const z = this.firstZombieInRow(p.row, p.facing || 1, p.cx, { air: !!p.def.air, ghost: seeInvisible, untargetable: seeInvisible });
          if (z && p.timer <= 0) {
            p.timer = atk.interval / this.plantRate(p);
            p.fire = 1;
            const shots = atk.shotsMax ? U.randInt(atk.shotsMin || atk.shotsMax, atk.shotsMax) : (atk.shots || 1);
            for (let i = 0; i < shots; i++) {
              if (i === 0) { this.fireProjectile(p, atk); continue; }
              this.after(i * (atk.shotGap || .12), () => {
                if (this.destroyed || p.dead || this.state !== 'playing') return;
                this.fireProjectile(p, atk);
              });
            }
          }
          break;
        }
        case 'lob': {
          const z = this.firstZombieInRow(p.row, p.facing || 1, p.cx - 30 * (p.facing || 1), { air: !!p.def.air });
          if (z && p.timer <= 0) {
            p.timer = atk.interval / this.plantRate(p);
            p.fire = 1;
            this.lobProjectile(p, atk, z);
          }
          break;
        }
        case 'beam': {
          const z = this.firstZombieInRow(p.row, p.facing || 1, p.cx - 10, { air: !!p.def.air });
          if (z && p.timer <= 0) {
            p.timer = atk.interval / this.plantRate(p);
            p.fire = 1;
            this.beamAttack(p, atk);
          }
          break;
        }
        case 'burst': {
          const f = p.facing || 1;
          const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 20 && z.x < p.cx + atk.range * G.cw) : (z.x < p.cx + 20 && z.x > p.cx - atk.range * G.cw)));
          if (zs.length && p.timer <= 0) {
            p.timer = atk.interval / this.plantRate(p);
            p.fire = 1;
            this.burstAttack(p, atk, zs);
          }
          break;
        }
        case 'mine': {
          const z = this.zombiesInRow(p.row).find(z => (!z.air || p.def.air) && Math.abs(z.x - p.cx) < atk.radius * .7);
          if (z) {
            this.explodeAt(p.cx, p.cy, atk.radius, atk.dmg * this.plantDamage(p));
            this.killPlant(p, false, true);
          }
          break;
        }
        case 'charge': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? z.x > p.cx : z.x < p.cx));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.boarCharge(p.row, p.cx, atk.dmg * this.plantDamage(p), p, f);
            }
          }
          break;
        }
        case 'orbit': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 10 && z.x <= p.cx + atk.rangeCells * G.cw) : (z.x < p.cx + 10 && z.x >= p.cx - atk.rangeCells * G.cw)));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.orbitAttack(p, atk, zs);
            }
          }
          break;
        }
        case 'summon': {
          if (p.timer <= 0) {
            const z = this.zombiesInRow(p.row).find(z => (!z.air || p.def.air) && ((p.facing || 1) === 1 ? (z.x > p.cx && z.x <= p.cx + atk.rangeCells * G.cw) : (z.x < p.cx && z.x >= p.cx - atk.rangeCells * G.cw)));
            if (z) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              this.spawnPanda(p, atk);
            }
          }
          break;
        }
        case 'homing': {
          if (p.timer <= 0) {
            const hasT = this.zombies.some(z => { if (z.dead || z.isEgg || z.charm) return false; if (z.def.ghost && !z.reborning) return false; if (z.air && !p.def.air) return false; if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) return false; return true; });
            if (hasT) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              for (let i = 0; i < (atk.shots || 1); i++) this.fireMissile(p, atk);
              this.audio.sfx('shoot');
            }
          }
          break;
        }
        case 'devour': {
          if (p.chewT > 0) { p.chewT -= dt; break; }
          if (p.timer <= 0) {
            const z = this.zombieInFrontCell(p, atk.reachCells || 1.15);
            if (z) {
              if (z.zclass === 'miniBoss' || z.zclass === 'bigBoss') {
                p.timer = atk.interval / this.plantRate(p);
                this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p });
                this.fx.hit(z.x, z.y - 40, '#ffb03a');
              } else {
                p.chewT = atk.chew;
                this.swallowZombie(p, z);
              }
              p.fire = 1;
            }
          }
          break;
        }
        case 'energy': {
          if (p.timer <= 0) {
            const hasT = this.zombies.some(z => { if (z.dead || z.isEgg || z.charm) return false; if (z.def.ghost && !z.reborning) return false; if (z.air && !p.def.air) return false; if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) return false; return true; });
            if (hasT) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              for (let i = 0; i < (atk.shots || 4); i++) {
                const fireEnergy = () => {
                  if (this.destroyed || p.dead || this.state !== 'playing') return;
                  this.addBullet({
                    x: p.cx + 20, y: p.cy - 18, vx: atk.speed || 300, vy: 0, row: p.row,
                    dmg: atk.dmg * this.plantDamage(p), type: 'energy', projType: 'energy',
                    pierce: 9999, hits: [], ignoreInvuln: false, zapT: 0, zapDmg: atk.zapDmg || 18,
                    zapInterval: atk.zapInterval || .15, zapRadius: atk.zapRadius || 1.5,
                    ownerP: p, fromPlant: p, facing: p.facing || 1, energy: true, bulletScale: atk.bulletScale || 1,
                  });
                };
                if (i === 0) fireEnergy(); else this.after(i * (atk.projectileInterval || .12), fireEnergy);
              }
              this.audio.sfx('shoot');
              if (Math.random() < (atk.selfTeaChance || 0)) {
                this.toast('电能机枪水稻：自我冰红茶！', '#8fe3ff', 1.2);
                this.energyTea(p);
              }
            }
          }
          break;
        }
        case 'flame': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx && z.x < p.cx + atk.rangeCells * G.cw) : (z.x < p.cx && z.x > p.cx - atk.rangeCells * G.cw)));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              zs.forEach(z => this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p }));
              this.flameFx && this.flameFx(p, atk.rangeCells);
            }
          }
          break;
        }
        case 'chain': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx && z.x < p.cx + atk.rangeCells * G.cw) : (z.x < p.cx && z.x > p.cx - atk.rangeCells * G.cw)));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              const targets = zs.sort((a, b) => Math.abs(a.x - p.cx) - Math.abs(b.x - p.cx)).slice(0, atk.targets || 3);
              targets.forEach((z, i) => {
                const zap = () => {
                  if (this.destroyed || this.state !== 'playing') return;
                  if (!z.dead) {
                    this.fx.lightning(p.cx + 10, p.cy - 20, z.x, z.y - 40, '#bde9ff');
                    this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p });
                  }
                };
                if (i === 0) zap(); else this.after(i * .07, zap);
              });
              this.audio.sfx('lightning');
            }
          }
          break;
        }
        case 'melee': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 10 && z.x < p.cx + atk.rangeCells * G.cw) : (z.x < p.cx + 10 && z.x > p.cx - atk.rangeCells * G.cw)));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              zs.forEach(z => this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p }));
              this.fx.ring(p.cx + 30 * f, p.cy, 34, '#d6ffa0');
              this.audio.sfx('slap');
            }
          }
          break;
        }
        case 'poison': {
          if (p.timer <= 0) {
            const f = p.facing || 1;
            const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx && z.x < p.cx + atk.rangeCells * G.cw) : (z.x < p.cx && z.x > p.cx - atk.rangeCells * G.cw)));
            if (zs.length) {
              p.timer = atk.interval / this.plantRate(p);
              p.fire = 1;
              zs.forEach(z => {
                this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p });
                z.poison = { dps: atk.poisonDps || 20, t: Math.max(z.poison ? z.poison.t : 0, atk.poisonDur || 4), tick: z.poison ? z.poison.tick : 0 };
              });
              this.fx.ring(p.cx + 30, p.cy, 60, 'rgba(150,220,80,.7)');
            }
          }
          break;
        }
        default: break;
      }
    }

    /* -------------------------- 目标检索 -------------------------- */
    /** 前方第一只僵尸（facing=1 向右；-1 向左；minX 可为 cx） */
    firstZombieInRow(row, dirOrMinX, cx, allow) {
      // allow: { ghost: 是否可锁定幽灵, air: 是否可打空中, untargetable: 是否可锁定不可选中目标 }
      allow = allow || {};
      let dir = 1, minX;
      if (arguments.length >= 3) { dir = dirOrMinX || 1; minX = cx - 20 * dir; }
      else { minX = dirOrMinX == null ? -999 : dirOrMinX; }
      let best = null, bestTaunt = null;
      for (const z of this.zombies) {
        if (z.dead || z.isEgg || z.charm) continue;
        if (z.untargetableT > 0 && !allow.untargetable) continue;
        const sameRow = z.row === row;
        const tauntRow = !sameRow && z.tauntT > 0 && Math.abs(z.row - row) <= 1;
        if (!sameRow && !tauntRow) continue;
        if (z.def.ghost && !z.reborning && !allow.ghost) continue;
        if (z.air && !allow.air) continue;
        if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) continue;
        if (dir === 1) {
          if (z.x < minX) continue;
          if (!best || z.x < best.x) best = z;
          if (z.tauntT > 0 && (!bestTaunt || z.x < bestTaunt.x)) bestTaunt = z;
        } else {
          if (z.x > (minX == null ? 99999 : minX)) continue;
          if (!best || z.x > best.x) best = z;
          if (z.tauntT > 0 && (!bestTaunt || z.x > bestTaunt.x)) bestTaunt = z;
        }
      }
      return bestTaunt || best;
    }

    zombieInFrontCell(p, reach) {
      const f = p.facing || 1;
      const r = reach || 1.15;
      for (const z of this.zombies) {
        if (z.dead || z.row !== p.row || z.charm || z.isEgg) continue;
        if (z.air && !p.def.air) continue;
        if (f === 1) { if (z.x > p.cx - 20 && z.x < p.cx + G.cw * r) return z; }
        else { if (z.x < p.cx + 20 && z.x > p.cx - G.cw * r) return z; }
      }
      return null;
    }

    plantImmuneRedhot(p) {
      if (p.def.immuneRedhot) return true;
      return !!this.baseAt(p.col, p.row);
    }

    plantRate(p) {
      if (p.sleep && !(p.def.atk && p.def.atk.kind === 'produce')) return 0.0001;
      if (p.wdSleep) return 0.0001;
      let r = 1;
      if (p.enhanced) r *= 1.2;
      if (p.buffRate) r *= p.buffRate;
      if (p.redhot) r *= 1 + 0.1 * p.redhot.layers;
      if (p.slowAtk > 0) r *= 0.65;
      if (p.wdHurt > 0) r *= 0.8;
      if (p.charmedSlow) r *= p.charmedSlow;
      if (this.baseAt(p.col, p.row) || p.baseBuff) r *= 1.3;
      // 相邻光环（光合作用塔 +12% 攻击；这里乘攻速很微妙：原版是攻击，全并入倍率）
      let aura = 1;
      for (const q of this.plants) {
        if (q.dead || !q.def.aura) continue;
        if (q.row === p.row && Math.abs(q.col - p.col) === 1) aura += q.def.aura.atk;
        if (q.col === p.col && Math.abs(q.row - p.row) === 1) aura += q.def.aura.atk;
      }
      r *= aura;
      // 全局光环
      let gl = 0, gr = 0;
      for (const q of this.plants) {
        if (q.dead) continue;
        if (q.def.auraGlobalRate) gr += q.def.auraGlobalRate;
        if (q.def.auraGlobalDmg) gl += q.def.auraGlobalDmg;
      }
      r *= 1 + gr;
      if (this.mech && this.mech.plantRateMult) r *= this.mech.plantRateMult(this);
      if (this.globalRateT > 0) r *= this.globalRate;
      if (this.fogSlow !== 1) r *= this.fogSlow;
      // 数学课代表：本行水稻攻速 -20%
      for (const z of this.zombies) {
        if (z.dead || z.charm) continue;
        if (z.row === p.row && z.def.traits && z.def.traits.includes('mathDebuff')) r *= (z.def.debuffMult || 0.8);
      }
      // Boss 光环
      if (this.plantRateBossMod) r *= this.plantRateBossMod(p);
      return Math.max(0.01, r);
    }

    plantDamage(p) {
      let d = 1;
      if (p.buffDmg) d *= p.buffDmg;
      if (this.baseAt(p.col, p.row) || p.baseBuff) d *= 2;
      let gl = 0;
      for (const q of this.plants) {
        if (!q.dead && q.def.auraGlobalDmg) gl += q.def.auraGlobalDmg;
      }
      d *= 1 + gl;
      if (this.dlcPlantDamage) d *= this.dlcPlantDamage(p);
      return d;
    }

    /* -------------------------- 各攻击方式 -------------------------- */
    fireProjectile(p, atk) {
      const f = p.facing || 1;
      const ignoreInvuln = !!atk.ignoreInvuln;
      this.addBullet({
        x: p.cx + 12 * f, y: p.cy - 22, vx: (atk.speed || 500) * f, vy: 0,
        row: p.row, dmg: atk.dmg * this.plantDamage(p), type: atk.proj || 'grain',
        pierce: atk.pierce || 0, ignoreInvuln, projType: atk.proj, ownerP: p, fromPlant: p,
        slow: atk.slow || 0, slowDur: atk.slowDur || 0,
        stun: atk.stun || 0, stunDur: atk.stun || 0,
        root: atk.root || 0, splash: atk.splash || 0, facing: f,
        iceHit: !!atk.iceHit, bulletScale: atk.bulletScale || 1,
        icePierce: (p.icePierceT > 0 ? Math.max(atk.pierce || 0, 3) : 0),
        airOK: !!atk.airOK, kingBoar: !!atk.kingBoar, life: atk.life,
      });
      this.audio.sfx(atk.proj === 'cannon' ? 'shootHeavy' : atk.proj === 'boar' ? 'boar' : 'shoot');
      const col = atk.proj === 'ice' ? '#bfe9ff' : atk.proj === 'spear' ? '#fff2c9' : '#ffe08a';
      for (let i = 0; i < 3; i++) this.fx.spark(p.cx + 20 * f, p.cy - 22, col);
    }

    lobProjectile(p, atk, z) {
      const tx = U.clamp(z.x - 10, G.x + 20, G.right - 10);
      this.addBullet({
        x: p.cx, y: p.cy - 40, vx: 0, vy: 0, row: p.row,
        dmg: atk.dmg * this.plantDamage(p), type: 'mungLob',
        lob: true, sx: p.cx, sy: p.cy - 40, tx, ty: G.cy(p.row) + 18,
        t: 0, dur: Math.max(.5, (tx - p.cx) / 420), splash: atk.splash || 60,
        ownerP: p, fromPlant: p,
      });
      this.audio.sfx('lob');
    }

    beamAttack(p, atk) {
      const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && z.x > p.cx);
      zs.forEach(z => {
        this.damageZombie(z, atk.dmg * this.plantDamage(p), { boar: false, fromPlant: p });
        this.fx.hit(z.x, z.y - 40, '#9be7ff');
      });
      this.beams = this.beams || [];
      this.beams.push({ x1: p.cx + 20, y1: p.cy - 20, x2: SG.W + 20, y2: p.cy - 20, t: .22, color: '#9be7ff' });
      this.audio.sfx('shootHeavy');
      this.fx.ring(p.cx + 20, p.cy - 20, 26, '#9be7ff');
    }

    burstAttack(p, atk, zs) {
      const f = p.facing || 1;
      zs.forEach(z => {
        this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p });
        const pow = this.getControlFactor(z);
        z.x = U.clamp(z.x + (atk.knock || 10) * pow * f, G.x - 40, SG.W + 60);
        if (z.zclass !== 'bigBoss' && z.zclass !== 'miniBoss') z.charmSlow = 0;
      });
      this.audio.sfx('slap');
      this.fx.ring(p.cx + 30 * f, p.cy, 50, '#d6ffa0');
      for (let i = 0; i < 5; i++) {
        this.fx.spawn({ x: p.cx + 20 * f, y: p.cy + U.rand(-20, 20), vx: U.rand(200, 400) * f, vy: U.rand(-40, 40), life: .4, size: 5, color: '#d6ffa0', shape: 'leaf', drag: .95 });
      }
    }

    orbitAttack(p, atk, zs) {
      const f = p.facing || 1;
      const targetX = p.cx + G.cw * (atk.pullTo || 1) * f;
      // 吸引
      zs.forEach(z => {
        const pow = this.getControlFactor(z);
        z.x = U.lerp(z.x, targetX, 0.75 * pow);
        if (pow > 0) {
          z.stun = Math.max(z.stun || 0, (atk.stun || 1) * pow);
        }
        this.damageZombie(z, atk.dmg * this.plantDamage(p), { fromPlant: p });
        this.fx.spark(z.x, z.y - 40, '#ffe08a');
      });
      this.audio.sfx('magic');
      this.fx.ring(targetX, p.cy + 10, 60, '#ffd166');
      // 冲击波击退
      this.after(atk.postDelay || 1.5, () => {
        if (this.destroyed || this.state !== 'playing' || p.dead) return;
        const zs2 = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx - 30 && z.x < p.cx + 7 * G.cw) : (z.x < p.cx + 30 && z.x > p.cx - 7 * G.cw)));
        zs2.forEach(z => {
          const pow = this.getControlFactor(z);
          z.x = U.clamp(z.x + (atk.pushCells || 3) * G.cw * pow * f, G.x - 40, SG.W + 60);
          this.damageZombie(z, atk.dmg * this.plantDamage(p) * 0.8, { fromPlant: p });
          this.fx.spark(z.x, z.y - 30, '#fff2c9');
        });
        this.shake(6);
        this.audio.sfx('boom');
        this.fx.ring(targetX, p.cy + 10, 110, '#fff2c9');
      });
    }

    spawnPanda(p, atk, forcedX, forcedRow) {
      const x = forcedX != null ? forcedX : p.cx + G.cw * (p.facing || 1);
      const row = forcedRow != null ? forcedRow : p.row;
      this.pandas.push({ x: U.clamp(x, G.x + 10, G.right - 10), row, y: G.cy(row) + 30, hp: atk.pandaHp || 1000, maxHp: atk.pandaHp || 1000, timer: atk.pandaTime || 3, fallT: 0.25, landed: false, bob: U.rand(0, 6) });
      this.audio.sfx('boom');
      this.shake(5);
    }

    fireMissile(p, atk) {
      this.addBullet({
        x: p.cx, y: p.cy - 26, vx: 0, vy: 0, row: -1, dmg: atk.dmg * this.plantDamage(p),
        type: 'missile', homing: true, speed: atk.speed || 520, ownerP: p, fromPlant: p,
        target: null, life: 6, pierce: 0, hits: [],
      });
    }

    swallowZombie(p, z) {
      // 吞噬：非 Boss 直接移除，视为死亡
      this.fx.ring(z.x, z.y - 30, 40, '#b04aff');
      this.fx.splats ? null : null;
      this.removeZombie(z, true);
      this.fx.text(p.cx, p.cy - 50, '咀嚼 20s', '#b680ff', 16);
    }

    removeZombie(z, silent) {
      if (z.dead) return;
      z.dead = true; z.deadT = 0; z.hp = 0;
      this.kills++;
      this.combo++; this.comboT = 2;
      this.score += (z.def.score || 50) + Math.min(50, this.combo * 3);
      if (!silent) this.fx.splat(z.x, z.y - 40, '#7bbf4a');
      if (this.onZombieRemovedBoss) this.onZombieRemovedBoss(z);
    }

    explodeAt(x, y, r, dmg) {
      if (this.fx.parts.length < SG.device.maxParticles - 40) this.fx.explode(x, y, r, '#ffb03a');
      this.shake(8);
      this.audio.sfx('boom');
      this.zombies.forEach(z => {
        if (!z.dead && !z.isEgg && Math.hypot(z.x - x, z.y - 20 - y) < r) {
          this.damageZombie(z, dmg, {});
        }
      });
    }

    /* ================================================================
     * 子弹
     * ================================================================ */
    addBullet(b) {
      b.t = b.t || 0;
      b.hits = b.hits || [];
      b.prevX = b.x; b.prevY = b.y;
      if (this.bullets.length > 320) this.bullets.splice(0, 40);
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
        if (b.homing) {
          // 追踪导弹：追踪最左侧的绿豆
          if (!b.target || b.target.dead || b.target.charm || b.target.untargetableT > 0) b.target = this.leftmostZombie();
          if (!b.target) { b.x += 300 * dt; b.y -= 100 * dt; if (b.x > SG.W + 80) this.bullets.splice(i, 1); continue; }
          const tx = b.target.x, ty = b.target.y - 36;
          const dx = tx - b.x, dy = ty - b.y, dist = Math.hypot(dx, dy) || 1;
          b.vx = dx / dist * b.speed; b.vy = dy / dist * b.speed;
          b.rot = Math.atan2(b.vy, b.vx);
          b.prevX = b.x; b.prevY = b.y;
          b.x += b.vx * dt; b.y += b.vy * dt;
          b.life -= dt;
          if (dist < 26) {
            this.damageZombie(b.target, b.dmg, { fromPlant: b.ownerP });
            this.fx.hit(tx, ty, '#ffe08a');
            this.bullets.splice(i, 1); continue;
          }
          if (b.life <= 0) this.bullets.splice(i, 1);
          continue;
        }
        // 战神稻的无限贯穿野猪王：持续 10 秒或冲出右端才消失
        if (b.kingBoar) {
          if (b.life != null) {
            b.life -= dt;
            if (b.life <= 0) { this.bullets.splice(i, 1); continue; }
          }
        }
        b.prevX = b.x; b.prevY = b.y;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // V1.5：支持有限射程弹道（如稻三的暗器仅飞前方 3 格）。
        // 本帧先夹到射程端点完成碰撞结算，结算后统一移除，不会穿出边界继续命中。
        let rangeEnded = false;
        if (b.maxX != null && b.x > b.maxX) { b.x = b.maxX; rangeEnded = true; }
        if (b.minX != null && b.x < b.minX) { b.x = b.minX; rangeEnded = true; }

        if (b.fromZombie) {
          // 打水稻（剑、豆粒、金币等）
          const p = this.plants.find(p => !p.dead && p.layer !== 'base' && p.row === b.row && p.type !== 'rice_true' &&
            (b.sword ? Math.abs(p.cx - b.x) < 34 && p.cx <= b.prevX + 20 : Math.abs(p.cx - b.x) < 30));
          if (p) {
            this.damagePlant(p, b.dmg, { source: 'bullet' });
            if (b.slow) p.slowAtk = Math.max(p.slowAtk || 0, b.slowDur || 2);
            this.fx.hit(p.cx, p.cy, '#c0392b');
            this.audio.sfx('hit');
            if (b.sword) this.fx.ring(p.cx, p.cy, 30, '#9be7ff');
            this.bullets.splice(i, 1);
            continue;
          }
          if (b.x < -60 || b.x > SG.W + 80) this.bullets.splice(i, 1);
          continue;
        }

        // ---------- 战神稻：无限贯穿野猪王（不删除、不衰减、无视行外限制） ----------
        if (b.kingBoar) {
          const lo = Math.min(b.prevX, b.x), hi = Math.max(b.prevX, b.x);
          for (const z of this.zombies) {
            if (z.dead || z.charm) continue;
            const sameRow = z.row === b.row;
            const tauntRow = !sameRow && z.tauntT > 0 && Math.abs(z.row - b.row) <= 1;
            if (!sameRow && !tauntRow) continue;
            if (b.hits.indexOf(z) >= 0) continue;
            const sc = (z.def.scale || 1) * (z.scaleMul || 1);
            const w = sc * 28 + 8;
            if (z.x < lo - w || z.x > hi + w) continue;
            if (!tauntRow && !(b.y > z.y - 118 * sc && b.y < z.y + 10)) continue;
            this.damageZombie(z, b.dmg, {
              kingBoar: true, boar: true, ignoreInvuln: true, fromPlant: b.ownerP,
              teaKnock: !!b.teaKnock, bulletType: b.type,
            });
            b.hits.push(z);
            this.fx.hit(z.x, b.y, '#ffe08a');
            this.fx.ring(z.x, z.y - 40, 28 + sc * 10, 'rgba(255,214,102,.65)');
          }
          if (b.x > SG.W + 80) this.bullets.splice(i, 1);
          continue;
        }

        // 电能稻谷：穿越一切，周期电击九宫格
        if (b.energy) {
          b.zapT -= dt;
          if (b.zapT <= 0) {
            b.zapT = b.zapInterval || .15;
            const R = (b.zapRadius || 1.5) * G.cw;
            let zapped = 0;
            for (const z of this.zombies) {
              if (z.dead || z.charm || z.isEgg) continue;
              if (Math.abs(z.x - b.x) <= R && Math.abs(z.row - b.row) <= 1) {
                this.damageZombie(z, (b.zapDmg || 18) * (b.ownerP ? this.plantDamage(b.ownerP) : 1), { fromPlant: b.ownerP, silent: zapped > 2 });
                if (zapped < 2) this.fx.spark(z.x, z.y - 40, '#7ff6ff');
                zapped++;
              }
            }
            if (Math.random() < .4) this.fx.spark(b.x, b.y, '#7ff6ff');
          }
        }

        // 浮空类 Boss 拦截（野猪王不受拦截）
        if (!b.kingBoar && this.consumeBulletByBoss && this.consumeBulletByBoss(b)) {
          if (b.removed) { this.bullets.splice(i, 1); continue; }
        }

        // 打僵尸（线段扫描；贯穿弹在同一帧可连续命中多只；嘲讽目标可从相邻行被强制命中）
        let removed = false;
        for (const z of this.zombies) {
          if (z.dead || z.charm) continue;
          const sameRow = z.row === b.row;
          const tauntRow = !sameRow && z.tauntT > 0 && Math.abs(z.row - b.row) <= 1;
          if (!sameRow && !tauntRow) continue;
          // V1.5：有限射程弹道只结算射程内的目标（目标中心越过端点即不命中）。
          if (b.maxX != null && z.x > b.maxX) continue;
          if (b.minX != null && z.x < b.minX) continue;
          if (b.blockedBy === z) continue;
          if (b.hits.indexOf(z) >= 0) continue;
          if (z.air && !(b.ownerP && b.ownerP.def && b.ownerP.def.air) && !b.airOK) continue;
          if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) continue;
          const sc = (z.def.scale || 1) * (z.scaleMul || 1);
          const w = sc * 26 + 4;
          const lo = Math.min(b.prevX, b.x) - w, hi = Math.max(b.prevX, b.x) + w;
          if (z.x < lo || z.x > hi) continue;
          if (!tauntRow && !(b.y > z.y - 112 * sc && b.y < z.y + 12)) continue;
          // 幽灵：即使这一发把它打进重生，也应当穿透并继续命中后续绿豆
          const ghostPass = !!(z.def.ghost && !z.reborning);
          this.damageZombie(z, b.dmg, { boar: b.projType === 'boar', ignoreInvuln: b.ignoreInvuln, fromPlant: b.ownerP, iceShot: b.iceHit, bulletType: b.type, slow: b.slow || 0 });
          if (this.onIceBulletHit && b.iceHit) this.onIceBulletHit(z, b.ownerP, b);
          if (b.slow && !(z.proteinShield > 0)) { z.slow = Math.max(z.slow, b.slowDur); }
          if (b.stun) { z.stun = Math.max(z.stun || 0, (b.stunDur || b.stun) * this.getControlFactor(z)); }
          if (b.root) { z.stun = Math.max(z.stun || 0, (b.root || 0) * this.getControlFactor(z)); }
          this.fx.hit(z.x, b.y, (b.projType === 'ice' || b.projType === 'iceGrain') ? '#bfe9ff' : '#c9f58a');
          b.hits.push(z);
          if (b.splash) this.explodeAt(b.x, b.y, b.splash, b.dmg * .5);
          if (ghostPass) { continue; }   // 幽灵：受到伤害并穿透（含被这一发打进重生）
          if (b.energy) { continue; }    // 电能稻谷：继续穿透
          if (b.icePierce && b.icePierce > 0) { b.icePierce--; b.dmg *= .75; continue; }
          if (b.pierce > 0) { b.pierce--; continue; }
          this.bullets.splice(i, 1); removed = true; break;
        }
        if (removed) continue;
        if (rangeEnded) { this.bullets.splice(i, 1); continue; }
        if (b.x > SG.W + 60 || b.x < -80) this.bullets.splice(i, 1);
      }
      if (this.beams) {
        this.beams.forEach(bm => bm.t -= dt);
        this.beams = this.beams.filter(bm => bm.t > 0);
      }
    }

    leftmostZombie(allow) {
      allow = allow || {};
      let best = null;
      for (const z of this.zombies) {
        if (z.dead || z.charm || z.isEgg || z.untargetableT > 0) continue;
        if (z.def.ghost && !z.reborning && !allow.ghost) continue;
        if (z.air && !allow.air) continue;
        if (z.invuln > 0 && (z.def.special === 'shenwei' || z.def.special === 'shenweiMini')) continue;
        if (!best || z.x < best.x) best = z;
      }
      return best;
    }

    /* ================================================================
     * 熊猫（生稻召唤）
     * ================================================================ */
    updatePandas(dt) {
      for (let i = this.pandas.length - 1; i >= 0; i--) {
        const pd = this.pandas[i];
        if (!pd.landed) {
          pd.fallT -= dt;
          if (pd.fallT <= 0) {
            pd.landed = true;
            this.shake(8);
            this.audio.sfx('smash');
            this.fx.explode(pd.x, pd.y - 10, 60, '#cfcfcf');
            this.zombies.forEach(z => {
              if (!z.dead && !z.charm && z.row === pd.row && Math.abs(z.x - pd.x) < G.cw * .75) {
                this.damageZombie(z, (pd.dmg || 300) * this.dmgScale, { fromPlant: pd.owner || null, airOK: true });
              }
            });
          }
          continue;
        }
        pd.timer -= dt;
        if (pd.timer <= 0) {
          for (let k = 0; k < 8; k++) this.fx.steam(pd.x + U.rand(-18, 18), pd.y - U.rand(0, 40));
          this.pandas.splice(i, 1);
        }
      }
    }

    /* ================================================================
     * 僵尸更新（普通 AI）
     * ================================================================ */
    updateZombies(dt) {
      // 先处理普攻/移动；特殊 AI 交给 engine_boss.js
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
        z.stun = Math.max(0, (z.stun || 0) - dt);
        z.root = Math.max(0, (z.root || 0) - dt);
        z.hurtT = Math.max(0, (z.hurtT || 0) - dt);
        z.traitCd = Math.max(0, (z.traitCd || 0) - dt);
        z.y = this.zombieY(z);
        // 幽灵绿豆重生 / 冻结
        if (z.reborning) {
          z.rebornT -= dt;
          z.y = this.zombieY(z);
          if (z.rebornT <= 0 && this.finishGhostReborn) this.finishGhostReborn(z);
          continue;
        }
        if (z.freezeT > 0) {
          z.freezeT -= dt;
          if (z.freezeT > 0) continue;
        }

        // 中毒
        if (z.poison) {
          z.poison.t -= dt;
          z.poison.tick = (z.poison.tick || 0) + dt;
          if (z.poison.tick >= 1) {
            z.poison.tick -= 1;
            this.damageZombie(z, z.poison.dps, { poison: true, silent: true });
          }
          if (z.poison.t <= 0) z.poison = null;
        }
        // 染病（神农的绿豆）
        if (z.disease) {
          z.diseaseT = (z.diseaseT || 0) + dt;
          if (z.diseaseT >= 1) {
            z.diseaseT -= 1;
            const d = z.maxHp * 0.03;
            z.hp -= d;
            this.fx.text(z.x, z.y - 60, Math.round(d), '#8a6b3f', 13);
            if (Math.random() < 0.05) { z.disease = false; this.fx.text(z.x, z.y - 80, '痊愈', '#8ed44f', 14); }
            if (z.hp <= 0) { this.onZombieZeroHp ? (this.onZombieZeroHp(z, {}) || this.killZombie(z)) : this.killZombie(z); continue; }
          }
        }
        // 疾病光环检测（神农的绿豆）
        if (!z.disease) {
          for (const p of this.plants) {
            if (p.dead || p.type !== 'mung_pet' || p.row !== z.row) continue;
            if (Math.abs(p.cx - z.x) < (p.def.atk.range || .55) * G.cw + 10) {
              z.disease = true; z.diseaseT = 0;
              this.fx.text(z.x, z.y - 70, '染病！', '#8a6b3f', 16);
              break;
            }
          }
        }

        // 被魅惑的绿豆：向右走并攻击其他绿豆
        if (z.charm) {
          this.updateCharmedZombie(z, dt);
          continue;
        }
        if (z.isEgg) { this.updateSpecialZombie ? this.updateSpecialZombie(z, dt, 0) : null; continue; }
        if (z.def.special && z.def.special !== 'shenwei' && z.def.special !== 'shenweiMini') {
          if (this.updateSpecialZombie) { this.updateSpecialZombie(z, dt, this.zombieSpeed(z)); continue; }
        }
        if (z.stun > 0) continue;

        const traits = z.def.traits || [];
        // 远程型：在射程内停下射击
        if (traits.includes('ranged') && z.def.ranged) {
          const rp = this.plantsInRow(z.row).find(p => p.layer !== 'base' && p.cx < z.x && z.x - p.cx < z.def.ranged.range);
          if (rp) {
            z.state = 'shoot';
            if (z.abilityCd <= 0) {
              z.abilityCd = z.def.ranged.interval || 3;
              this.addBullet({ x: z.x - 20, y: z.y - 70, vx: -420, vy: 0, row: z.row, dmg: (z.def.ranged.dmg || 60) * this.dmgScale, type: 'mungShot', fromZombie: true });
              this.audio.sfx('lob');
            }
            z.abilityCd -= dt;
            continue;
          }
          z.abilityCd = Math.max(0, z.abilityCd - dt);
        }
        // 翻越型：跳过第一株植物
        if (traits.includes('vault')) {
          const t = this.findTargetPlant(z);
          if (t && Math.abs(z.x - t.cx) < 46 && !z.vaulted) {
            z.vaulted = true;
            z.x = t.cx - 55;
            this.fx.leaf(t.cx, t.cy, 4);
            this.audio.sfx('pop');
            continue;
          }
        }
        // 定期技能：召唤 / 晕眩整行
        if (traits.includes('summon') && z.def.summon) {
          z.summonCd -= dt;
          if (z.summonCd <= 0) {
            z.summonCd = z.def.summon.interval;
            for (let k = 0; k < (z.def.summon.n || 1); k++) this.spawnZombie(z.def.summon.id, U.randInt(0, G.rows - 1));
            this.fx.ring(z.x, z.y - 50, 50, '#b04aff');
          }
        }
        if (traits.includes('stunRow')) {
          z.traitCd -= dt;
          if (z.traitCd <= 0) {
            z.traitCd = z.def.stunRow.interval;
            this.plantsInRow(z.row).forEach(p => {
              p.stun = Math.max(p.stun || 0, z.def.stunRow.dur);
              this.fx.ring(p.cx, p.cy, 26, '#ffe08a');
            });
            this.audio.sfx('whistle');
          }
        }
        if (traits.includes('stunPlant')) {
          // 啃食时附加晕眩（在 eating 分支中处理）
        }

        // 熊猫阻挡
        const pd = this.pandas.find(pd => pd.landed && pd.row === z.row && z.x - pd.x < 60 && z.x - pd.x > -10);
        if (pd) {
          z.state = 'eat';
          z.eatT += dt;
          if (z.eatT >= (z.def.eatInterval || 1) * (z.eatRateMul || 1)) {
            z.eatT = 0;
            pd.hp -= z.dmg * 8;
            this.fx.hit(pd.x, pd.y - 20, '#e8e8e8');
            this.audio.sfx('slap');
            if (pd.hp <= 0) { for (let k = 0; k < 6; k++) this.fx.steam(pd.x, pd.y - 20); this.pandas.splice(this.pandas.indexOf(pd), 1); }
          }
          continue;
        }

        const target = this.findTargetPlant(z);
        z.target = target;
        if (target) {
          if (z.x <= target.cx + 46) {
            z.state = 'eat';
            z.eatT += dt;
            if (z.eatT >= (z.def.eatInterval || 1) * (z.eatRateMul || 1)) {
              z.eatT = 0;
              this.damagePlant(target, z.dmg, { source: 'zombie', attacker: z });
              this.fx.hit(target.cx + 10, target.cy + 6, '#c0392b');
              this.audio.sfx('splat');
              if (traits.includes('stunPlant') && z.def.stun) {
                if (z.traitCd <= 0) { target.stun = Math.max(target.stun || 0, z.def.stun.dur); z.traitCd = z.def.stun.interval; this.fx.ring(target.cx, target.cy, 30, '#ffe08a'); }
              }
              if (traits.includes('slowPlant') && z.def.slowPlant) {
                target.slowAtk = Math.max(target.slowAtk || 0, z.def.slowPlant.dur);
                target.charmedSlow = z.def.slowPlant.mult;
                target.charmedSlowT = z.def.slowPlant.dur;
              }
            }
            continue;
          }
        }
        z.state = 'walk';
        z.x -= this.zombieSpeed(z) * dt;
        // 对掏：僵尸越过左边界 → 扣 P1 基地血
        if (this.mode === 'duel' && this.duel && z.x < HOUSE_X) {
          this.zombies.splice(this.zombies.indexOf(z), 1);
          if (!this.duel.over) {
            this.duel.over = true; this.duel.overReason = 'breakthrough';
            this.fx.flash('#c0392b', .3);
            this.toast('绿豆突破底线！绿豆方获胜', '#ff9b6b', 2.4);
            this.lose();
          }
        }
      }
    }

    zombieSpeed(z) {
      let mult = 1;
      if (z.slow > 0) mult *= 0.45;
      if (this.mech && this.mech.speedMult) mult *= this.mech.speedMult(this, z);
      if (z.speedBuff > 0) mult *= 1.5;
      // 光环加速
      let aura = 1;
      for (const o of this.zombies) {
        if (o === z || o.dead || o.charm) continue;
        if (!o.def.traits || !o.def.traits.includes('auraSpeed')) continue;
        if (Math.abs(o.x - z.x) <= (o.def.auraRadius || 130) && Math.abs(o.row - z.row) <= 1) aura *= (o.def.auraMult || 1.2);
      }
      mult *= Math.min(3, aura);
      return z.speed * mult;
    }

    findTargetPlant(z) {
      let best = null;
      for (const p of this.plants) {
        if (p.dead) continue;
        const sameRow = p.row === z.row;
        // V1.3：霸稻（3×3）可以阻挡上下相邻三行的绿豆前进
        const bigBlock = p.type === 'rice_overlord' && Math.abs(p.row - z.row) <= 1;
        if (!sameRow && !bigBlock) continue;
        // 底座在有主植物时不可见/不可被啃；独立护盾可被啃
        if (p.layer === 'base') continue;                       // 倒灌底座不可被啃（只能百草枯）
        if (p.def && (p.def.immune || p.def.untargetable)) continue; // 爆稻 / 神农的绿豆
        if (p.layer === 'shield' && p.host) continue;
        // 神农的绿豆：我方，不会被绿豆攻击（不成为丧尸的目标）
        if (p.type === 'mung_pet') continue;
        if (p.cx <= z.x + 20 && p.cx >= z.x - 110) {
          if (!best || p.cx > best.cx) best = p;
        }
      }
      return best;
    }

    updateCharmedZombie(z, dt) {
      // 被策反的绿豆：向右走，攻击其他绿豆；被眩晕时暂停（V1.3：白蛋被魅惑后眩晕 3 秒）
      if (z.stun > 0) return;
      z.x += (z.speed + 15) * 1.4 * dt;
      z.charmT += dt;
      const other = this.zombies.find(o => o !== z && !o.dead && !o.charm && o.row === z.row && Math.abs(o.x - z.x) < 46);
      if (other) {
        z.eatT += dt;
        if (z.eatT >= 0.55) {
          z.eatT = 0;
          this.damageZombie(other, z.dmg * 1.6, {});
          this.fx.hit(other.x, other.y - 40, '#ff8ad8');
        }
      }
      if (z.x > SG.W + 60) { z.dead = true; z.deadT = 0; }
    }

    /* ================================================================
     * 受伤 / 死亡
     * ================================================================ */
    damageZombie(z, dmg, opts) {
      if (!z || z.dead || dmg <= 0) return;
      opts = opts || {};
      if (z.charm) return;
      if (z.def.special === 'shenwei' || z.def.special === 'shenweiMini') {
        if (this.tryShenwei(z, opts)) return;
      }
      if (z.invuln > 0 && !opts.ignoreInvuln && !opts.poison && !opts.redhot) {
        if (this.onZombieInvulnHit) this.onZombieInvulnHit(z, opts);
        return;
      }
      // 闪避 / 特殊减伤钩子
      if (this.beforeZombieDamage && this.beforeZombieDamage(z, dmg, opts) === false) return;
      if (opts.fromPlant) z.lastPlant = opts.fromPlant;
      // 护盾吸收（Boss 的护盾吸收 80%）
      if (z.shield > 0 && !opts.ignoreShield) {
        const absorb = Math.min(z.shield, dmg * .8);
        z.shield -= absorb;
        dmg -= absorb;
        z.shieldCd = 6;
        z.shieldBlockTimer = .3;
        if (Math.random() < .2) this.fx.spark(z.x, z.y - 60, '#ffe08a');
        if (z.shield <= 0) {
          this.toast((z.def.short || z.def.name) + ' 的护盾碎了！', '#ffd166', 1.4);
          this.audio.sfx('magic');
        }
      }
      const actualDmg = Math.min(Math.max(0, z.hp), dmg);
      z.hp -= dmg;
      z.hurtT = .12;
      // V1.5：仅统计真实扣掉的生命（不计算溢出伤害），供仁德之盾按 100:1 回盾。
      if (actualDmg > 0 && opts.fromPlant && this.onPlantDamageDealt) this.onPlantDamageDealt(opts.fromPlant, actualDmg, z, opts);
      if (dmg > 0 && !opts.silent) {
        if (dmg >= 9999) this.fx.text(z.x, z.y - 84, '秒杀', '#ff9b6b', 20);
        else if (dmg >= 60 || Math.random() < .45) this.fx.text(z.x + U.rand(-10, 10), z.y - 80, Math.round(dmg), dmg > 200 ? '#ffb03a' : '#fff7d6', dmg > 200 ? 22 : 15);
      }
      if (this.afterZombieDamage) this.afterZombieDamage(z, dmg, opts);
      if (z.hp <= 0) {
        if (this.onZombieZeroHp && this.onZombieZeroHp(z, opts)) return;
        this.killZombie(z);
      }
    }

    tryShenwei(z, opts) {
      if (opts && opts.boar) return false;
      if (z.invuln > 0) return true;
      if (z.invulnCd > 0) return false;
      z.invuln = 3;
      z.invulnCd = z.type === 'shenwei_mini' ? 16 : 12;
      z.speedBuff = 3;
      this.audio.sfx('pig');
      this.darkT = 2;
      this.shake(z.type === 'shenwei_mini' ? 4 : 8);
      this.toast('神威！虚化 3 秒（小推车除外）', '#d3a0ff', 1.8);
      this.plantsInRow(z.row).forEach(p => this.applyRedHot(p));
      return true;
    }

    /** 红温：最多 3 层，每层 +10% 攻速并每秒扣 2% 最大生命；持续 5 秒，可被冰红茶清除 */
    applyRedHot(p) {
      if (p.dead) return;
      if (this.plantImmuneRedhot(p)) { this.fx.text(p.cx, p.cy - 40, '免疫', '#9fe8ff', 16); return; }
      if (!p.redhot) p.redhot = { layers: 0, t: 0, tick: 0 };
      p.redhot.layers = Math.min(3, p.redhot.layers + 1);
      p.redhot.t = 5;
      this.fx.ring(p.cx, p.cy, 46, '#ff7a4a');
      this.fx.text(p.cx, p.cy - 36, '红温×' + p.redhot.layers, '#ff8a5a', 18);
    }

    killZombie(z) {
      if (z.dead) return;
      z.dead = true;
      z.deadT = 0;
      this.kills++;
      this.combo++;
      this.comboT = 2;
      this.score += (z.def.score || 50) + Math.min(50, this.combo * 3);
      this.audio.sfx(z.boss ? 'boom' : 'splat');
      if (this.fx.parts.length < SG.device.maxParticles - 20) this.fx.splat(z.x, z.y - 40, '#7bbf4a');
      const traits = z.def.traits || [];
      if (traits.includes('explode') && z.def.explode) {
        const ex = z.def.explode;
        this.fx.explode(z.x, z.y - 30, ex.radius, '#ffb03a');
        this.shake(6);
        for (const p of this.plants) {
          if (p.dead || p.row !== z.row || p.layer === 'base') continue;
          if (Math.abs(p.cx - z.x) < ex.radius) this.damagePlant(p, ex.dmg, { source: 'explode' });
        }
      }
      if (traits.includes('split') && z.def.split) {
        for (let i = 0; i < z.def.split.n; i++) {
          const nz = this.spawnZombie(z.def.split.id, z.row, { x: z.x + U.rand(-14, 14) });
          if (nz) { nz.hp *= .7; nz.maxHp *= .7; }
        }
      }
      if (z.boss && z.zclass !== 'special') {
        this.fx.explode(z.x, z.y - 60, 120, '#ffd166');
        this.fx.flash('#fff', .4);
        this.shake(18);
        this.score += 1000;
        this.addSun(300, z.x, z.y - 80);
        if (this.mode !== 'endless') this.onEvent({ type: 'bossKilled', id: z.type });
        if (this.mode === 'challenge' && z.type === this.challengeBossId) this.challengeWin = true;
      }
      // 车车菌等 Boss 击杀回血/阶段计数钩子
      if (this.onZombieKilledBoss) this.onZombieKilledBoss(z, 'kill');
      // 冰红茶掉落
      if (!z.isEgg && !z.charm && z.type !== 'egg_doctor' && z.type !== 'egg_dj') {
        if (Math.random() < this.teaDrop) {
          if (this.teaTokenMode) {
            this.spawnTeaToken(z.x, z.y - 40);
          } else if (this.tea < this.teaCap) {
            this.tea++;
            this.teaFlash = 1;
            this.fx.text(z.x, z.y - 70, '冰红茶 +1', '#ffd166', 18);
            this.audio.sfx('tea');
            for (let i = 0; i < 5; i++) this.fx.spawn({ x: z.x, y: z.y - 50, vx: U.rand(-60, 60), vy: U.rand(-120, -40), life: .7, size: 4, color: '#ffd166', shape: 'star', gravity: 300 });
          }
        }
      }
      if (z.isEgg) {
        this.addSun(500, z.x, z.y - 40);
        this.text(640, 260, '彩蛋奖励 +500 烤鸡！', '#ffd166', 34);
        this.audio.sfx('magic');
      }
    }

    damageShield(sh, dmg, opts) {
      if (!sh || sh.dead) return;
      sh.hp -= dmg;
      sh.hurtT = .15;
      if (sh.hp <= 0) {
        sh.hp = 0;
        const host = (sh.host && !sh.host.dead) ? sh.host : null;
        // V1.5 仁德之盾：盾阵亡时，被保护的水稻获得 1.5 秒无敌。
        if (host) {
          host.shieldRef = null;
          host.invuln = Math.max(host.invuln || 0, 1.5);
          this.fx.ring(host.cx, host.cy, 64, '#ffe08a');
          this.fx.text(host.cx, host.cy - 56, '仁德庇护 · 无敌 1.5s', '#ffe08a', 18);
          this.audio.sfx('magic');
        }
        sh.host = null;
        sh.dead = true;
        this.fx.leaf(sh.cx, sh.cy, 8);
        this.audio.sfx('plantDie');
      }
    }

    damagePlant(p, dmg, opts) {
      if (!p || p.dead || dmg <= 0) return;
      opts = opts || {};
      if (p.invuln > 0) { if (!opts.silent) this.fx.hit(p.cx, p.cy, '#ffe08a'); return; }
      if (p.layer === 'shield') { this.damageShield(p, dmg, opts); return; }
      // V2.0：战神稻的生命值为无限，任何按生命扣除的效果都不产生伤害（避免“无限 - 无限”产生 NaN）。
      if (p.layer === 'main' && p.def && p.def.infiniteHp) {
        if (!opts.silent) this.fx.hit(p.cx, p.cy, '#ffe08a');
        return;
      }
      // 主植物的护盾吸收（钻头绿豆无视护盾）
      if (p.layer === 'main' && p.shieldRef && !(opts.attacker && (opts.attacker.def.traits || []).includes('pierceShield'))) {
        this.damageShield(p.shieldRef, dmg, opts);
        return;
      }
      // 稻壳护甲：相邻减伤 20%
      let reduce = 0;
      if (p.layer === 'main') {
        for (const q of this.plants) {
          if (!q.dead && q.def.dmgReduceAura && Math.abs(q.row - p.row) + Math.abs(q.col - p.col) === 1) reduce = Math.max(reduce, q.def.dmgReduceAura);
        }
      }
      p.hp -= dmg * (1 - reduce);
      p.hurtT = .15;
      if (p.thorns > 0 && opts.attacker && !opts.attacker.dead) this.damageZombie(opts.attacker, 60, {});
      if (!opts.silent) this.fx.hit(p.cx + U.rand(-10, 10), p.cy + U.rand(-10, 10), '#8fd45a');
      // 魅稻：首次被绿豆攻击 → 策反，自身消失
      if (p.def.charmFirst && opts.attacker && !p.charmDone) {
        p.charmDone = true;
        const z = opts.attacker;
        const ok = Math.random() < this.getControlFactor(z);
        if (ok && !z.charm) {
          z.charm = true; z.charmT = 0;
          if (this.onZombieCharmed) this.onZombieCharmed(z);
          this.fx.ring(z.x, z.y - 30, 50, '#ff8ad8');
          this.fx.text(z.x, z.y - 80, '策反！', '#ff8ad8', 20);
          this.audio.sfx('magic');
        }
        this.killPlant(p, false, true);
        return;
      }
      if (p.hp <= 0) { this.killPlant(p, false); return; }
      if (p.layer === 'main') this.tryFusion(p);
    }

    killPlant(p, burned, silent) {
      if (p.dead) return;
      p.dead = true;
      if (p.layer === 'main' && p.shieldRef) { p.shieldRef.dead = true; }
      if (p.bomb != null) p.bomb = null;
      if (!silent) {
        this.fx.leaf(p.cx, p.cy, 8);
        this.fx.dust(p.cx, p.cy + 20, 'rgba(140,110,70,.6)');
        if (!burned) this.audio.sfx('plantDie');
        if (burned) this.fx.explode(p.cx, p.cy, 40, '#ff5a3a');
      }
      this.plants = this.plants.filter(x => x !== p);
    }

    tryFusion(p) {
      if (p.enhanced || p.dead || p.layer !== 'main') return;
      if (p.hp > p.maxHp * .35) return;
      const partner = this.plants.find(q =>
        q !== p && !q.dead && !q.enhanced && q.layer === 'main' && q.type === p.type &&
        q.col === p.col && Math.abs(q.row - p.row) === 1
      );
      if (!partner) return;
      partner.maxHp *= 2;
      if (!(partner.violetPoisonT > 0)) partner.hp = Math.min(partner.maxHp, partner.hp + Math.max(p.hp, 0) + partner.maxHp * .25);   // V1.3：紫茶污染期间无法回血
      partner.enhanced = true;
      p.dead = true;
      this.plants = this.plants.filter(x => x !== p);
      this.fx.fusion(partner.cx, partner.cy);
      this.audio.sfx('fusion');
      this.text(partner.cx, partner.cy - 56, '合体成功！', '#ffe08a', 22);
      this.toast('两株同种水稻合体：血量×2，攻速×1.2', '#ffe08a', 2);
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
      cart.vx = 820;
      cart.x = CART_X - 24;
      // 立即清空该行（含已经越过推车位置 / 底线的绿豆）；之后播放野猪冲刺动画
      this.zombies.forEach(z => {
        if (z.dead || z.charm || z.row !== row || z.isEgg) return;
        this.damageZombie(z, 999999, { boar: true, ignoreInvuln: true, silent: false });
      });
      this.audio.sfx('boar');
      this.toast('野猪出栏！一行清空', '#ffcf8a', 1.6);
      this.shake(6);
    }

    updateCarts(dt) {
      for (const c of this.carts) {
        if (!c.launching) continue;
        c.x += c.vx * dt;
        if (this.fx.parts.length < SG.device.maxParticles - 10) this.fx.dust(c.x - 20, G.cy(c.row) + 34, 'rgba(160,140,110,.55)');
        this.zombies.forEach(z => {
          if (z.dead || z.charm || z.row !== c.row) return;
          if (Math.abs(z.x - c.x) < 60) {
            this.damageZombie(z, 99999, { boar: true, ignoreInvuln: true, silent: false });
          }
        });
        if (c.x > SG.W + 80) { c.launching = false; c.x = CART_X; }
      }
    }

    boarCharge(row, startX, dmg, ownerP, facing) {
      const f = facing || 1;
      this.addBullet({
        x: startX + 20 * f, y: G.cy(row) - 4, vx: 620 * f, vy: 0, row,
        dmg, type: 'boar', projType: 'boar', pierce: 99, ignoreInvuln: true,
        boarRun: true, ownerP: ownerP || null, fromPlant: ownerP || null,
      });
      this.audio.sfx('boar');
      this.fx.dust(startX, G.cy(row) + 30, 'rgba(180,150,110,.7)');
    }

    /* ================================================================
     * 放置 / 移除 / 百草枯 / 冰红茶 / 兑换码
     * ================================================================ */
    canPlantAt(col, row) {
      if (this.lavaCells.some(l => l.col === col && l.row === row)) return false;
      return col >= 0 && col < G.cols && row >= 0 && row < G.rows;
    }

    placePlant(typeId, col, row, opt) {
      opt = opt || {};
      if (!this.canPlantAt(col, row)) { if (!opt.silent) { this.toast('这里无法种植（岩浆）', '#ff9b9b', 1); } return null; }
      const def = SG.PLANTS[typeId];
      if (!def) return null;
      const layer = def.stack === 'base' ? 'base' : (def.stack === 'shield' ? 'shield' : 'main');
      if (layer === 'main' && this.plantAt(col, row, 'main')) return null;
      if (layer === 'base' && this.plantAt(col, row, 'base')) return null;
      if (layer === 'shield' && this.plantAt(col, row, 'shield')) return null;
      if (layer === 'main' && opt.fromGift !== true && this.plantAt(col, row, 'main')) return null;

      let card = null;
      if (!opt.free) {
        card = this.cards.find(c => c.id === typeId && c.used < c.maxCards);
        if (!card) { this.toast('没有可用的卡片（可能已用完）', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
        if (card.cd > 0) { this.toast('还没冷却好', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
        if (this.sun < card.cost) { this.toast('烤鸡不够', '#ff9b9b', 1); this.audio.sfx('error'); return null; }
        this.sun -= card.cost;
        card.cd = card.cdMax;
        card.used++;
        // 种植任何水稻：大稻降价 200（大稻自己会重置）
        if (!def.dynamicCost) this.bigRiceCost = Math.max(0, this.bigRiceCost - (def.stack ? 200 : 200));
      }

      const p = {
        id: typeId, type: typeId, def, layer, row, col,
        cx: G.cx(col), cy: G.cy(row), x: G.cx(col), y: G.cy(row),
        quality: def.quality || 'white',
        hp: def.hp, maxHp: def.hp,
        timer: 0, t: U.rand(0, 6), fire: 0, dead: false,
        enhanced: false, stun: 0, invuln: 0, thorns: 0, slowAtk: 0,
        buffRate: 1, buffDmg: 1, buffT: 0, buffName: '', seed: U.rand(0, 10),
        hurtT: 0, flashT: 0, zapT: 0, facing: 1, sleep: false, wakeT: 0,
        redhot: null, bomb: null, host: null, shieldRef: null,
        baseBuff: false, chewT: 0, lastHurtT: -99, charmDone: false,
      };
      // 护盾值 = 护盾自身最大生命值（V1.5 起以 hp 为准）。
      if (layer === 'shield') { p.hp = p.maxHp = def.hp || def.shieldHp || 1000; }
      if (def.atk && def.atk.kind === 'harvest') p.invuln = def.atk.delay || 3;
      if (opt.facing != null) p.facing = opt.facing;

      // 叠加关系
      if (layer === 'shield') {
        const host = this.plantAt(col, row, 'main');
        if (host) { p.host = host; host.shieldRef = p; }
      } else if (layer === 'main') {
        const sh = this.plantAt(col, row, 'shield');
        if (sh && !sh.host) { sh.host = p; p.shieldRef = sh; }
        const base = this.plantAt(col, row, 'base');
        if (base) this.applyBaseBuff(p);
      } else if (layer === 'base') {
        const host = this.plantAt(col, row, 'main');
        if (host) this.applyBaseBuff(host);
      }

      this.plants.push(p);
      this.fx.ring(p.cx, p.cy, 44, '#c9ff9a');
      this.fx.leaf(p.cx, p.cy, 6);
      this.audio.sfx('plant');
      SG.Store.see && SG.Store.see(typeId);
      this.onEvent && this.onEvent({ type: 'plant', id: typeId });

      // 大稻：重置价格 & 感化
      if (def.dynamicCost) this.bigRiceCost = def.dynamicCost.resetOnPlant || 9000;
      if (def.atk && def.atk.kind === 'purify') this.purifyAll(p);
      if (def.atk && def.atk.kind === 'gift') {
        const mode = def.atk.mode;
        if (mode === 'random') {
          const pool = SG.PLANT_ORDER.filter(id => !SG.PLANTS[id].atk || SG.PLANTS[id].atk.kind !== 'gift');
          const nid = pool[Math.floor(Math.random() * pool.length)];
          this.killPlant(p, false, true);
          this.placePlant(nid, col, row, { free: true, fromGift: true, silent: true });
          this.toast('惊喜礼盒开出了 ' + SG.PLANTS[nid].name + '！', '#8ed44f', 1.6);
          this.fx.gold(p.cx, p.cy, 10);
        } else {
          this.killPlant(p, false, true);
          if (Math.random() < 0.01) {
            this.toast('恶搞礼盒：什么也没有……', '#ffd166', 1.6);
            this.audio.sfx('error');
          } else {
            const pool = SG.PLANT_ORDER.filter(id => !SG.PLANTS[id].atk || SG.PLANTS[id].atk.kind !== 'gift');
            const nid = pool[Math.floor(Math.random() * pool.length)];
            const facing = Math.random() < .5 ? 1 : -1;
            this.placePlant(nid, col, row, { free: true, fromGift: true, facing, silent: true });
            this.toast('恶搞礼盒：' + SG.PLANTS[nid].name + (facing === -1 ? '（朝左）' : '（朝右）'), '#ffd166', 1.6);
          }
        }
      }
      // 彩蛋 Boss（0.05%）
      if (!opt.free && this.mode === 'story' && this.level && this.level.rareBoss && !this.rareBossSpawned && U.chance(0.0005)) {
        this.spawnRareBoss();
      }
      return p;
    }

    applyBaseBuff(main) {
      if (!main || main.dead || main.layer !== 'main' || main.baseBuff) return;
      main.baseBuff = true;
      main.maxHp = Math.round(main.maxHp * 2);
      if (!(main.violetPoisonT > 0)) main.hp = Math.min(main.maxHp, main.hp + Math.round(main.maxHp / 2));   // V1.3：紫茶污染期间无法回血
      if (main.redhot) main.redhot = null;
      this.fx.ring(main.cx, main.cy, 46, '#b680ff');
      this.fx.text(main.cx, main.cy - 50, '倒灌祝福', '#d0b0ff', 16);
      this.audio.sfx('magic');
    }

    removeBaseBuff(main) {
      if (!main || !main.baseBuff) return;
      main.baseBuff = false;
      main.maxHp = Math.max(1, Math.round(main.maxHp / 2));
      main.hp = Math.min(main.hp, main.maxHp);
    }

    removePlant(p, silent) {
      if (!p || p.dead) return;
      if (p.layer === 'main' && p.shieldRef) p.shieldRef.dead = true;
      if (p.layer === 'shield' && p.host) p.host.shieldRef = null;
      if (p.layer === 'base') {
        const host = this.plantAt(p.col, p.row, 'main');
        if (host) this.removeBaseBuff(host);
      }
      if (p.bomb != null) p.bomb = null;
      p.dead = true;
      this.plants = this.plants.filter(x => x !== p);
      if (!silent) this.fx.leaf(p.cx, p.cy, 6);
    }

    /** 百草枯（铲子）：优先铲掉护盾 → 主植物 → 底座 */
    shovelAt(col, row) {
      if (!this.canPlantAt(col, row)) { /* 岩浆也可以铲 */ }
      const list = this.plantsAt(col, row);
      if (!list.length) return false;
      const bombed = list.find(x => x.layer === 'main' && x.bomb != null);
      const order = bombed ? ['main', 'shield', 'base'] : ['shield', 'main', 'base'];
      for (const layer of order) {
        const p = list.find(x => x.layer === layer);
        if (p) {
          if (p.def.noShovel) { this.toast(p.def.short || p.def.name, '#ffd166', 1.1); this.toast('只能用绿豆吃掉它，百草枯无效', '#ffd166', 1.5); return false; }
          const wasBomb = p.bomb != null;
          this.removePlant(p, false);
          this.fx.dust(p.cx, p.cy + 10, 'rgba(180,160,120,.7)');
          this.audio.sfx('plantDie');
          this.toast(wasBomb ? '铲除了神威炸弹！' : '百草枯：已清除 ' + p.def.name, '#8ed44f', 1.2);
          return true;
        }
      }
      return false;
    }

    frontStun(p, dmg, dur) {
      const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && z.x > p.cx - 10 && z.x < p.cx + G.cw * 3);
      zs.forEach(z => {
        this.damageZombie(z, dmg, {});
        z.stun = Math.max(z.stun || 0, dur * this.getControlFactor(z));
      });
    }

    purifyAll(p) {
      this.flash('#ffe08a', .5);
      this.audio.sfx('magic');
      this.announceWave('大 稻 · 感 化', false);
      const list = this.zombies.filter(z => !z.dead && !z.charm);
      list.forEach(z => {
        // V1.3：白蛋被大稻感化时净化怒气并眩晕 3 秒（不直接移除）
        if (z.type === 'protein_egg') { if (this.onZombiePurified) this.onZombiePurified(z); return; }
        const cls = z.zclass;
        let ok = 0;
        if (cls === 'normal') ok = 1;
        else if (cls === 'elite') ok = 0.3;
        else if (cls === 'miniBoss') ok = 0.1;
        else if (cls === 'bigBoss') { ok = 0; this.damageZombie(z, 600, { fromPlant: p }); }
        if (ok > 0 && Math.random() < ok) {
          this.fx.gold(z.x, z.y - 40, 10);
          this.fx.text(z.x, z.y - 80, '感化', '#ffd166', 18);
          const drop = Math.max(10, Math.round((z.def.score || 50) / 10));
          this.addSun(drop, z.x, z.y - 40);
          this.removeZombie(z, true);
        } else if (cls === 'miniBoss') {
          this.damageZombie(z, 400, { fromPlant: p });
        }
      });
      this.fx.ring(p.cx, p.cy, 160, '#ffe08a');
      p.vanishT = 3;   // v1.2：感化后停留 3 秒化为金光消失
    }

    useTeaOnPlant(p) {
      if (!p || p.dead) return false;
      if (this.tea <= 0) { this.toast('没有冰红茶', '#ffd166', 1.1); return false; }
      const skill = p.skillOverride || p.def.skill;
      const cost = p.skillOverride ? 1 : (p.def.teaCost || 1);
      if (this.tea < cost) { this.toast('需要 ' + cost + ' 瓶冰红茶', '#ffd166', 1.1); return false; }
      if (p.layer === 'base' || p.layer === 'shield' && p.host) { this.toast('这个目标无法使用冰红茶', '#ffd166', 1.1); return false; }
      if (p.layer === 'shield' && !p.host) { this.toast('护盾无法使用冰红茶', '#ffd166', 1.1); return false; }
      if (!p.skillOverride) {
        if (p.def.cannotTea) { this.toast('大稻无法使用冰红茶', '#ffd166', 1.1); return false; }
        if (p.def.noTea) { this.toast(p.def.name + ' 没有冰红茶效果', '#ffd166', 1.1); return false; }
      }
      if (!skill) { this.toast('这个水稻没有冰红茶技能', '#ffd166', 1.1); return false; }
      if (p.wdHurt > 0) { this.toast('受伤状态：无法使用冰红茶', '#ffd166', 1.2); return false; }
      if (p.teaBlockedT > 0) { this.toast('egg 爆炸封锁了冰红茶（剩余 ' + Math.ceil(p.teaBlockedT) + 's）', '#ffd166', 1.2); return false; }
      // 车车菌第二阶段：昏睡的水稻用冰红茶唤醒 15s（扣 30% 血）；再次使用则重新昏睡
      if (this.plantSleepAll) {
        this.tea--;
        this.teaFlash = 1;
        if (p.sleep || p.wakeT <= 0) {
          p.sleep = false;
          p.wakeT = TEA_WAKE_T;
          p.hp -= p.maxHp * 0.3;
          this.fx.ring(p.cx, p.cy, 50, '#8fe3ff');
          this.text(p.cx, p.cy - 50, '唤醒 15s', '#8fe3ff', 18);
          this.audio.sfx('tea');
          if (p.hp <= 0) this.killPlant(p, false, true);
          return true;
        } else {
          p.sleep = true; p.wakeT = 0;
          this.text(p.cx, p.cy - 50, '继续昏睡', '#a0a0a0', 16);
          this.audio.sfx('tea');
          return true;
        }
      }
      this.tea -= cost;
      this.teaFlash = 1;
      this.audio.sfx('tea');
      if (p.redhot) { p.redhot = null; this.fx.text(p.cx, p.cy - 50, '红温清除', '#8fe3ff', 16); }
      this.fx.ring(p.cx, p.cy, 60, '#ffd166');
      this.text(p.cx, p.cy - 60, skill.name, '#ffd166', 20);
      p.teaDRT = 0.5;   // v1.2：使用冰红茶后 0.5 秒减伤
      try { skill.run(this, p); } catch (e) { console.error(e); }
      return true;
    }

    buyTea() {
      if (this.tea >= this.teaCap) { this.toast('冰红茶最多存 ' + this.teaCap + ' 瓶', '#ffd166', 1.2); return; }
      if (this.teaCd > 0) { this.toast('兑换冷却中（' + Math.ceil(this.teaCd) + 's）', '#ffd166', 1.2); return; }
      if (this.sun < this.teaCost) { this.toast('烤鸡不够（需要 ' + this.teaCost + '）', '#ff9b9b', 1.2); this.audio.sfx('error'); return; }
      this.sun -= this.teaCost;
      this.tea++;
      this.teaCd = this.teaCdMax;
      this.teaFlash = 1;
      this.audio.sfx('tea');
      this.toast('兑换了一瓶冰红茶', '#ffd166', 1.2);
    }

    /* ================================================================
     * 兑换码（仅局内、仅本局有效、无提示）
     * ================================================================ */
    redeemCode(str) {
      const s = String(str || '').replace(/\s/g, '');
      if (s === '神农助我！！！' || s === '神农助我!!!') {
        this.addSun(1000, 640, 300);
        this.fx.gold(640, 320, 16);
        this.audio.sfx('coin');
        return { ok: true, msg: '烤鸡 +1000' };
      }
      if (s === '黄车助我！！！' || s === '黄车助我!!!') {
        this.tea = Math.min(this.teaCap, this.tea + 2);
        this.teaFlash = 1;
        this.audio.sfx('tea');
        return { ok: true, msg: '冰红茶 +2' };
      }
      if (s === '豆角！！！' || s === '豆角!!!') {
        this.spawnZombie('egg_dj', U.randInt(0, G.rows - 1), { x: SG.W - 80 });
        this.announceWave('豆角！！！', true);
        return { ok: true, msg: 'DJ 豆角登场' };
      }
      if (s === '对面是我蝶') {
        if (this.mode === 'duel' && this.duel) {
          this.addSun(5000, 640, 300);
          this.duel.jx += 5000;
          this.toast('巨量资源到账！', '#ffe08a', 2);
          return { ok: true, msg: '巨量资源到账' };
        }
        return { ok: false, msg: '兑换码无效' };
      }
      if (s === '疯狂野猪666') {
        // V1.4：仅在本局卡槽临时加入；不写账号库存、不写游客档案、不同步服务器。
        if (!this.cards.some(c => c.id === 'warrior_rice')) {
          const wc = this.makeCard('warrior_rice'); wc.forceOwned = true;
          this.cards.unshift(wc);
          this.toast('超级战神稻 加入本局卡槽！', '#ffe08a', 2.2);
          this.audio.sfx('magic');
        } else this.toast('超级战神稻已经在卡槽里了', '#ffd166', 1.4);
        return { ok: true, msg: '超级战神稻已加入卡槽' };
      }
      if (s === '测试123') {
        // V2.0：游客与登录账号都可使用；仍仅本局全部卡加入，不写库存、不写设备档案、不写永久解锁标记。
        SG.PLANT_ORDER.forEach(id => { if (!this.cards.some(c => c.id === id)) { const cc = this.makeCard(id); cc.forceOwned = true; this.cards.push(cc); } });
        this.toast('已解锁全部水稻（仅本局）！', '#ffd166', 2.2);
        this.audio.sfx('magic');
        return { ok: true, msg: '本局卡槽已加入全部水稻' };
      }
      if (s === '豆绿') {
        const list = this.zombies.filter(z => !z.dead && !z.charm);
        list.forEach(z => this.removeZombie(z, true));
        this.fx.flash('#d8ffb0', .3);
        this.audio.sfx('magic');
        this.announceWave('豆 绿', false);
        return { ok: true, msg: '场上所有绿豆已清除' };
      }
      return { ok: false, msg: '兑换码无效' };
    }

    spawnRareBoss() {
      this.rareBossSpawned = true;
      const id = U.chance(.5) ? 'egg_doctor' : 'egg_dj';
      this.spawnZombie(id, U.randInt(0, G.rows - 1), { x: SG.W + 40 });
      this.fx.flash('#ffe08a', .4);
      this.audio.sfx('magic');
      this.announceWave('彩蛋出现！', true);
      this.toast(id === 'egg_dj' ? 'DJ 豆角开始跳街舞，水稻攻速 -30%！' : '无害绿豆博士来吐豆子了（不疼）', '#ff9ecb', 3);
    }

    /* ================================================================
     * 技能 API（植物专属技能调用）
     * ================================================================ */
    buffPlant(p, opt) {
      p.buffRate = opt.rate || p.buffRate || 1;
      p.buffDmg = opt.dmg || p.buffDmg || 1;
      p.buffT = Math.max(p.buffT || 0, opt.time || 5);
      p.buffName = opt.name || '';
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
        if (opt.knock) z.x = Math.min(SG.W + 40, z.x + opt.knock * this.getControlFactor(z));
        if (opt.slow) z.slow = Math.max(z.slow, 3);
      });
      this.fx.flash('#ffb03a', .2);
      this.shake(10);
    }
    freezeAll(t) {
      this.zombies.forEach(z => { if (!z.dead) z.slow = Math.max(z.slow, t); });
      this.fx.flash('#bfe9ff', .3);
      this.audio.sfx('magic');
    }
    stunAll(t) {
      this.zombies.forEach(z => { if (!z.dead) z.stun = Math.max(z.stun || 0, t * this.getControlFactor(z)); });
      this.fx.flash('#ffe08a', .25);
      this.audio.sfx('magic');
    }
    poisonAll(dps, t) {
      this.zombies.forEach(z => {
        if (z.dead || z.charm) return;
        z.poison = { dps, t, tick: 0 };
      });
      this.fx.flash('#8a6b3f', .25);
    }
    healAllPlants(ratio, invuln) {
      this.plants.forEach(p => {
        if (p.dead) return;
        if (!(p.violetPoisonT > 0)) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * ratio);   // V1.3：紫茶污染期间无法回血
        if (invuln) p.invuln = Math.max(p.invuln || 0, invuln);
        this.fx.ring(p.cx, p.cy, 34, '#9be7ff');
      });
    }
    adjacentBuff(p, opt) {
      this.plants.forEach(q => {
        if (q.dead || q.layer !== 'main') return;
        if (Math.abs(q.row - p.row) + Math.abs(q.col - p.col) === 1) {
          if (opt.invuln) q.invuln = Math.max(q.invuln || 0, opt.invuln);
          this.fx.ring(q.cx, q.cy, 30, '#ffe08a');
        }
      });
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
      const tick = () => {
        if (this.state !== 'playing' || this.destroyed) return;
        const target = U.pick(this.zombiesInRow(row).filter(z => z.x > G.x));
        if (target) {
          this.damageZombie(target, dmg, {});
          this.fx.hit(target.x, target.y - 50, '#fff2c9');
          this.addBullet({ x: G.x + 20, y: G.cy(row) - 10, vx: 1400, vy: 0, row, dmg: 0, pierce: 99, type: 'spear' });
        }
        n++;
        if (n < times) this.after(.09, tick);
      };
      tick();
      this.audio.sfx('shoot');
    }
    mineRain(n) {
      const empty = [];
      for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
        if (!this.plantsAt(c, r).some(p => p.layer === 'main')) empty.push({ c, r });
      }
      U.sample(empty, n).forEach(({ c, r }) => {
        this.placePlant('rice_mine', c, r, { free: true });
        this.fx.ring(G.cx(c), G.cy(r), 30, '#ffb03a');
      });
    }
    boarStorm(n) {
      for (let i = 0; i < n; i++) {
        const row = U.randInt(0, G.rows - 1);
        const charge = () => {
          if (this.state !== 'playing' || this.destroyed) return;
          this.addBullet({ x: SG.W + 40, y: G.cy(row) - 4, vx: -720, vy: 0, row, dmg: 600, type: 'boar', projType: 'boar', pierce: 99, ignoreInvuln: true, boarRun: true });
          this.audio.sfx('boar');
        };
        if (i === 0) charge(); else this.after(i * .14, charge);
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
      const p = this.plantAt(col, row, 'main') || this.plantAt(col, row, 'shield');
      if (p) {
        const dmg = opt.dmg != null ? opt.dmg : p.maxHp * (opt.dmgRatio || .35);
        this.damagePlant(p, dmg, { lightning: true });
        p.burnT = 1;
        for (let i = 0; i < 6; i++) this.fx.spawn({ x, y: y - 20, vx: U.rand(-80, 80), vy: U.rand(-180, -60), life: .6, size: 4, color: '#ff8a3a', shape: 'circle', glow: 1 });
      }
    }
    skyRise(p, duration) {
      p.rising = duration;
      p.riseExtra = 0;
      // 升空期间持续对全场造成多段攻击力伤害
      let ticks = 0;
      const total = Math.max(4, Math.round(duration * 2));
      const tick = () => {
        if (this.destroyed || this.state !== 'playing' || p.dead) return;
        this.zombies.forEach(z => { if (!z.dead) this.damageZombie(z, p.def.atk.dmg * this.plantDamage(p) * .35, { fromPlant: p, silent: true }); });
        this.fx.ring(p.cx, p.cy - 20 - ticks * 4, 70, '#dff4ff');
        ticks++;
        if (ticks < total) this.after(.5, tick);
      };
      tick();
      this.audio.sfx('magic');
    }
    pandaRain(n) {
      const list = U.sample(this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg), n);
      if (!list.length) { this.toast('场上没有绿豆', '#aaa', 1); return; }
      list.forEach((z, i) => {
        const crash = () => {
          if (this.destroyed || this.state !== 'playing') return;
          if (z.dead) return;
      this.spawnPanda({ cx: z.x, row: z.row, facing: 1 }, { pandaHp: 1000, pandaTime: 3 }, z.x, z.row);
          this.zombies.forEach(o => {
            if (!o.dead && o.row === z.row && Math.abs(o.x - z.x) < G.cw * .75) this.damageZombie(o, 300 * this.dmgScale, {});
          });
        };
        if (i === 0) crash(); else this.after(i * .12, crash);
      });
    }
    missileStorm(min, max) {
      const n = U.randInt(min, max);
      let fired = 0;
      const fireOne = () => {
        if (this.destroyed || this.state !== 'playing') return;
        if (fired >= n) return;
        for (let k = 0; k < 3 && fired < n; k++, fired++) {
          const z = this.leftmostZombie();
          this.addBullet({
            x: U.rand(200, 1100), y: -20, vx: 0, vy: 0, row: -1, dmg: 40,
            type: 'missile', homing: true, speed: 600, target: z, life: 6, hits: [],
          });
        }
        if (fired < n) this.after(.07, fireOne);
      };
      fireOne();
      this.audio.sfx('shoot');
    }
    devourRow(p) {
      const zs = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && z.zclass !== 'miniBoss' && z.zclass !== 'bigBoss');
      zs.forEach(z => { this.removeZombie(z, true); this.fx.text(z.x, z.y - 50, '被吞', '#b680ff', 14); });
      const bosses = this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (z.zclass === 'miniBoss' || z.zclass === 'bigBoss'));
      bosses.forEach(z => this.damageZombie(z, p.def.atk.dmg * 3, { fromPlant: p }));
      this.fx.ring(p.cx, p.cy, 100, '#b04aff');
      this.audio.sfx('magic');
    }
    charmAll(chance) {
      this.fx.flash('#ffb8f0', .35);
      this.audio.sfx('magic');
      this.zombies.forEach(z => {
        if (z.dead || z.charm) return;
        const pr = chance * this.getControlFactor(z);
        if (Math.random() < pr) {
          z.charm = true; z.charmT = 0;
          if (this.onZombieCharmed) this.onZombieCharmed(z);
          this.fx.ring(z.x, z.y - 30, 40, '#ff8ad8');
          this.fx.text(z.x, z.y - 80, '策反！', '#ff8ad8', 18);
        }
      });
    }
    energyTea(p) {
      p.invuln = Math.max(p.invuln || 0, 3);
      const rows = [p.row - 1, p.row, p.row + 1].filter(r => r >= 0 && r < G.rows);
      rows.forEach(r => {
        for (let i = 0; i < 60; i++) {
          const shoot = () => {
            if (this.destroyed || this.state !== 'playing' || p.dead) return;
            this.addBullet({ x: p.cx + 20, y: G.cy(r) - 18, vx: 360, vy: 0, row: r, dmg: p.def.atk.dmg * this.plantDamage(p), type: 'energy', projType: 'energy', pierce: 9999, hits: [], zapT: 0, zapDmg: p.def.atk.zapDmg || 18, zapInterval: .15, zapRadius: 1.5, ownerP: p, fromPlant: p, energy: true, bulletScale: (p.def.atk && p.def.atk.bulletScale) || 1 });
          };
          if (i === 0) shoot(); else this.after(i * .018, shoot);
        }
      });
      this.fx.flash('#bff6ff', .3);
    }
    transformPet(p) {
      // 神农的绿豆被冰红茶变成随机敌方绿豆
      const pool = SG.ZOMBIE_NORMAL_POOL;
      const id = U.pick(pool);
      this.killPlant(p, false, true);
      const z = this.spawnZombie(id, p.row, { x: p.cx });
      this.fx.ring(p.cx, p.cy, 50, '#ff9ecb');
      this.toast('神农的绿豆变成了敌方 ' + (SG.ZOMBIES[id].short || SG.ZOMBIES[id].name) + '！', '#ff9ecb', 1.6);
    }
    snipeLeftmost(n, dmg) {
      const list = this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg).sort((a, b) => a.x - b.x).slice(0, n);
      list.forEach((z, i) => {
        const shot = () => {
          if (this.destroyed || this.state !== 'playing' || z.dead) return;
          this.fx.lightning(z.x + 60, z.y - 80, z.x, z.y - 40, '#fff2c9');
          this.damageZombie(z, dmg, {});
        };
        if (i === 0) shot(); else this.after(i * .1, shot);
      });
      this.audio.sfx('shoot');
    }
    chainAll(n, dmg) {
      const list = U.sample(this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg), n);
      list.forEach((z, i) => {
        const bolt = () => {
          if (this.destroyed || this.state !== 'playing' || z.dead) return;
          this.fx.lightning(z.x + U.rand(-40, 40), -20, z.x, z.y - 30, '#bde9ff');
          this.damageZombie(z, dmg, {});
          this.audio.sfx('lightning');
        };
        if (i === 0) bolt(); else this.after(i * .13, bolt);
      });
    }
    flameBurst(p, rangeCells, dmg) {
      const f = p.facing || 1;
      this.zombiesInRow(p.row).filter(z => (!z.air || p.def.air) && (f === 1 ? (z.x > p.cx && z.x < p.cx + rangeCells * G.cw) : (z.x < p.cx && z.x > p.cx - rangeCells * G.cw)))
        .forEach(z => this.damageZombie(z, dmg, { fromPlant: p }));
      for (let i = 0; i < 10; i++) this.fx.spawn({ x: p.cx + U.rand(10, rangeCells * G.cw) * f, y: p.cy + U.rand(-20, 20), vx: U.rand(60, 200) * f, vy: U.rand(-60, 20), life: .5, size: 8, color: '#ff9a3a', shape: 'circle', glow: 1 });
      this.audio.sfx('boom');
    }
    artilleryRain(n, dmg) {
      for (let i = 0; i < n; i++) {
        const drop = () => {
          if (this.destroyed || this.state !== 'playing') return;
          const zs = this.zombies.filter(z => !z.dead && !z.charm && !z.isEgg);
          if (!zs.length) return;
          const z = U.pick(zs);
          const row = z.row;
          this.addBullet({ x: G.x + 100, y: G.cy(row) - 60, vx: 0, vy: 0, row, dmg, lob: true, sx: G.x + 100, sy: G.cy(row) - 60, tx: z.x, ty: G.cy(row) + 18, t: 0, dur: .45, splash: 90 });
        };
        if (i === 0) drop(); else this.after(i * .22, drop);
      }
    }
    frontStunZone(p, radius, dmg, dur) { }

    /* ================================================================
     * 事件 / 胜负
     * ================================================================ */
    after(sec, fn) { this.timers.push({ t: sec, fn }); }
    emitEvent(type, data) { this.events.push({ type, data, at: this.t }); }

    processEvents() {
      if (!this.events.length) return;
      const evs = this.events;
      this.events = [];
      evs.forEach(ev => this.onEvent(ev));
    }

    checkEnd() {
      if (this.state !== 'playing') return;
      if (this.mode === 'duel') return;   // V1.2：胜负由超时 / 突破底线判定，见 updateDuel 与 updateZombies
      // 小推车：提前在绿豆接近推车位置时触发（不是等它越过底线）。
      // launchCart 会立刻清空该行（包括已经走到车后方的绿豆），再播放野猪冲刺动画。
      for (const z of this.zombies) {
        if (z.dead || z.charm || z.isEgg) continue;
        if (z.x <= CART_X + 55) {
          const cart = this.carts[z.row];
          if (cart && !cart.used) this.launchCart(z.row);
        }
      }
      // 失败：真正越过底线且该行已无可用推车（也不在冲刺中）才判负
      for (const z of this.zombies) {
        if (z.dead || z.charm || z.isEgg) continue;
        if (z.x < HOUSE_X) {
          const cart = this.carts[z.row];
          if (cart && !cart.used) { this.launchCart(z.row); continue; }
          if (cart && cart.launching) continue;
          this.lose();
          return;
        }
      }
      if (this.mode === 'challenge') {
        const aliveBoss = this.bosses.some(b => b.z && !b.z.dead && b.z.zclass !== 'special');
        if (this.challengeBossId && !aliveBoss && this.bossSpawned && this.challengeWin) {
          this.win();
        }
        return;
      }
      if (this.mode === 'endless') return;
      if (this.mode === 'entertainment') {
        if (!this.waves.length && !this.spawnQueue.length && !this.spawnStop) {
          const alive = this.zombies.filter(z => !z.dead && !z.isEgg && !z.charm);
          if (!alive.length && !this.bosses.some(b => b.z && !b.z.dead)) this.win();
        }
        return;
      }
      // story
      if (!this.waves.length && !this.spawnQueue.length) {
        const alive = this.zombies.filter(z => !z.dead && !z.isEgg && !z.charm);
        const bossAlive = this.bosses.some(b => b.z && !b.z.dead);
        if (!alive.length && !bossAlive) this.win();
      }
    }

    win() {
      if (this.state !== 'playing') return;
      this.state = 'won';
      this.audio.sfx('win');
      this.audio.music('school');
      this.fx.flash('#fff', .4);
      this.score += 200;
      const res = { result: 'win', score: this.score, sun: this.sun, kills: this.kills, time: this.t, mode: this.mode };
      if (this.mode === 'challenge') res.bossId = this.challengeBossId;
      if (this.mode === 'duel' && this.duel) res.duel = { p1Base: this.duel.p1Base, p2Base: this.duel.p2Base, overReason: this.duel.overReason, timeLeft: this.duel.timeLeft };
      setTimeout(() => this.onEnd(res), 800);
    }

    lose() {
      if (this.state !== 'playing') return;
      this.state = 'lost';
      this.audio.sfx('lose');
      this.audio.music('sad');
      this.fx.flash('#c0392b', .35);
      const res = { result: 'lose', score: this.score, sun: this.sun, kills: this.kills, time: this.t, mode: this.mode };
      if (this.mode === 'challenge') res.bossId = this.challengeBossId;
      if (this.mode === 'duel' && this.duel) res.duel = { p1Base: this.duel.p1Base, p2Base: this.duel.p2Base, overReason: this.duel.overReason, timeLeft: this.duel.timeLeft };
      setTimeout(() => this.onEnd(res), 1000);
    }

    /* ================================================================
     * 渲染
     * ================================================================ */
    render() {
      const ctx = this.ctx;
      // 每帧重置变换，避免上一帧异常导致画面偏移
      if (SG.App && SG.App.canvas === this.canvas && SG.App.ctx) {
        const cw = this.canvas.width, ch = this.canvas.height;
        ctx.setTransform(cw / SG.W, 0, 0, ch / SG.H, 0, 0);
      }
      ctx.save();
      let sx = 0, sy = 0;
      if (this.fx.shakeT > 0) {
        sx = U.rand(-1, 1) * this.fx.shakeAmp;
        sy = U.rand(-1, 1) * this.fx.shakeAmp;
      }
      ctx.translate(sx, sy);

      const scene = (this.level && this.level.scene) || 'gate';
      SG.Art.drawScene(ctx, scene, this.realT);

      if (this.mech && this.mech.renderBack) this.mech.renderBack(this, ctx);

      this.drawHover(ctx);
      this.drawLava(ctx);
      this.drawCarts(ctx);

      // 植物：底座 → 主植物 → 护盾
      const layers = ['base', 'main', 'shield'];
      for (const layer of layers) {
        for (const p of this.plants) {
          if (p.dead || p.layer !== layer) continue;
          const yOff = layer === 'base' ? 10 : layer === 'shield' ? 0 : 4;
          ctx.save();
          if (layer === 'shield') {
            ctx.globalAlpha = p.host ? .75 : .9;
            SG.Art.drawPlant(ctx, 'rende_shield', p.cx, p.cy + 2, p.t, { shieldHpRatio: p.hp / p.maxHp });
          } else if (layer === 'base') {
            ctx.globalAlpha = 1;
            SG.Art.drawPlant(ctx, p.type, p.cx, p.cy + yOff, p.t, { scale: 1.05, fire: 0, layer: 'base' });
          } else {
            if (p.quality === 'gold' || p.quality === 'rainbow') {
              ctx.save();
              const gg = ctx.createRadialGradient(p.cx, p.cy, 4, p.cx, p.cy, 52);
              gg.addColorStop(0, p.quality === 'gold' ? 'rgba(255,214,90,.32)' : 'rgba(255,180,255,.34)');
              gg.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(p.cx, p.cy, 52, 0, 7); ctx.fill();
              ctx.restore();
            }
            SG.Art.drawPlant(ctx, p.type, p.cx, p.cy + yOff - (p.rising > 0 ? 24 : 0), p.t, {
              fire: p.fire, enhanced: p.enhanced, redhot: !!p.redhot, frozen: p.stun > 0,
        big: p.type === 'rice_overlord' || !!p.def.big,
              hurt: p.hurtT > 0, seed: p.seed, facing: p.facing, quality: p.quality,
              sleep: p.sleep, shield: !!p.shieldRef, rising: p.rising > 0,
            });
          }
          ctx.restore();

          // 主植物状态条
          if (layer === 'main') {
            const w = 46, h = 4.5;
            const x = p.cx - w / 2, y = p.cy + 40;
            if (p.hp < p.maxHp * .999) {
              D.rr(ctx, x, y, w, h, 2.5); ctx.fillStyle = 'rgba(30,20,10,.45)'; ctx.fill();
              D.rr(ctx, x, y, w * Math.max(0, p.hp / p.maxHp), h, 2.5);
              ctx.fillStyle = p.hp / p.maxHp > .5 ? '#8ed44f' : p.hp / p.maxHp > .25 ? '#ffd166' : '#ff6b4a';
              ctx.fill();
            }
            // 护盾条（在水稻上方）
            if (p.shieldRef && !p.shieldRef.dead) {
              const sh = p.shieldRef;
              D.rr(ctx, x, y - 7, w, h, 2.5); ctx.fillStyle = 'rgba(20,20,10,.4)'; ctx.fill();
              D.rr(ctx, x, y - 7, w * Math.max(0, sh.hp / sh.maxHp), h, 2.5); ctx.fillStyle = '#ffe08a'; ctx.fill();
            }
            if (p.buffT > 0 && p.buffName) {
              D.text(ctx, p.buffName, p.cx, p.cy - 62, { size: 10, align: 'center', color: '#ffe08a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
            }
            if (p.redhot) {
              D.text(ctx, '红温×' + p.redhot.layers, p.cx, p.cy - 50, { size: 11, align: 'center', color: '#ff8a5a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
            }
            if (p.sleep) D.text(ctx, 'zZ', p.cx + 18, p.cy - 40 - Math.sin(p.t * 2) * 3, { size: 14, align: 'center', color: '#9be7ff', weight: '800' });
            if (p.bomb != null) {
              D.text(ctx, '💣' + Math.max(0, p.bomb).toFixed(1) + 's', p.cx, p.cy - 70, { size: 13, align: 'center', color: '#ff6b4a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
              ctx.save(); ctx.globalAlpha = .35 + .25 * Math.sin(this.realT * 12);
              ctx.beginPath(); ctx.arc(p.cx, p.cy, 30, 0, 7); ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
            }
            if (p.chewT > 0) D.text(ctx, '咀嚼 ' + Math.ceil(p.chewT), p.cx, p.cy - 62, { size: 11, align: 'center', color: '#d0b0ff', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
            if (p.def.dynamicCost) D.text(ctx, '¥' + Math.floor(this.bigRiceCost), p.cx, p.cy - 66, { size: 11, align: 'center', color: '#ffd166', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
          } else if (layer === 'shield' && p.host) {
            // 护盾血条
            const w = 44, x = p.cx - w / 2, y = p.cy - 50;
            D.rr(ctx, x, y, w, 4.5, 2.5); ctx.fillStyle = 'rgba(20,20,10,.4)'; ctx.fill();
            D.rr(ctx, x, y, w * Math.max(0, p.hp / p.maxHp), 4.5, 2.5); ctx.fillStyle = '#ffe08a'; ctx.fill();
          }
        }
      }

      // 熊猫
      this.drawPandas(ctx);

      // 僵尸
      const zs = this.zombies.slice().sort((a, b) => (a.row - b.row) || (b.x - a.x));
      for (const z of zs) {
        if (z.dead) {
          const k = 1 - z.deadT / .7;
          if (k <= 0) continue;
          ctx.save(); ctx.globalAlpha = Math.max(0, k);
          ctx.translate(0, (1 - k) * 22);
          SG.Art.drawZombie(ctx, z.type, z.x, z.y, this.realT, {
            walk: z.walkPhase, scale: (z.def.scale || 1) * (z.scaleMul || 1), invuln: z.invuln > 0,
            slow: z.slow > 0, shield: z.shield, smash: z.smashPhase > 0 ? 1 - z.smashPhase : 0,
            charm: z.charm, phase: z.phase, clone: z.isClone,
          });
          ctx.restore();
        } else {
          SG.Art.drawZombie(ctx, z.type, z.x, z.y, this.realT, {
            walk: z.walkPhase, scale: (z.def.scale || 1) * (z.scaleMul || 1), invuln: z.invuln > 0,
            slow: z.slow > 0, shield: z.shield,
            smash: z.smashPhase > 0 ? 1 - z.smashPhase : 0, pop: z.pop,
            burn: z.hurtT > 0, charm: z.charm, disease: z.disease, phase: z.phase,
            clone: z.isClone, stunned: z.stun > 0, curse: z.curse, curseMax: z.curseMax,
            charging: z.chargeT > 0, bossFight: !!z.def.boss, tree: z.tree, chargeLeft: z.chargeT, air: z.air,
          });
          if (z.charm) D.text(ctx, '策反', z.x, z.y - 100 * (z.def.scale || 1), { size: 12, align: 'center', color: '#ff9ee0', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
          if (z.disease) D.text(ctx, '染病', z.x, z.y - 92 * (z.def.scale || 1), { size: 11, align: 'center', color: '#c9a35c', stroke: 'rgba(0,0,0,.5)', strokeW: 3 });
          if (z.stun > 0) D.text(ctx, '★', z.x, z.y - 104 * (z.def.scale || 1), { size: 12, align: 'center', color: '#ffe08a' });
          // 血条
          if (z.hp < z.maxHp) {
            const w = 44 * (z.def.scale || 1), h = 4.5;
            const x = z.x - w / 2, y = z.y - 100 * (z.def.scale || 1) - 8;
            D.rr(ctx, x, y, w, h, 2.5); ctx.fillStyle = 'rgba(20,20,10,.5)'; ctx.fill();
            D.rr(ctx, x, y, w * Math.max(0, z.hp / z.maxHp), h, 2.5); ctx.fillStyle = '#c0392b'; ctx.fill();
            if (z.maxShield > 0 && z.shield > 0) {
              D.rr(ctx, x, y - 6, w * (z.shield / z.maxShield), 3.5, 2); ctx.fillStyle = '#ffe08a'; ctx.fill();
            }
          }
        }
      }

      this.drawBullets(ctx);
      for (const s of this.suns) this.drawSunToken(ctx, s);
      this.drawTeaTokens(ctx);
      this.fx.render(ctx);
      if (this.mech && this.mech.render) this.mech.render(this, ctx);
      if (this.weatherRain > 0) this.fx.renderRain(ctx, this.weatherRain);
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
      ctx.restore();
      if (this.wordRainT > 0 && this.drawWordRain) this.drawWordRain(ctx);

      // HUD
      if (SG.HUD) SG.HUD.render(this, ctx);
      this.drawDrag(ctx);
    }

    drawHover(ctx) {
      let cell = this.hoverCell;
      if (this.drag && this.drag.kind === 'plant') cell = this.drag.cell;
      if (!cell) return;
      const x = G.x + cell.col * G.cw, y = G.y + cell.row * G.ch;
      const occupied = !!this.plantAt(cell.col, cell.row, 'main');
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

    drawLava(ctx) {
      for (const l of this.lavaCells) {
        const x = G.x + l.col * G.cw, y = G.y + l.row * G.ch;
        ctx.save();
        const a = .55 + .12 * Math.sin(this.realT * 6 + l.col);
        ctx.fillStyle = 'rgba(220,50,30,' + a + ')';
        D.rr(ctx, x + 2, y + 2, G.cw - 4, G.ch - 4, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(255,150,60,.9)'; ctx.lineWidth = 2; ctx.stroke();
        D.text(ctx, '岩浆 ' + Math.ceil(l.t), x + G.cw / 2, y + G.ch / 2, { size: 12, align: 'center', color: '#ffe08a', stroke: 'rgba(0,0,0,.6)', strokeW: 3 });
        ctx.restore();
      }
    }

    drawCarts(ctx) {
      for (const c of this.carts) {
        if (c.used && !c.launching) continue;
        const y = G.cy(c.row) + 26;
        SG.Art.drawPlant(ctx, 'boar_rider', c.x, y, this.realT + c.bob, { fire: c.launching ? 1 : 0, scale: .9 });
        if (!c.launching) {
          ctx.save();
          ctx.globalAlpha = .4 + .2 * Math.sin(this.realT * 3 + c.row);
          ctx.beginPath(); ctx.ellipse(c.x, y + 22, 26, 7, 0, 0, 7);
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
      }
    }

    drawPandas(ctx) {
      for (const pd of this.pandas) {
        const yy = pd.landed ? pd.y : pd.y - pd.fallT * 800;
        ctx.save();
        ctx.translate(pd.x, yy);
        ctx.fillStyle = 'rgba(40,28,16,.2)';
        ctx.beginPath(); ctx.ellipse(0, 6, 30, 9, 0, 0, 7); ctx.fill();
        // 石头熊猫
        ctx.beginPath(); ctx.ellipse(0, -22, 26, 28, 0, 0, 7);
        ctx.fillStyle = '#d9d9d9'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-16, -52, 10, 10, 0, 0, 7); ctx.fillStyle = '#d9d9d9'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(16, -52, 10, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2c2118';
        ctx.beginPath(); ctx.ellipse(-18, -54, 5, 5, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(18, -54, 5, 5, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -18, 20, 12, 0, 0, 7); ctx.fillStyle = '#f2f2f2'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(-8, -30, 8, 11, 0, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(8, -30, 8, 11, 0, 0, 7); ctx.fillStyle = '#2c2118'; ctx.fill();
        ctx.restore();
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
        if (b.homing) {
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot || 0);
          ctx.fillStyle = '#ffe08a';
          ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -5); ctx.lineTo(-4, 0); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
          continue;
        }
        if (SG.Art && SG.Art.drawBullet && SG.Art.drawBullet(ctx, b, this)) {
          ctx.restore();
          continue;
        }
        if (b.type === 'boar') {
          const img = SG.Assets && SG.Assets.images && SG.Assets.images.boar;
          ctx.translate(b.x, b.y - 6);
          ctx.scale(-1, 1);
          if (img && img.complete && img.width) {
            ctx.save(); ctx.scale(.16, .16); ctx.drawImage(img, -270, -270, 540, 540); ctx.restore();
          } else {
            ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, 0, 0, 7); ctx.fillStyle = '#8a7d72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.restore();
          continue;
        }
        if (b.type === 'energy') {
          ctx.translate(b.x, b.y);
          if (b.bulletScale && b.bulletScale !== 1) ctx.scale(b.bulletScale, b.bulletScale);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
          g.addColorStop(0, 'rgba(160,255,220,.9)'); g.addColorStop(1, 'rgba(60,255,180,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill();
          ctx.save(); ctx.shadowColor = '#7ff6ff'; ctx.shadowBlur = 12;
          ctx.fillStyle = '#bffcff';
          ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, 7); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = 'rgba(120,255,230,.7)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-9, 0); ctx.stroke();
          ctx.restore();
          continue;
        }
        if (b.type === 'mungShot' || b.type === 'coin' || b.type === 'sword') {
          ctx.translate(b.x, b.y);
          if (b.type === 'sword') {
            ctx.rotate(-.0);
            ctx.fillStyle = '#dfe9ff'; ctx.strokeStyle = '#3a4a6a'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(10, -5); ctx.lineTo(26, 0); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore(); continue;
          }
          ctx.beginPath(); ctx.arc(0, 0, b.type === 'coin' ? 8 : 6, 0, 7);
          ctx.fillStyle = b.type === 'coin' ? '#ffd166' : '#7bbf4a'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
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
        if (b.type === 'orb') {
          ctx.translate(b.x, b.y);
          ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7);
          ctx.fillStyle = '#d6c2ff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#6b4aa8'; ctx.stroke();
          ctx.restore(); continue;
        }
        if (b.type === 'vine') {
          ctx.translate(b.x, b.y);
          ctx.strokeStyle = '#3f7d1f'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(0, -8, 10, 0); ctx.stroke();
          ctx.restore(); continue;
        }
        // 普通稻粒
        ctx.translate(b.x, b.y);
        D.grain(ctx, 0, 0, 5, 9, 1.2, '#ffe08a', '#8a6320');
        ctx.restore();
      }
      if (this.beams) {
        for (const bm of this.beams) {
          ctx.save();
          ctx.globalAlpha = bm.t / .22;
          ctx.strokeStyle = bm.color || '#9be7ff';
          ctx.lineWidth = 12; ctx.lineCap = 'round';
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
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
      g.addColorStop(0, 'rgba(255,230,140,.55)'); g.addColorStop(1, 'rgba(255,230,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
      if (SG.Art && SG.Art.drawChicken) SG.Art.drawChicken(ctx, 0, 0, 33, this.realT + s.x * .01, 1.12);
      else D.drumstick(ctx, 0, 0, 1.12, this.realT + s.x * .01);
      D.text(ctx, s.value, 0, 22, { size: 11, align: 'center', color: '#ffd166', stroke: 'rgba(60,30,10,.8)', strokeW: 3 });
      ctx.restore();
    }

    drawTeaTokens(ctx) {
      for (const tk of this.teaTokens) {
        ctx.save();
        ctx.translate(tk.x, tk.y + Math.sin(this.realT * 3 + tk.bob) * 3);
        D.teaBottle(ctx, 0, 0, 1.35, this.realT, 1);
        // 倒计时圈
        ctx.beginPath();
        ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, tk.life / tk.max));
        ctx.strokeStyle = tk.life < 1.5 ? '#ff6b4a' : '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      }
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
        D.text(ctx, d.card.cost, d.x, d.y + 52, { size: 14, align: 'center', color: '#ffd166', stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
      } else if (d.kind === 'tea') {
        ctx.save();
        ctx.globalAlpha = .9;
        D.teaBottle(ctx, d.x, d.y, 1.7, this.realT, 1);
        const p = this.plantAtPointer(d.x, d.y);
        if (p) {
          ctx.globalAlpha = .6;
          ctx.beginPath(); ctx.arc(p.cx, p.cy, 44, 0, 7);
          ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]); ctx.lineDashOffset = -this.realT * 40; ctx.stroke();
          ctx.setLineDash([]);
          D.text(ctx, '放下触发技能', p.cx, p.cy - 66, { size: 13, align: 'center', color: '#ffe08a', stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
        }
        ctx.restore();
      } else if (d.kind === 'herbicide') {
        ctx.save();
        ctx.globalAlpha = .95;
        if (SG.HUD && SG.HUD.drawHerbicideIcon) SG.HUD.drawHerbicideIcon(ctx, d.x, d.y - 6, 1.05, this.realT, true);
        const cell = this.cellUnder(d.x, d.y);
        const pp = cell ? this.plantsAt(cell.col, cell.row) : [];
        if (pp.length) {
          const p = pp.find(q => q.layer === 'main') || pp[0];
          ctx.beginPath(); ctx.arc(p.cx, p.cy, 46, 0, 7);
          ctx.strokeStyle = '#cde8a0'; ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]); ctx.lineDashOffset = -this.realT * 40; ctx.stroke();
          ctx.setLineDash([]);
          D.text(ctx, '松手清除 ' + p.def.name, p.cx, p.cy - 62, { size: 13, align: 'center', color: '#d8ffb0', stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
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
      const list = this.plantsAt(c.col, c.row);
      return list.find(p => p.layer === 'main') || list.find(p => p.layer === 'shield' && !p.host) || list.find(p => p.layer === 'base') || list[0] || null;
    }

    onPointerDown(e) {
      if (this.state !== 'playing' || this.paused) return;
      SG.Audio.init();
      const { x, y } = this.pointerPos(e);
      this.pointer = { x, y };

      // 0) Boss 交互（车车菌第三阶段点击分身/本体）
      if (this.handleBossClick && this.handleBossClick(x, y)) return;

      // 0.5) 地上的冰红茶（车车菌阶段）
      for (let i = this.teaTokens.length - 1; i >= 0; i--) {
        const tk = this.teaTokens[i];
        if (Math.hypot(tk.x - x, tk.y - y) < 40) {
          this.teaTokens.splice(i, 1);
          if (this.tea < this.teaCap) { this.tea++; this.teaFlash = 1; } else { }
          this.audio.sfx('tea');
          this.fx.text(tk.x, tk.y - 20, '冰红茶 +1', '#ffd166', 18);
          return;
        }
      }

      // 1) 收集烤鸡
      for (const s of this.suns) {
        if (s.collect > 0) continue;
        if (Math.hypot(s.x - x, s.y - y) < 40) { this.collectSun(s); return; }
      }

      // 2) HUD 热区
      for (const h of this.hotspots) {
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          if (h.type === 'card') {
            const card = this.cards[h.index];
            if (!card) return;
            if (card.used >= card.maxCards) { this.audio.sfx('error'); this.toast('这张卡本局已用完', '#ff9b9b', .9); return; }
            if (card.cd > 0 || card.cost > this.sun) {
              this.audio.sfx('error');
              this.toast(card.cd > 0 ? '冷却中…' : '烤鸡不够', '#ff9b9b', .9);
              return;
            }
            this.drag = { kind: 'plant', card, x, y, moved: false, sx: x, sy: y, cell: this.cellUnder(x, y) };
            this.selectedCard = card;
            this.selectedTool = null;
            this.audio.sfx('click');
            return;
          }
          if (h.type === 'tea') {
            if (this.tea <= 0) { this.toast('还没有冰红茶，击杀绿豆有 7.5% 掉落', '#ffd166', 1.4); return; }
            this.drag = { kind: 'tea', x, y, moved: false, sx: x, sy: y };
            this.audio.sfx('click');
            return;
          }
          if (h.type === 'buyTea') { this.buyTea(); return; }
          if (h.type === 'shovel') {
            // 百草枯：可直接拖到植物上（像放置水稻一样）；单击也能进入铲子模式
            this.drag = { kind: 'herbicide', x, y, moved: false, sx: x, sy: y };
            this.selectedCard = null;
            this.audio.sfx('click');
            return;
          }
          if (h.type === 'cardPrev') { this.cardPage = Math.max(0, this.cardPage - 1); this.audio.sfx('click'); return; }
          if (h.type === 'cardNext') { this.cardPage++; this.audio.sfx('click'); return; }
          if (h.type === 'code') { this.onEvent({ type: 'openCode' }); return; }
          if (h.type === 'pause') { this.onEvent({ type: 'pause' }); return; }
          if (h.type === 'speed') {
            this.speed = this.speed === 1 ? 2 : 1;
            this.toast('速度 ×' + this.speed, '#fff', .8);
            return;
          }
          if (h.type === 'surrender') { this.onEvent({ type: 'pause' }); return; }
          if (h.type === 'mechanic') { this.onEvent({ type: 'mechanic' }); return; }
          return;
        }
      }

      // 3) 铲子模式
      if (this.selectedTool === 'shovel') {
        const cell = this.cellUnder(x, y);
        if (cell) {
          if (this.shovelAt(cell.col, cell.row)) this.selectedTool = null;
        }
        return;
      }

      // 4) 已选卡 → 点击落点
      if (this.selectedCard && !this.drag) {
        const cell = this.cellUnder(x, y);
        if (cell) { this.tryPlaceSelected(cell); return; }
      }
      this.selectedCard = null;
    }

    cellUnder(x, y) {
      const c = G.cellAt(x, y);
      return c;
    }

    tryPlaceSelected(cell) {
      const card = this.selectedCard;
      if (!card) return;
      this.tryPlaceCard(card, cell.col, cell.row);
    }

    tryPlaceCard(card, col, row) {
      const def = card.def;
      // V1.2：未拥有的水稻不能出战（礼盒 / 兑换码临时卡 / 被王大改写的卡槽除外）
      if (SG.Store && SG.Store.ownsPlant && !card.forceOwned && !card.wdOrig && !card.wdCurse) {
        const freeCard = (def.atk && def.atk.kind === 'gift') || (card.id || '').indexOf('gift_') === 0;
        if (!freeCard && !SG.Store.ownsPlant(card.id)) {
          this.toast('尚未拥有「' + (def.short || def.name) + '」，请到水稻商店兑换或诱导', '#ffd166', 1.8);
          this.audio.sfx('error');
          return false;
        }
      }
      const mainAt = this.plantAt(col, row, 'main');
      if (def.stack === 'base') {
        if (this.plantAt(col, row, 'base')) { this.toast('这里已经有底座了', '#ff9b9b', 1); this.audio.sfx('error'); return false; }
      } else if (def.stack === 'shield') {
        if (this.plantAt(col, row, 'shield')) { this.toast('这里已经有护盾了', '#ff9b9b', 1); this.audio.sfx('error'); return false; }
      } else if (mainAt) {
        const okTrue = def.id === 'rice_true' && mainAt.type === 'rice_true' && this.plantsAt(col, row).filter(x => x.type === 'rice_true' && x.layer === 'main').length < 5;
        const okAltarOnTurret = def.id === 'rice_altar' && mainAt.type === 'rice_turret' && (mainAt.altarStack || 0) < 7;
        const okOverlord = def.id === 'rice_overlord';
        if (!okTrue && !okAltarOnTurret && !okOverlord) { this.toast('这里已经有水稻了', '#ff9b9b', 1); this.audio.sfx('error'); return false; }
      }
      if (!this.canPlantAt(col, row)) { this.toast('这里无法种植（岩浆）', '#ff9b9b', 1); return false; }
      const p = this.placePlant(card.id, col, row);
      if (p) this.selectedCard = null;
      return !!p;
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
      if (d.kind === 'herbicide' && !d.moved) {
        // 单击：切换百草枯点击模式
        this.selectedTool = this.selectedTool === 'shovel' ? null : 'shovel';
        this.selectedCard = null;
        this.audio.sfx(this.selectedTool ? 'pop' : 'click');
        return;
      }
      if (!d.moved) return;
      if (d.kind === 'plant') {
        const cell = this.cellUnder(x, y);
        if (cell) this.tryPlaceCard(d.card, cell.col, cell.row);
      } else if (d.kind === 'tea') {
        const p = this.plantAtPointer(x, y);
        if (p) this.useTeaOnPlant(p);
        else this.toast('冰红茶要拖到水稻身上', '#ffd166', 1.2);
      } else if (d.kind === 'herbicide') {
        const cell = this.cellUnder(x, y);
        if (cell) {
          const ok = this.shovelAt(cell.col, cell.row);
          if (ok) this.selectedTool = null;
        } else {
          this.toast('把百草枯拖到要清除的水稻上', '#cde8a0', 1.2);
        }
      }
    }

    /* ================================================================
     * 对掏模式输入
     * ================================================================ */
    handleDuelKey(key) {
      if (this.mode !== 'duel' || !this.duel || this.state !== 'playing') return false;
      const du = this.duel;
      const k = key.toLowerCase();
      if (k === 'a') { du.sel = (du.sel - 1 + du.pool.length) % du.pool.length; return true; }
      if (k === 'd') { du.sel = (du.sel + 1) % du.pool.length; return true; }
      if (k === 'w') { du.row = (du.row - 1 + G.rows) % G.rows; return true; }
      if (k === 's') { du.row = (du.row + 1) % G.rows; return true; }
      if (k === ' ' || k === 'enter' || k === 'j') {
        const id = du.pool[du.sel];
        const def = SG.ZOMBIES[id];
        const cost = this.duelCost(def);
        if (du.jx < cost) { this.toast('嘉希禾不够', '#ff9b9b', .9); this.audio.sfx('error'); return true; }
        du.jx -= cost;
        this.spawnZombie(id, du.row, { x: SG.W + 30 });
        this.fx.dust(SG.W - 30, G.cy(du.row) + 30, 'rgba(140,120,90,.6)');
        return true;
      }
      return false;
    }

    duelCost(def) {
      return Math.max(30, Math.round(40 + def.hp / 12 + (def.zclass === 'elite' ? 150 : 0) + (def.zclass === 'miniBoss' ? 400 : 0)));
    }
  }

  SG.Battle = Battle;
  SG.TEA = { MAX: TEA_MAX, COST: TEA_COST, CD: TEA_CD, DROP: TEA_DROP };
})(window.SG);
